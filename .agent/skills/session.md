# Skill — Session state & clock

## Conventions
- Keep client UI state separate from persisted server run state. Define finite transitions and explicit pause semantics.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- Never equate elapsed wall-clock time to proven human attention. Never award from the browser.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Specify transition table; implement state/domain route; test fake clock, refresh, retries.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
