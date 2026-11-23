# Skill — Verification and CI

## Conventions
- Isolate local Supabase from production; use deterministic fixtures, fake clock, negative auth tests.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- No production destructive tests, user creation, grant changes or reward mutations.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Build test setup guards; add tests; run targeted suite; gate CI.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
