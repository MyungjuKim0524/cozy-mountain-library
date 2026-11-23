# V2-P0-T01 — Repository baseline and documentation governance migration

## Status
- Active on 2026-11-23 by explicit user approval.

## Source specification
- `.agent/specs/tasks/V2-P0-T01.md`

## Goal
Preserve the pre-V2 workspace, create a local Git baseline, and migrate documentation governance to the approved `docs/` structure without changing application behavior.

## Safety boundary
- No application source, SQL behavior, production Supabase, secrets, Git remote, or push operation is in scope.
- Preserve `.agent/` and `CLAUDE.md` under the legacy archive before removing their root copies.
