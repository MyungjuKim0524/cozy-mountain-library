# 아키텍처

## 배포 모델
Cozy Mountain Library는 Next.js 풀스택 단일 앱으로 유지한다. 별도의 `frontend/`·`backend/` 앱은 두지 않는다.

## 현재 경계
- `src/app`: App Router 페이지(`/` 하나), 레이아웃, 스타일.
- `src/components`: 제품 UI와 Three.js 렌더링 컴포넌트.
- `src/hooks`: 캐릭터·할 일 상태(`useLibrarySync`), 오디오 동작.
- `src/lib`: 공용 유틸리티. 브라우저 저장은 `src/lib/storage/`만 거친다(D-033).
- `public`: 브라우저에 제공되는 정적 에셋.
- `scripts`: 빌드 보조 스크립트.
- `supabase`: 2차 DB 개발용 보존 자산(스키마 SQL, 검사·연결 스크립트). 1차 앱은 참조하지 않는다(D-014).
- `docs`: 제품 기준, 현재 상태, 아키텍처, 보안, 결정, Task 운영, 가이드, 아카이브.

## 백엔드 동작
1차 앱에는 서버 기능이 없다. Route Handler, 인증, DB 연동은 V2-P1-T05에서 삭제했고, 데이터는 브라우저 저장소에만 둔다(D-007, D-010). V2 이전 Supabase 프로젝트는 삭제되어 연결된 원격 DB가 없다(D-037). 2차 DB 개발에서 서버 기능을 다시 들일 때는 Next.js Route Handler와 Vercel 연동 Neon(로그인은 Neon Auth)을 쓴다(D-044). 브라우저는 DB에 직접 붙지 않고 서버 데이터 접근 계층을 거친다. 검토된 아키텍처 결정 없이 별도 백엔드 디렉터리나 서비스를 도입하지 않는다.

## 문서 권한
- 현재 제품 동작: `docs/product/PRODUCT_SPEC.md`(화면 설계는 하위 문서 `docs/product/SCREEN_DESIGN.md`).
- 검증된 저장소 상태: `docs/CURRENT_STATE.md`.
- 현재 구현 범위: `docs/tasks/active.md`가 가리키는 Task.
- 이후 작업 순서: `docs/tasks/backlog.md`.
- 과거 증거 자료: `docs/archive/`.
