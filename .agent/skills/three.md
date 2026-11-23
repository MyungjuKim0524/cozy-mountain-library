# Skill — Three.js optimization

## Conventions
- Profile before optimizing: renderer calls, FPS, heap, geometry memory, transitions.
- Follow project conventions and inspect relevant code paths before changing them.

## Anti-patterns
- Do not replace models or reduce visual quality on guesswork.
- Never print tokens, passwords or sensitive session values.

## Execution
1. Record baseline and repeatable scenario; optimize one observed bottleneck; compare.
2. Keep the code diff scoped and reversible.
3. Report exact test results and unresolved gaps.
