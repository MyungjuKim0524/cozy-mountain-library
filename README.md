# Cozy Mountain Library

혼자 공부하는 사람을 위한 3D 산장 도서관 — 뽀모도로 타이머, 순공 타이머, 오늘의 플래너, 함께 공부하는 NPC를 한 화면에 담은 Next.js 웹 앱입니다.

## 문서
- 제품 기획: [`docs/product/PRODUCT_SPEC.md`](docs/product/PRODUCT_SPEC.md)
- 현재 상태: [`docs/CURRENT_STATE.md`](docs/CURRENT_STATE.md)
- 구조 / 보안 / 결정: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/SECURITY.md`](docs/SECURITY.md) · [`docs/DECISIONS.md`](docs/DECISIONS.md)
- 작업: [`docs/tasks/active.md`](docs/tasks/active.md) · [`docs/tasks/backlog.md`](docs/tasks/backlog.md)
- 에이전트 규칙: [`AGENTS.md`](AGENTS.md)

## 개발
사용 가능한 스크립트는 `package.json`을 확인하세요. 1차 앱은 환경 변수 없이 실행되며, 데이터는 브라우저 저장소에만 저장됩니다. 2차 DB 개발용 설계 자산은 [`supabase/`](supabase/README.md)에 보존되어 있으며, 연결된 원격 Supabase 프로젝트는 없습니다.
