# Skill — Study analytics

## Conventions
- Use trusted persisted sessions and consistent Asia/Seoul study-day semantics; aggregate in SQL when useful.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- No full historical download for dashboards or unbounded query. No inferred missing sessions.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Define metric/fixtures; build SQL RPC; compare existing and new summaries; benchmark.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
