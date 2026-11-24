# 아키텍처

## 배포 모델
Cozy Mountain Library는 Next.js 풀스택 단일 앱으로 유지한다. 별도의 `frontend/`·`backend/` 앱은 두지 않는다.

## 현재 경계
- `src/app`: App Router 페이지, 레이아웃, 스타일, 인증 페이지, 서버 Route Handler.
- `src/components`: 제품 UI와 Three.js 렌더링 컴포넌트.
- `src/hooks`: 인증, 도서관 동기화, 오디오 동작.
- `src/lib`: 공용 유틸리티와 Supabase 클라이언트.
- `src/types`: 앱·DB 연동 TypeScript 타입.
- `public`: 브라우저에 제공되는 정적 에셋.
- `scripts`: 저장소 검증과 로컬 보조 스크립트.
- `docs`: 제품 기준, 현재 상태, 아키텍처, 보안, 결정, Task 운영, 가이드, 아카이브.

## 백엔드 동작
백엔드 동작은 `src/app/api` 아래 Next.js Route Handler와 Supabase로 구현한다. 검토된 아키텍처 결정 없이 별도 백엔드 디렉터리나 서비스를 도입하지 않는다.

## 문서 권한
- 현재 제품 동작: `docs/product/PRODUCT_SPEC.md`(화면 설계는 하위 문서 `docs/product/SCREEN_DESIGN.md`).
- 검증된 저장소 상태: `docs/CURRENT_STATE.md`.
- 현재 구현 범위: `docs/tasks/active.md`가 가리키는 Task.
- 이후 작업 순서: `docs/tasks/backlog.md`.
- 과거 증거 자료: `docs/archive/`.
