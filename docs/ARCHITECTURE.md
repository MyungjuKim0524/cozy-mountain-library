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
### 1차(현재 배포본)
1차 앱에는 서버 기능이 없다. Route Handler, 인증, DB 연동은 V2-P1-T05에서 삭제했고, 데이터는 브라우저 저장소에만 둔다(D-007, D-010). "서버가 없다"는 1차 범위에만 적용한다(D-041). V2 이전 Supabase 프로젝트는 삭제되어 연결된 원격 DB가 없다(D-037). 배포는 Vercel Hobby(무료) 플랜이다(D-073).

### 2차(Phase 7·8, 계획)
같은 Next.js 앱에 서버 코드를 다시 들인다. 검토된 아키텍처 결정 없이 별도 백엔드 디렉터리나 서비스를 도입하지 않는다.

| 층 | 위치 | 하는 일 | 경계 |
| --- | --- | --- | --- |
| 브라우저 | `src/hooks`, `src/lib/storage` | 화면은 브라우저 저장으로 먼저 움직이고(로컬 우선), 사건 때만 서버 API를 부른다 | DB·AI에 직접 붙지 않는다. 비밀값을 갖지 않는다 |
| 무료 예산 가드 | 서버 전용 모듈 하나(`V2-P7-T09`) | 모든 서버 API의 첫 관문: 쿠키·`Origin`·본문 크기·허용 목록을 DB 접근 전에 확인, 계정별 하루 상한, 끄기 스위치(환경 변수·DB 설정 값). 월별 장부·단계는 미룸(D-079) | 가드를 거치지 않는 DB·AI 호출 금지. 판단할 수 없으면 서버를 쓰지 않음(D-077, D-078, D-079) |
| 서버 API | `src/app/api/**/route.ts`(Route Handler) | 로그인 확인, 입력 검사, 데이터 접근 계층·AI 호출 | 모든 요청에서 Neon Auth 세션의 사용자 ID를 서버가 꺼낸다. 브라우저가 보낸 사용자 ID를 믿지 않는다 |
| 데이터 접근 계층 | 서버 전용 모듈 한 곳(`V2-P7-T04`에서 경로 확정) | 모든 DB 쿼리 | 모든 쿼리에 로그인 사용자 ID 조건. 라우트에서 SQL을 직접 쓰지 않는다 |
| DB·로그인 | Vercel 연동 Neon 무료 플랜, Neon Auth(Google) | 할 일 하루 묶음, 공부 기록 구간, 일기 카드, AI 사용량·차단 설정 | 운영·개발 프로젝트 분리, 0.25 CU 고정(D-044, D-074) |
| AI | Google Gemini `gemini-3.5-flash-lite` 무료 등급 | 하루 한 번 일기 문장(Phase 11부터 읽기 전용 도구를 쓰는 회고 에이전트: 실행당 호출 최대 4회, 제안은 사용자 승인으로만 반영, D-086~D-088) | 서버에서만 키 사용, 결제 미연결 별도 Google 프로젝트, 8초 제한·재시도 없음, 앱 상한·차단, 실패 시 기본 문장(fail closed, 자동 모델 전환 없음)(D-049, D-074, D-076) |

- 서버에 쓰는 시점은 사건뿐이다: 순공 정지·퇴실·자정(공부 기록), 퇴실·다음 입장·탭 닫기(할 일 묶음), 퇴실(일기 카드·AI 사용량). 타이머 틱·주기적 동기화·하트비트·폴링·크론은 두지 않는다(D-044, D-047). 세부 시점은 기획서 부록 J2.
- AI 요청은 허용 목록 로그인·동의(D-075)·`하루 마무리 보기`·오늘 사이클 3회와 순공 2시간(서버가 계정 기록으로 확인, D-077)일 때만 보내고, 보내는 것은 순공 시간과 완료한 할 일 문구뿐이다. 계정 정보는 보내지 않는다(D-042).
- 설정·캐릭터는 2차에서도 브라우저에만 둔다(D-045).
- 새 의존성(Neon 드라이버, 마이그레이션 도구, Neon Auth SDK, Google Gen AI SDK)은 해당 Task에서 사용자 승인을 받고 추가한다(D-044).
- DB 세부 원칙은 `docs/guides/database.md`, 무료 한도 판별은 `docs/tasks/phases/v2-p7-account-sync/README.md`.

## 문서 권한
- 현재 제품 동작: `docs/product/PRODUCT_SPEC.md`(화면 설계는 하위 문서 `docs/product/SCREEN_DESIGN.md`).
- 시각 규칙(색·글꼴·모양·깊이·컴포넌트 외형): `docs/DESIGN.md`(D-040). 화면 구성·동작은 위 두 문서가 우선한다.
- 검증된 저장소 상태: `docs/CURRENT_STATE.md`.
- 현재 구현 범위: `docs/tasks/active.md`가 가리키는 Task.
- 이후 작업 순서: `docs/tasks/backlog.md`.
- 과거 증거 자료: `docs/archive/`.
