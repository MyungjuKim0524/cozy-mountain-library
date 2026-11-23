# Skill — Database & transactions

## Conventions
- Use versioned SQL migrations; RLS, grants, RPC and functions must be reviewed together.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- Never deploy or reset against production without approval. Never rely on HMAC alone for replay protection.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Inspect schema+policies; update migration and local tests; validate clean DB rebuild.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
