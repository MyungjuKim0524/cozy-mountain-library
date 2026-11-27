# 현재 상태

최종 검증: 2026-11-27

## 제품 기준
- 유일한 현재 제품 기획서는 `docs/product/PRODUCT_SPEC.md`다.
- 화면 설계는 `docs/product/SCREEN_DESIGN.md`(5개 화면, D-020~D-027, 세부 규칙 D-030, v0 시안 검토 D-031)다. 기획서와 다르면 기획서가 우선한다.
- 개발 인계용 PRD는 `docs/product/PRD.md`, v0 화면 설계 프롬프트는 `docs/product/SCREEN_DESIGN_PROMPT.md`다(D-028, D-029: v0는 화면 설계 도구로만 쓰고 반영은 V2-P2-T09). 실제 개발 스택은 Three.js 직접 사용 + Tailwind 3 + 직접 만든 UI다.
- 이전 기획 초안과 원본 시제품은 참고 자료이며 구현 기준이 아니다.

## 애플리케이션
- Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 3, Three.js 기반 풀스택 단일 앱.
- UI와 3D 코드는 `src/app`, `src/components`에 있다. Phase 2·3 전체 기능(S1~S5 화면 배치, 도서관 사이클, 순공 시간, 종소리, 오늘의 플래너, ASMR 믹서, 해 질 녘 3D 산장·시점 2종, NPC 스케줄러·1분 스트레칭 가이드·랜덤 응원)이 구현·연결되었다.
- 단위 테스트: Vitest(`npm test`, 설정 `vitest.config.mts`, 15개 파일 102개 통과, 2026-11-28). 사용법은 `docs/guides/test.md`.
- 브라우저 저장은 `src/lib/storage/`(키 `cozy-mountain-library:v1:*`, D-033)만 거친다. 게스트 캐릭터·할 일·시점(`view`)·다중 탭 임대(`tabLock`)가 이 계층을 쓴다. 예전 키(`cozy-mountain-library-guest-v2`)는 1회 이전할 때만 읽고 더 이상 쓰지 않는다(D-034).
- 서버 기능이 없다. 라우트는 `/` 하나이고, 앱은 환경 변수 없이 실행된다. Supabase 코드·의존성, API 라우트, `/auth/*` 페이지는 V2-P1-T05에서 삭제했다(D-010).
- 범위 밖 화면 기능(도토리·출석·상점·응원 벽·퇴실 카드·로그인·과목·통계)과 사서 NPC는 V2-P1-T04에서 제거했다(D-010~D-013, D-034).

## 저장소
- 로컬 Git 브랜치: `main`.
- V2 이전 기준선 커밋: `f4bef36`. 문서 체계 이전은 그 다음 커밋에 기록되어 있다.
- 원격 저장소 `origin`(GitHub, 비공개)이 있다. 2026-11-27 기준 원격 `main`은 `198fb76`이고 로컬 `main`이 5커밋 앞서 있다. Phase 6 변경은 2026-11-28 커밋했다(push 전). 공개 전환은 `V2-P9`에서 사용자 승인으로 한다.
- 외부 복구 아카이브: `<외부 백업 폴더>/cozy-mountain-library-pre-v2-2026-11-23.zip`.

