# Cozy Mountain Library — Agent Operating Rules

## Stack
- Next.js 16, React 19, TypeScript (strict), Tailwind CSS 3, Three.js
- Supabase Auth + managed PostgreSQL + RLS + RPC; Next.js App Router Route Handlers
- Determine available scripts from `package.json`; do not invent commands.

## Priority
1. Maintain existing behavior, security and data integrity.
2. Work on exactly one activated Task at a time: `.agent/specs/current-task.md`.
3. Treat `.agent/roadmap.md` as an ordering guide, NOT permission to implement later Tasks.
4. Existing repo/remote schema is the source of truth; plans are provisional.
5. Markdown under `.agent/` is the durable handoff context; keep specs, roadmap dependencies and logs aligned with verified reality.

## Token-efficient workflow
- Read this file + current-task + ONE primary domain skill. Open other skills only if required by a cross-domain risk.
- Discover files with focused search, inspect relevant code spans; read entire files only when necessary.
- Show concise progress only for meaningful findings or blockers. Never hide failures/verification gaps to save tokens.
- Keep tool output concise; preserve error details needed for debugging.
- Do not modify adjacent files unless essential to the accepted Task and documented.

## Safety — non-negotiable
- NO destructive action or schema writes against production Supabase without explicit authorization and a verified rollback/back-up plan.
- Tests that create users, award acorns, delete records, or run migration resets must target LOCAL isolated Supabase only.
- Do not print or commit secrets. Never expose service_role to browser bundles.
- Inspect the target environment before any database commands; stop on uncertainty.
- DB migrations: implement locally, validate from clean state, review diff before any remote application.
- Do not silently install paid services or enable paid usage.
- Development and mutation tests run locally only. Never change production Supabase schema or data without explicit user approval after local validation.
- Never initialize Git, create a local commit, create or modify a remote, push, or open a PR without explicit user approval. GitHub upload is user-managed after all Phases.
- Before overwriting or deleting an existing file, explain the backup or recovery path and preserve unrelated user changes.

## Specification and documentation management
- At Task start, read `.agent/roadmap.md`, `.agent/specs/current-task.md`, the activated Task source spec, and relevant prior logs to restore context and verify prerequisites.
- Before implementation, compare the spec with actual code/schema. If incomplete, update the relevant Task spec and roadmap dependencies before coding; never delete or weaken an existing Definition of Done.
- During work, record discovered defects, design decisions, changed files, commands, test results, failures and unresolved risks in `.agent/logs/<TASK_ID>.md`.
- When a new defect or prerequisite affects a future Task, update that Task spec and `.agent/roadmap.md`. If it requires distinct implementation, register a separate Task with explicit dependencies; do not implement it under the current Task implicitly.
- If a required change conflicts with a completed Task, analyze affected behavior, schema, tests and rollback implications before editing, and record the conflict and decision.
- Specs and roadmap may be maintained as part of an activated Task, but application code outside the current Task remains out of scope.

## Task workflow
1. Restore context from roadmap, current Task, source spec and relevant prior logs; then check git status without overwriting user changes.
2. Verify every prerequisite in `.agent/roadmap.md` and the Task spec. Do not start implementation while any prerequisite is incomplete.
3. Compare actual code/schema with the spec; update incomplete specs/dependencies and document new decisions before implementation.
4. State the baseline, edit only Task scope, and write focused tests. Do not modify code belonging only to another Task.
5. Run targeted tests first; then typecheck/build where feasible. Production mutation tests are forbidden.
6. Continuously record findings, changed files and verification evidence in `.agent/logs/<TASK_ID>.md`.
7. If a test or Definition of Done item fails, do not complete the Task; record the cause, remaining work and safe next action.
8. Only mark a Task complete after all Definition of Done items and prerequisites are proven. Then report modified files, pass/fail, assumptions and the next Task concisely.
9. Never blank current-task or /clear automatically. Ask the user to activate the next Task.

## Task activation
- User or agent copies a reviewed spec from `.agent/specs/tasks/Px-Tyy.md` into `.agent/specs/current-task.md`.
- For Codex, use `AGENTS.md`; for Claude Code, create a short `CLAUDE.md` pointing to AGENTS.md, avoiding duplicate rule sets.
