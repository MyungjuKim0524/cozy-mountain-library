# Cozy Mountain Library — 에이전트 운영 규칙

`AGENTS.md`는 이 저장소의 유일한 에이전트 지침 파일이다. 병렬 규칙 파일을 만들지 않는다.
예외: Claude Code는 `CLAUDE.md`만 자동으로 읽으므로, 루트 `CLAUDE.md`에는 `@AGENTS.md` 한 줄만 둔다. 다른 내용을 추가하지 않는다(`docs/DECISIONS.md` D-008).

## 기술 스택
- Next.js 16 단일 앱(App Router), React 19, strict TypeScript, Tailwind CSS 3, Three.js.
- 1차 앱(현재 배포본)에는 서버·계정·DB가 없고 환경 변수 없이 실행된다. 이 문장은 1차 범위에만 적용한다. 2차(Phase 7·8)는 같은 앱에 Route Handler·Neon·Neon Auth·Gemini 무료 등급을 다시 들이며, 브라우저는 DB·AI에 직접 붙지 않는다(D-041, D-044, D-049). 경계는 `docs/ARCHITECTURE.md`·`docs/SECURITY.md`에 있다. 데이터는 브라우저 `localStorage`에만 두고(`docs/DECISIONS.md` D-007), 접속 단위 휴식 이력만 `sessionStorage`에 둔다(D-022). 저장소 접근은 `src/lib/storage/`만 한다(D-033).
- Supabase 코드는 V2-P1-T05에서 삭제했다(D-010). 2차 DB 개발용 스키마·스크립트는 `supabase/`에 보존하며 1차 앱은 이를 참조하지 않는다(D-014, `supabase/README.md`). V2 이전 Supabase 프로젝트는 삭제되어 연결된 원격 DB가 없다(D-037). 2차 DB는 Vercel 연동 Neon 무료 플랜과 Neon Auth를 쓰며, 이유와 무료 한도 원칙은 D-044와 `docs/guides/database.md`에 있다. 아래 DB 안전 규칙은 2차 DB와 `supabase/` 자산 모두에 적용한다.
- 사용 가능한 스크립트는 `package.json`에서 확인하고, 없는 명령을 지어내지 않는다.

## 문서 지도
| 경로 | 역할 |
| --- | --- |
| `docs/product/PRODUCT_SPEC.md` | 유일한 현재 제품 기획서 |
| `docs/product/SCREEN_DESIGN.md` | 화면 설계(기획서의 하위 문서, 충돌 시 기획서 우선) |
| `docs/product/PRD.md` | 기획서·화면 설계를 합친 개발 인계 문서(충돌 시 기획서 우선) |
| `docs/product/SCREEN_DESIGN_PROMPT.md` | v0 화면 설계 시안 작업지시 프롬프트(표시 컴포넌트만, 저장소 반영은 V2-P2-T09, D-029) |
| `docs/DESIGN.md` | 디자인 시스템(색·글꼴·모양·컴포넌트 시각 규칙, D-040) |
| `docs/DESIGN_IMPROVEMENT_PLAN.md` | 디자인 시스템 적용 계획(Phase 6) |
| `docs/CURRENT_STATE.md` | 최신 검증 상태(압축 유지) |
| `docs/ARCHITECTURE.md` | 시스템 구조와 경계 |
| `docs/SECURITY.md` | 보안·데이터 안전 정책 |
| `docs/DECISIONS.md` | 제품·기술 결정 기록 |
| `docs/tasks/active.md` | 현재 활성 Task 하나를 가리키는 포인터 |
| `docs/tasks/backlog.md` | Task 순서 인덱스(상태·의존성만) |
| `docs/tasks/phases/<phase>/` | Phase 요약(`README.md`)과 Task 명세(`V2-Px-Tyy.md`) |
| `docs/guides/` | 도메인 가이드(architecture, database, supabase, three, session, analytics, test) |
| `docs/product/archive/`, `docs/product/references/` | 이전 기획 초안·원본 자료 — 제품 기준이 아님 |
| `docs/archive/` | 완료된 Phase와 V2 이전 레거시 에이전트 체계 — 증거 자료 전용 |

## 우선순위
1. 기존 동작, 보안, 데이터 무결성을 유지한다.
2. `docs/tasks/active.md`에 지정된 활성 Task 하나만 작업한다.
3. `docs/tasks/backlog.md`는 순서 안내일 뿐, 이후 Task를 구현해도 된다는 허가가 아니다.
4. 제품 동작은 `PRODUCT_SPEC.md`를 따르고, 데이터는 저장소의 실제 스키마를 기준으로 한다.
5. Task 명세가 인수인계의 기준 문서다. 명세·백로그·`CURRENT_STATE.md`를 검증된 실제 상태와 일치시킨다.

