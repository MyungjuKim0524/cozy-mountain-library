# 아키텍처

## 배포 모델
Cozy Mountain Library는 Next.js 풀스택 단일 앱으로 유지한다. 별도의 `frontend/`·`backend/` 앱은 두지 않는다.

## 현재 경계
- `src/app`: App Router 페이지(`/` 하나), 레이아웃, 스타일.
- `src/components`: 제품 UI(`ui/`)와 Three.js 렌더링(`three/`) 컴포넌트. 화면 전체를 묶는 것은 `CozyLibraryExperience.tsx`다. 시각 규칙은 `docs/DESIGN.md`를 따르고, 색·글꼴·모양 토큰은 `tailwind.config.ts`·`src/app/globals.css`에 있다.
- `src/hooks`: 화면 상태 훅 8개. `useLibraryCycle`(도서관 사이클), `useStudyTimer`(나의 순공 시간), `usePlannerTodos`(오늘의 플래너), `useLibrarySync`(캐릭터·할 일 저장 연결), `useCharacterChoice`(캐릭터 선택), `useAsmrAudio`(환경음·종소리), `useNpcInteractions`(휴식 가이드·응원), `useTabLeader`(다중 탭 단일 실행, D-036).
- `src/lib`: React에 의존하지 않는 도메인 로직이며 단위 테스트 대상이다. 브라우저 저장은 `src/lib/storage/`만 거친다(D-033).
  - `storage`(저장 키·스키마·이전), `timers`(사이클·순공 계산), `npc`(NPC 스케줄러·가이드·응원), `entry`(입장 흐름 D-038, 캐릭터 격자 키 이동), `audio`(환경음·종소리), `tabs`(탭 임대), `three`(3D 색·밝기 `palette.ts`, 카메라, 입장 연출, WebGL 판별)
- `public`: 브라우저에 제공되는 정적 에셋.
- `scripts`: 빌드 보조(`patch-next-readlink.mjs`)와 헤드리스 Chrome 검증 스크립트(`audit-ui-cdp.mjs`, `measure-fps-cdp.mjs`, 공용 `cdp-helpers.mjs`). 사용법은 `docs/guides/test.md`에 있다.
- `supabase`: 2차 DB 개발용 보존 자산(스키마 SQL, 검사·연결 스크립트). 1차 앱은 참조하지 않는다(D-014).
- `docs`: 제품 기준, 현재 상태, 아키텍처, 보안, 결정, Task 운영, 가이드, 아카이브.

## 백엔드 동작
1차 앱에는 서버 기능이 없다. Route Handler, 인증, DB 연동은 V2-P1-T05에서 삭제했고, 데이터는 브라우저 저장소에만 둔다(D-007, D-010). V2 이전 Supabase 프로젝트는 삭제되어 연결된 원격 DB가 없다(D-037). 2차 DB 개발에서 서버 기능을 다시 들일 때는 Next.js Route Handler와 Vercel 연동 Neon(로그인은 Neon Auth)을 쓴다(D-044). 브라우저는 DB에 직접 붙지 않고 서버 데이터 접근 계층을 거친다. 검토된 아키텍처 결정 없이 별도 백엔드 디렉터리나 서비스를 도입하지 않는다.

## 문서 권한
- 현재 제품 동작: `docs/product/PRODUCT_SPEC.md`(화면 설계는 하위 문서 `docs/product/SCREEN_DESIGN.md`).
- 시각 규칙(색·글꼴·모양·깊이·컴포넌트 외형): `docs/DESIGN.md`(D-040). 화면 구성·동작은 위 두 문서가 우선한다.
- 검증된 저장소 상태: `docs/CURRENT_STATE.md`.
- 현재 구현 범위: `docs/tasks/active.md`가 가리키는 Task.
- 이후 작업 순서: `docs/tasks/backlog.md`.
- 과거 증거 자료: `docs/archive/`.