## 진행 중인 작업
- 활성 Task: 없음. Phase 2(`V2-P2-T01`~`T09`), Phase 3(`V2-P3-T01`~`T03`), Phase 4(`V2-P4-T01`~`T06`), Phase 5(`V2-P5-T01`~`T03`)의 구현·단위 테스트(14개 파일 93개 통과)·타입체크·프로덕션 빌드(`--webpack`)가 모두 완료되었다(2026-11-26).
- `V2-P2-T07`은 동일 Chrome SwiftShader·1440×900 조건에서 기준본 평균 0.331 FPS, 현재본 평균 0.693 FPS로 성능 저하가 없음을 확인했다. `V2-P2-T06`(대표 폭 4종 겹침/잘림 0건), `V2-P2-T08`(3인칭 전경·WebGL 비활성 동작), `V2-P4-T02`(768~1920px 학습 화면 가로 overflow 0건·모달 포커스 이동/Escape 복귀, 360px 입장 화면 overflow 0건)도 헤드리스 Chrome CDP 실측을 완료했다.
- 완료된 Phase 2·3·4·5 문서는 `docs/archive/phases/v2-p2-study-tools/`, `docs/archive/phases/v2-p3-npc/`, `docs/archive/phases/v2-p4-hardening/`, `docs/archive/phases/v2-p5-entry-flow/`로 보관했다.
- Phase 5(D-038): 입장하면 3인칭에서 내 캐릭터가 출입문으로 들어와 착석하고(`건너뛰기` 가능), "도서관 사이클을 시작할까요?" 확인 후에 두 타이머·1인칭 전환·환경음이 시작된다. 헤드리스 Chrome(GPU) 스모크 20항목을 통과했고, 소리 재생 시점과 연출 체감은 사용자 확인이 남았다. `docs/tasks/phases/`에는 진행 중인 Phase가 없다.
- Phase 6(디자인 시스템 적용, `V2-P6-T01`~`T08`) 완료(2026-11-27, `docs/archive/phases/v2-p6-design-system/`로 보관): `DESIGN.md` 토큰·글꼴·층 클래스·3D 팔레트(`src/lib/three/palette.ts`) 전환, 레거시 0건, 단위 테스트 14개 파일 93개·타입체크·빌드·5개 해상도 UI 감사 통과.
- 공개 전 정비 Phase 9(`V2-P9-T01`~`T08`, `docs/tasks/phases/v2-p9-prerelease/`)를 등록했다. 2026-11-27 공개 전 검수에서 나온 발견 18건과 후속 항목을 다룬다. `V2-P9-T01`(사용자 직접 지시)·`V2-P9-T06`(DESIGN·PRD·ARCHITECTURE·계획 문서·`.env.example` 동기화, 통계 화면 대화 상자 층 D-056)·`V2-P9-T05`(Phase 6 FPS·화면 감사·키보드 기록 정정, 보관 문서에 정정 항목 추가)·`V2-P9-T08`(움직임 줄이기 입장 때 `건너뛰기` 깜빡임 제거, 발견 #19)·`V2-P9-T04`(누름 영역 44px·글자 토큰·정지 이미지 토큰화, 플래너 스크롤바 회귀·모바일 메뉴 잘림 수정, FPS 107~109%)·`V2-P9-T03`(검증 스크립트 재작성: 탭 1개, 진입 실패·겹침·누름 영역 검사, 교대 FPS 비교, `docs/guides/test.md`)과 `V2-P9-T02`(커밋 분리: Phase 6 코드 `9b9ed5e`, Phase 6 문서 `76891b2`, 이어서 T01 정비 커밋)는 완료했고, 나머지는 사용자 승인으로 하나씩 진행한다.
- `V2-P9-T01`(2026-11-27): 3D 밝기를 "어두운 방에 호롱불" 정도로 낮췄다(D-053, 1인칭 휘도 193→125, 3인칭 97→64). `npm run dev`를 webpack으로 바꿨다(D-054, Turbopack 하위 프로세스 실패 `0xc0000142`). 캐릭터 격자 위아래 화살표를 줄 이동으로, 주요 버튼 hover 색을 한 단계 어둡게 고쳤다(D-055). 단위 테스트 15개 파일 98개·타입체크·빌드 통과.
- 커밋 전 보안 점검(2026-11-26): 헤드리스 Chrome 감사 임시 프로필(`.tmp-chrome-audit/`)을 삭제하고 `.gitignore`로 재발을 막았다. 문서의 저장소 밖 로컬 절대경로는 `<외부 백업 폴더>`·`<로컬 임시 폴더>` 자리표시자로 가렸고, 사용자 승인에 따라 기존 커밋 18개의 이력에서도 같은 치환으로 재작성했다. 이어 GitHub 이메일 비공개 정책에 맞춰 전체 커밋의 작성자·커미터 이메일을 GitHub noreply 주소로 바꾸고, 이 저장소의 `user.email`도 noreply로 설정했다(`git filter-branch`, 커밋 메시지·작성자명·날짜 보존, 해시만 변경). 문서 속 커밋 해시 인용은 재작성 후 해시로 맞췄다(V2 이전 기준선은 현재 `f4bef36`). 재작성 전 이력은 저장소 밖 `<외부 백업 폴더>/history-before-path-scrub-2026-11-26.bundle`, `history-before-email-rewrite-2026-11-26.bundle`에 보관한다(`git clone <번들>`로 복구, 두 번들은 업로드 금지).
- 레거시 `.agent` 계획과 기록은 과거 증거로 보존하며 V2 백로그 기준이 아니다.

## DB 안전
- DB 자산은 `supabase/`에 Git 이력과 함께 보존한다(`schema.sql`, `scripts/`, D-014). 재사용 전 점검 사항은 `supabase/README.md`.
- 연결된 원격 Supabase 프로젝트는 없다. V2 이전 프로젝트는 사용자가 2026-11-27 삭제했다(D-037). 그 이전까지 운영 스키마·데이터는 변경하지 않았다.
- 로컬 `.env.local` 백업의 Supabase 키는 프로젝트 삭제로 무효다. 2차 DB는 Vercel 연동 Neon 무료 플랜과 Neon Auth로 한다(D-044).

## 2차 개발 계획
- 등록만 했고 아직 시작하지 않았다. Phase 7(`docs/tasks/phases/v2-p7-account-sync/`, 로그인·서버 저장)과 Phase 8(`docs/tasks/phases/v2-p8-checkout-diary/`, 퇴실 연출·AI 일기 카드), 결정 D-041~D-052.
- 요약: Google 로그인(비로그인 유지), 할 일은 퇴실 때 하루 묶음 저장, 순공 시작~정지 구간 기록과 일·주 통계, 설정·캐릭터는 브라우저에만, Gemini 무료 한도의 50% 안에서만 쓰는 1인칭 일기 문장(실패 시 기본 문장·안내·직접 쓰기), 선택 사항인 하루 마무리 장면과 일기장 카드.
