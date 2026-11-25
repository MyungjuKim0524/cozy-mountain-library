#!/usr/bin/env node
// P0-T02: deterministic source-level uniqueness checks for the local schema SQL.
// Reads the SQL file only; never connects to any database.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

// ROOT = supabase/ (이 스크립트는 supabase/scripts/에 있다)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SQL_PATH = path.join(ROOT, 'schema.sql');

/** Remove `--` line comments outside single-quoted strings and dollar-quoted bodies. */
export function stripLineComments(sql) {
  let out = '';
  let i = 0;
  let inQuote = false;
  let dollarTag = null;
  while (i < sql.length) {
    const ch = sql[i];
    if (dollarTag) {
      if (sql.startsWith(dollarTag, i)) {
        out += dollarTag;
        i += dollarTag.length;
        dollarTag = null;
      } else {
        out += ch;
        i += 1;
      }
      continue;
    }
    if (inQuote) {
      out += ch;
      if (ch === "'") {
        if (sql[i + 1] === "'") {
          out += "'";
          i += 2;
          continue;
        }
        inQuote = false;
      }
      i += 1;
      continue;
    }
    if (ch === "'") {
      inQuote = true;
      out += ch;
      i += 1;
      continue;
    }
    const dollar = /^\$[A-Za-z_]*\$/.exec(sql.slice(i, i + 64));
    if (dollar) {
      dollarTag = dollar[0];
      out += dollarTag;
      i += dollarTag.length;
      continue;
    }
    if (ch === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/** Return the first string literal of every tuple in every `INSERT INTO public.shop_items ... VALUES` statement. */
export function extractShopSeedIds(sql) {
  const ids = [];
  const re = /INSERT\s+INTO\s+public\.shop_items\b[\s\S]*?\bVALUES\b/gi;
  let m;
  while ((m = re.exec(sql)) !== null) {
    let i = re.lastIndex;
    let depth = 0;
    let inQuote = false;
    let literal = '';
    let tupleFirst = null;
    let capturing = false;
    for (; i < sql.length; i += 1) {
      const ch = sql[i];
      if (inQuote) {
        if (ch === "'" && sql[i + 1] === "'") {
          if (capturing) literal += "'";
          i += 1;
        } else if (ch === "'") {
          inQuote = false;
          if (capturing) {
            tupleFirst = literal;
            capturing = false;
          }
        } else if (capturing) {
          literal += ch;
        }
        continue;
      }
      if (ch === "'") {
        inQuote = true;
        if (depth === 1 && tupleFirst === null && !capturing) {
          capturing = true;
          literal = '';
        }
      } else if (ch === '(') {
        depth += 1;
        if (depth === 1) tupleFirst = null;
      } else if (ch === ')') {
        depth -= 1;
        if (depth === 0) {
          if (tupleFirst === null) throw new Error('Seed tuple without a leading string id');
          ids.push(tupleFirst);
        }
      } else if (ch === ';' && depth === 0) {
        break;
      }
    }
    re.lastIndex = i;
  }
  return ids;
}

const TYPE_ALIASES = new Map([
  ['varchar', 'character varying'],
  ['int', 'integer'],
  ['int4', 'integer'],
  ['int8', 'bigint'],
  ['bool', 'boolean'],
  ['timestamptz', 'timestamp with time zone'],
]);

function normalizeArgType(rawArg) {
  let arg = rawArg.replace(/\s+/g, ' ').trim();
  if (!arg) return null;
  arg = arg.replace(/\s+(DEFAULT\b|=).*$/i, '');
  arg = arg.replace(/^(IN|OUT|INOUT|VARIADIC)\s+/i, '');
  const parts = arg.split(' ');
  // Arguments in this schema are always named: drop the name, keep the type.
  const type = (parts.length > 1 ? parts.slice(1).join(' ') : parts[0]).toLowerCase();
  const base = type.replace(/\s*\(.*\)$/, '');
  return TYPE_ALIASES.get(base) ?? base;
}

function splitTopLevel(args) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of args) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  return parts;
}

/** Return [{ name, identity, returnsTableCount }] for every public function declaration. */
export function extractPublicFunctions(sql) {
  const fns = [];
  const re = /CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+public\.([A-Za-z_][A-Za-z0-9_]*)\s*\(/gi;
  let m;
  while ((m = re.exec(sql)) !== null) {
    let i = re.lastIndex;
    let depth = 1;
    const start = i;
    while (i < sql.length && depth > 0) {
      if (sql[i] === '(') depth += 1;
      if (sql[i] === ')') depth -= 1;
      i += 1;
    }
    const rawArgs = sql.slice(start, i - 1);
    const types = splitTopLevel(rawArgs).map(normalizeArgType).filter(Boolean);
    const bodyStart = sql.slice(i).search(/\bAS\s+\$[A-Za-z_]*\$/i);
    if (bodyStart < 0) throw new Error(`No body found for public.${m[1]}`);
    const header = sql.slice(i, i + bodyStart);
    const returnsTableCount = (header.match(/\bRETURNS\s+TABLE\b/gi) ?? []).length;
    fns.push({ name: m[1], identity: `${m[1]}(${types.join(', ')})`, returnsTableCount });
  }
  return fns;
}

function duplicates(values) {
  const seen = new Set();
  const dup = new Set();
  for (const v of values) (seen.has(v) ? dup : seen).add(v);
  return [...dup];
}

/** Return a list of violation messages; empty means the SQL passes. */
export function checkSchemaSource(rawSql) {
  const sql = stripLineComments(rawSql);
  const errors = [];

  const seedIds = extractShopSeedIds(sql);
  if (seedIds.length === 0) errors.push('No shop_items seed tuples found');
  for (const id of duplicates(seedIds)) errors.push(`Duplicate shop_items seed id: ${id}`);
  const latte = seedIds.filter((id) => id === 'gift_latte_bear').length;
  if (latte !== 1) errors.push(`gift_latte_bear seed tuples: expected 1, found ${latte}`);

  const fns = extractPublicFunctions(sql);
  if (fns.length === 0) errors.push('No public function declarations found');
  for (const id of duplicates(fns.map((f) => f.identity))) {
    errors.push(`Duplicate public function identity: ${id}`);
  }
  const lookup = fns.filter((f) => f.identity === 'lookup_friend(text)');
  if (lookup.length !== 1) {
    errors.push(`lookup_friend(text) declarations: expected 1, found ${lookup.length}`);
  }
  for (const f of lookup) {
    if (f.returnsTableCount !== 1) {
      errors.push(`lookup_friend(text) RETURNS TABLE clauses: expected 1, found ${f.returnsTableCount}`);
    }
  }
  return { errors, seedIds, functions: fns };
}

function run() {
  const sql = readFileSync(SQL_PATH, 'utf8');
  let failures = 0;
  const test = (name, fn) => {
    try {
      fn();
      console.log(`ok - ${name}`);
    } catch (err) {
      failures += 1;
      console.error(`not ok - ${name}\n  ${err.message}`);
    }
  };

  const repo = checkSchemaSource(sql);

  test('repository SQL has unique seed ids and function identities', () => {
    assert.deepEqual(repo.errors, []);
  });
  test('repository seed ids match the P0-T01-verified 7-item set', () => {
    assert.deepEqual([...repo.seedIds].sort(), [
      'book_stack_mini', 'gift_latte_bear', 'gift_snowglobe', 'lamp_amber',
      'lamp_green', 'mug_cocoa', 'plant_succulent',
    ]);
  });
  test('repository declares the 10 P0-T01-verified public functions', () => {
    assert.deepEqual(repo.functions.map((f) => f.identity).sort(), [
      'claim_daily_attendance()',
      'equip_desk_item(text, character varying)',
      'get_friend_seat_details()',
      'handle_new_user()',
      'lookup_friend(text)',
      'purchase_shop_item(character varying)',
      'record_completed_study_session(uuid, uuid, integer, integer)',
      'report_post_it(uuid)',
      'set_profile_updated_at()',
      'sync_todo_completed_at()',
    ]);
  });
  test('id and model_key sharing a value is not a duplicate tuple', () => {
    const synthetic = "INSERT INTO public.shop_items (id, model_key) VALUES ('gift_latte_bear','gift_latte_bear');\n"
      + 'CREATE OR REPLACE FUNCTION public.lookup_friend(p_invite_code text)\nRETURNS TABLE (x int) LANGUAGE sql AS $$ SELECT 1 $$;';
    assert.deepEqual(checkSchemaSource(synthetic).errors, []);
  });
  test('synthetic duplicate seed tuple is rejected', () => {
    const dup = sql.replace(
      /(\('gift_snowglobe'[^\n]*?\));/,
      "$1,\n    ('gift_latte_bear','dup','dup','slot_left',0,true,30,'gift_latte_bear');",
    );
    assert.notEqual(dup, sql, 'synthetic mutation did not apply');
    const { errors } = checkSchemaSource(dup);
    assert.ok(errors.some((e) => e.includes('Duplicate shop_items seed id: gift_latte_bear')), errors.join('; '));
  });
  test('synthetic duplicate seed in a second INSERT statement is rejected', () => {
    const dup = `${sql}\nINSERT INTO public.shop_items (id) VALUES ('lamp_green');\n`;
    assert.ok(checkSchemaSource(dup).errors.some((e) => e.includes('lamp_green')));
  });
  test('synthetic duplicate function declaration is rejected', () => {
    const dup = `${sql}\nCREATE OR REPLACE FUNCTION public.lookup_friend(code TEXT)\nRETURNS TABLE (x int) LANGUAGE sql AS $$ SELECT 1 $$;\n`;
    const { errors } = checkSchemaSource(dup);
    assert.ok(errors.some((e) => e.includes('Duplicate public function identity: lookup_friend(text)')), errors.join('; '));
  });
  test('synthetic duplicate RETURNS TABLE clause is rejected', () => {
    const dup = sql.replace(
      /(FUNCTION public\.lookup_friend\(p_invite_code text\)\s*\n)(RETURNS TABLE[^\n]*\n)/,
      '$1$2$2',
    );
    assert.notEqual(dup, sql, 'synthetic mutation did not apply');
    const { errors } = checkSchemaSource(dup);
    assert.ok(errors.some((e) => e.includes('RETURNS TABLE clauses: expected 1, found 2')), errors.join('; '));
  });
  test('commented-out declarations are ignored', () => {
    const commented = `${sql}\n-- CREATE OR REPLACE FUNCTION public.lookup_friend(p text) RETURNS TABLE (x int) AS $$ $$;\n`;
    assert.deepEqual(checkSchemaSource(commented).errors, []);
  });

  if (failures > 0) {
    console.error(`\n${failures} schema source check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll schema source checks passed');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run();
}
