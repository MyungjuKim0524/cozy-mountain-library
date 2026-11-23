# Skill — Modularity & error handling

## Conventions
- Prefer minimal incremental refactoring and explicit domain responsibility; preserve public contracts.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- No full rewrite, framework migration or arbitrary mass renames.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Find dependent imports; extract one seam; run focused regression and typecheck.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