## 토큰 효율 작업 방식
- 이 파일 + `docs/tasks/active.md` + 활성 Task 명세 + 주 가이드 1개만 읽는다. 다른 가이드는 도메인을 넘나드는 위험이 있을 때만 연다.
- 파일은 범위를 좁힌 검색으로 찾고, 전체 파일은 꼭 필요할 때만 읽는다.
- 의미 있는 발견이나 차단 요인만 보고하되, 실패나 검증 공백은 절대 숨기지 않는다.
- 활성 Task에 필수적이고 기록된 경우가 아니면 인접 파일을 수정하지 않는다.

## 안전 — 타협 불가
- 명시적 승인과 검증된 롤백·백업 계획 없이 운영 DB(Neon 운영 프로젝트)에 파괴적 작업이나 스키마 쓰기를 하지 않는다.
- 사용자 생성, 레코드 삭제, 마이그레이션 리셋 테스트는 운영과 분리된 개발 DB(별도 Neon 개발 프로젝트)에서만 실행한다.
- 비밀값을 출력하거나 커밋하지 않는다. DB 연결 문자열, 인증 비밀값, AI API 키를 브라우저 번들에 노출하지 않는다.
- DB 마이그레이션은 개발 DB에서 구현하고, 깨끗한 상태에서 재검증하고, 운영 적용 전 diff를 검토한다.
- 무료 플랜 한도를 지킨다. 주기적 동기화·하트비트·크론처럼 DB를 계속 깨우는 설계를 하지 않는다(D-044).
- 유료 서비스를 몰래 설치하거나 유료 사용을 켜지 않는다.
- 사용자의 명시적 승인 없이 커밋, 원격 생성·변경, push, PR 생성을 하지 않는다.
- 파일을 덮어쓰거나 이동·삭제하기 전에 복구 경로(Git 이력 또는 백업)를 밝히고, 관련 없는 사용자 변경을 보존한다.

## Task 진행 절차
1. 맥락 복원: `active.md` → Task 명세 → Phase `README.md` → 관련 이전 Task 작업 기록 순으로 읽고 `git status`를 확인한다.
2. `backlog.md`와 Task 명세의 모든 의존성을 확인한다. 하나라도 미완료면 시작하지 않는다.
3. 실제 코드·스키마를 명세와 비교한다. 명세가 불완전하면 코딩 전에 보완한다(기존 완료 조건을 약화하지 않는다).
4. Task 범위 안에서만 수정하고 집중된 테스트를 작성한다.
5. 대상 테스트를 먼저 실행한 뒤, 가능하면 타입체크·빌드를 실행한다. 운영 환경 변경 테스트는 금지한다.
6. 발견 사항, 결정, 변경 파일, 실행 명령, 결과, 남은 위험을 Task 명세의 `## 작업 기록`에 남긴다.
7. 테스트나 완료 조건이 실패하면 Task를 완료하지 않고, 원인과 안전한 다음 조치를 기록한다.
8. 모든 완료 조건이 증명된 뒤에만 완료 처리하고 `backlog.md`, `CURRENT_STATE.md`, 결정이 있었다면 `DECISIONS.md`를 갱신한다.
9. 다음 Task를 자동으로 활성화하지 않는다. 사용자에게 묻는다.

## Task·Phase 규칙
- ID 형식: `V2-P<phase>-T<nn>`(예: `V2-P0-T02`). Phase는 검증 가능한 하나의 결과이며 여러 원자적 Task를 포함한다.
- 이후 작업에 영향을 주는 새 결함이나 선행 조건은 `backlog.md`에 의존성을 명시한 별도 Task로 등록한다. 암묵적으로 구현하지 않는다.
- 완료된 Task와 충돌하는 변경은 동작·스키마·테스트·롤백 영향을 먼저 분석하고 결정을 기록한다.
- 활성화: 사용자가 승인하면 `docs/tasks/active.md`가 해당 명세를 가리키게 하고 상태를 활성으로 바꾼다.
- Phase 완료: Phase의 모든 Task가 검증되면 Phase 폴더를 `docs/archive/phases/`로 옮기고 `README.md`에 요약을 남긴다.
- 문서 언어: 파일·폴더 경로와 ID는 영문, 관리 문서 본문은 한국어로 쓴다(D-009).
