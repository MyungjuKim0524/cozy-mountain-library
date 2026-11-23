# Cozy Mountain Library — Phase Roadmap

## Operating rules
- Run one Task at a time; test each task before activation of the next.
- Phase 5 consolidates tests; write unit/integration tests starting in Phase 0.
- Production schema changes require explicit user approval after local migration validation.
- Phase 7 is optional.
- A Task may start only after every dependency named in its spec and this roadmap is complete and verified.
- Phase 1 depends on the Phase 0 gate, including a clean local migration replay and an isolated local Supabase test environment.
- Phase 1 order is strict: P1-T01 -> P1-T02 -> P1-T03 -> P1-T04.

## Explicit dependencies
- P0-T01 has no predecessor and establishes the production/local audit baseline.
- P0-T02 depends on P0-T01 and changes only local source definitions.
- P0-T04 depends on P0-T02 and establishes the isolated local Supabase environment.
- P0-T03 depends on P0-T02 and P0-T04, then proves the versioned baseline by clean local replay.
- P1-T01 depends on completion of P0-T01 through P0-T04 and the Phase 0 gate.
- P1-T02 depends on P1-T01 and its locally replayed run-state constraints.
- P1-T03 depends on P1-T02 and its atomic idempotent completion RPC.
- P1-T04 depends on P1-T03 and the P0-T04 isolated local Supabase environment.

## Tasks

### Phase 0: 개발 및 데이터베이스 재현성
- [x] [P0-T01](specs/tasks/P0-T01.md) — 운영 스키마·로컬 SQL 비교
- [x] [P0-T02](specs/tasks/P0-T02.md) — 중복 seed 및 함수 선언 정리
- [ ] [P0-T04](specs/tasks/P0-T04.md) — 격리된 로컬 테스트 환경 구축
- [ ] [P0-T03](specs/tasks/P0-T03.md) — baseline 및 버전형 migration 확립

### Non-blocking security follow-up
- [ ] [P0-F01](specs/tasks/P0-F01.md) — managed Supabase automatic-RLS and default-privilege hardening review (does not gate Phase 0)

### Phase 1: 세션 멱등성 및 재화 정합성
- [ ] [P1-T01](specs/tasks/P1-T01.md) — study_session_runs 모델 및 동시성 정책
- [ ] [P1-T02](specs/tasks/P1-T02.md) — 원자적 완료 RPC
- [ ] [P1-T03](specs/tasks/P1-T03.md) — 세션 Route Handler 연동
- [ ] [P1-T04](specs/tasks/P1-T04.md) — replay·병렬 완료·재시도 테스트

### Phase 2: 상태 머신 및 장애 복구
- [ ] [P2-T01](specs/tasks/P2-T01.md) — 타이머 reducer 분리
- [ ] [P2-T02](specs/tasks/P2-T02.md) — 서버 pause/resume·활성시간
- [ ] [P2-T03](specs/tasks/P2-T03.md) — 새로고침 및 다중탭 복구
- [ ] [P2-T04](specs/tasks/P2-T04.md) — 실패 재시도 및 E2E

### Phase 3: 통계 엔진
- [ ] [P3-T01](specs/tasks/P3-T01.md) — KST 날짜 정책 및 경계 테스트
- [ ] [P3-T02](specs/tasks/P3-T02.md) — SQL 집계 RPC
- [ ] [P3-T03](specs/tasks/P3-T03.md) — 플래너 RPC 및 페이지네이션 연결
- [ ] [P3-T04](specs/tasks/P3-T04.md) — 정확성·페이로드 벤치마크

### Phase 4: 모듈화·오류·원장
- [ ] [P4-T01](specs/tasks/P4-T01.md) — useLibrarySync 책임 분리
- [ ] [P4-T02](specs/tasks/P4-T02.md) — 공통 오류 및 로깅
- [ ] [P4-T03](specs/tasks/P4-T03.md) — 도토리 거래 원장

### Phase 5: 자동 검증·CI
- [ ] [P5-T01](specs/tasks/P5-T01.md) — 사용자 간 RLS 격리 테스트
- [ ] [P5-T02](specs/tasks/P5-T02.md) — 주요 회귀 테스트 통합
- [ ] [P5-T03](specs/tasks/P5-T03.md) — GitHub Actions 품질 게이트

### Phase 6: 3D 프로파일 및 증빙
- [ ] [P6-T01](specs/tasks/P6-T01.md) — 3D 성능 측정 및 병목 개선
- [ ] [P6-T02](specs/tasks/P6-T02.md) — README·ADR·사례 문서

### Phase 7: 선택적 분석 확장
- [ ] [P7-T01](specs/tasks/P7-T01.md) — 학습 지표·데이터 품질
- [ ] [P7-T02](specs/tasks/P7-T02.md) — 규칙 기반 리포트
- [ ] [P7-T03](specs/tasks/P7-T03.md) — 추천 정확성 및 근거 테스트

## Gate checklist
- [ ] Phase 0: clean local migration replay and production-vs-local schema diff reviewed
- [ ] Phase 1: concurrent duplicate completion causes one final record and one acorn award
- [ ] Phase 2: pause time excluded and refresh/retry recover without duplicate award
- [ ] Phase 3: 14-day and subject aggregate exact at KST midnight; payload comparison measured
- [ ] Phase 4: modularized code, safe errors, ledger reconciliation
- [ ] Phase 5: clean CI with local isolated DB and RLS regression cases
- [ ] Phase 6: benchmark evidence and architecture notes, no invented numbers
- [ ] Phase 7: opt-in only, proven data quality
