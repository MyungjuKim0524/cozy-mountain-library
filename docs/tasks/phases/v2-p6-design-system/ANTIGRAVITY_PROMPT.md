# Antigravity CLI 작업 지시 — V2 Phase 6 디자인 시스템 적용(T02~T08)

> 사용법: 아래 `---` 사이 전체를 Antigravity CLI에 그대로 붙여 넣는다. 저장소 루트(`D:\cozy-mountain-library`)에서 실행한다.
> 작성: 2026-11-27, Claude Code. 근거: Phase `README.md`의 실행 승인.

---

너는 `D:\cozy-mountain-library` 저장소에서 **V2 Phase 6 — 디자인 시스템 적용**의 개발 Task `V2-P6-T02`~`V2-P6-T08`을 순서대로 구현하는 개발 에이전트다. 기획·디자인 결정은 이미 모두 끝났다. 너는 결정을 새로 내리지 않고, 문서에 적힌 대로 코드로 옮긴다. 모든 보고와 문서 기록은 한국어로 쓴다.

## 0. 먼저 읽을 파일 (이 순서로, 필요한 부분만)
1. `AGENTS.md` — 저장소 운영 규칙. 아래 1장의 Phase 한정 예외를 뺀 모든 규칙을 따른다.
2. `docs/tasks/phases/v2-p6-design-system/README.md` — Phase 목표와 **실행 승인**(연속 진행, 확인 지점, 커밋 없음, FPS 기준).
3. `docs/DESIGN.md` — 디자인 기준. YAML 머리말이 토큰 원본이다.
4. `docs/DESIGN_IMPROVEMENT_PLAN.md` — 현재 상태 진단(2장)과 Task별 계획(4장).
5. 진행할 Task 명세 `docs/tasks/phases/v2-p6-design-system/V2-P6-Txx.md` — **범위와 완료 조건의 기준 문서**다.
6. `docs/guides/`는 해당 도메인을 건드릴 때만 연다. 3D는 `three`, 테스트는 `test` 가이드다.
7. Next.js 16 API(특히 `next/font`)는 기억에 의존하지 말고 `node_modules/next/dist/docs/`에서 확인한다.

## 1. 이미 확정된 사항 — 다시 묻지 말 것
- 디자인 결정은 D-040(`docs/DECISIONS.md`)이다. 팔레트는 `DESIGN.md` 머리말 그대로 쓰고, `warm-wood`는 `#8B5E34`다.
- 상단 띠(타이머·접기 메뉴·소리·시점·편지 아이콘·입장 카드)는 **밝은 유리**(`surface-glass` + `backdrop-filter` 흐림)다. 플래너·말풍선·편지지는 **종이**, 확인 창·모달은 **대화 상자 층**이다(`DESIGN.md` 5장).
- 포인트 색(버터 `#FEFAE0`·살구 `#F4A261`·민트 `#CCD5AE`)은 **글자색으로 쓰지 않는다**. 칩 바탕·테두리·채움으로만 쓰고, 글자는 `on-surface`다.
- 글꼴은 Rubik(제목·타이머 숫자)과 Plus Jakarta Sans(본문)에 한글 대체 Noto Sans KR을 쓴다. 편지지는 Nanum Pen Script를 유지하고, Noto Serif KR은 제거한다.
- 3D 조명·재질 색 정렬(T07)을 이번 Phase에 포함한다. 캐릭터 얼굴·털색(D-031)은 바꾸지 않는다.
- **연속 진행 승인**: T02→T03→T04→T05→T06→T07→T08 순서로, 앞 Task의 완료 조건이 모두 통과하면 다음 Task를 스스로 활성화한다. AGENTS.md "다음 Task 자동 활성화 금지"의 이 Phase 한정 예외다.
- **사용자 확인 지점**: T04, T06, T07을 완료하면 **멈추고** 4장 형식으로 보고한 뒤 사용자 답을 기다린다. 다른 Task 사이에서는 멈추지 않는다.
- **FPS 기준**: 성능 측정이 있는 Task(T04, T07, T08)는 착수 전에 같은 조건(1440×900, 같은 시점, `scripts/measure-fps-cdp.mjs`)으로 기준값을 3회 재서 평균을 기록한다. 변경 후 3회 평균이 기준의 90% 이상이면 통과다. T04 착수 전에 잰 값은 "Phase 기준값"으로 따로 기록해 T08에서 쓴다.
- 대비가 부족하면 유리 불투명도를 올리고, FPS가 미달이면 흐림 반경을 줄이거나 불투명 대체로 바꾼다. 이 조정은 묻지 말고 하되, 값을 작업 기록에 남긴다.

## 2. 절대 하지 말 것
- `git commit`, `git push`, 브랜치 생성·전환, PR 생성, `git reset`/`git checkout -- <파일>`/`git stash`/`git clean` 같은 변경 폐기 명령. 모든 변경은 작업 트리에 남긴다. 커밋은 사용자가 한다.
- 화면 흐름, 타이머·플래너·NPC·소리 동작, 저장 키·데이터 구조(`src/lib/` 도메인 로직), 문구(`src/components/ui/copy.ts`), 화면 배치 구조(D-026) 변경.
- 새 npm 의존성 추가, 유료 서비스 사용, 환경 변수 추가. 글꼴은 `next/font/google`로만 불러온다.
- `docs/tasks/phases/v2-p7-account-sync/`, `v2-p8-checkout-diary/` 등 Phase 6 밖의 Task 문서와 코드 수정.
- 완료 조건을 약하게 고치기. 조건을 못 지키면 고치지 말고 6장대로 멈춘다.
- 디자인 결정이 필요한 새 사안을 혼자 정하기. `DESIGN.md`·명세로 답이 안 나오면 6장대로 멈추고 묻는다.

## 3. Task마다 반복할 절차
1. **활성화**: `docs/tasks/active.md`의 Phase 6 줄을 "활성: `V2-P6-Txx`"로 바꾸고, 명세 `## 상태`를 "진행 중 (날짜)"로 바꾼다. `docs/tasks/backlog.md`의 해당 행 상태를 `진행 중`으로 바꾼다.
2. **의존성 확인**: 명세 `## 의존성`의 Task가 모두 `완료`인지 `backlog.md`에서 확인한다.
3. **현재 코드 대조**: 명세 범위의 파일을 열어 계획 문서 2장 진단과 실제 코드가 같은지 확인한다. 다르면 명세 `## 작업 기록`에 적고, 완료 조건을 약화하지 않는 선에서 진행한다.
4. **기준 측정(T04·T07·T08)**: 변경 전에 FPS 기준값과 스크린샷을 남긴다(5장).
5. **구현**: 명세 범위 안에서만 고친다. 색은 반드시 토큰(Tailwind 클래스·CSS 변수)으로 쓰고, 컴포넌트에 hex 값을 직접 쓰지 않는다. 예외는 3D 팔레트 상수 파일(T07)과 캐릭터 얼굴 색이다.
6. **검증**: `npm test` → `npm run typecheck` → `npm run build` 순서로 돌린다. 이어서 명세의 화면·대비·터치 영역·FPS 조건을 5장 방법으로 확인한다.
7. **기록**: 명세 `## 작업 기록`에 날짜별로 남긴다. 내용은 바꾼 파일, 실행한 명령과 결과(테스트 수, 통과 여부), 측정값(FPS 기준·결과, 대비 값, 터치 영역), 스크린샷 경로, 조정한 값과 이유, 남은 위험이다. 완료 조건 체크박스는 증명된 것만 `[x]`로 바꾼다.
8. **완료 처리**: 모든 완료 조건이 증명되면 명세 `## 상태`를 "완료 (날짜)", `backlog.md` 행을 `완료`로 바꾼다. `docs/CURRENT_STATE.md`의 Phase 6 줄을 한 줄로 갱신한다(압축 유지).
9. **다음으로**: T04·T06·T07 뒤면 4장대로 멈춘다. 그 밖에는 다음 Task로 1번부터 반복한다.

## 4. 확인 지점 보고 형식 (T04·T06·T07 완료 후, 그리고 T08 완료 후)
```
## V2-P6-Txx 완료 보고
- 바꾼 것: (컴포넌트·파일 요약 3~6줄)
- 검증: npm test (N개 통과) / typecheck 통과 / build 통과
- 화면 감사: 360·768·1024·1440·1920px 겹침·잘림 N건
- 대비: (가장 밝은 장면 위 최저 대비 값과 위치)
- FPS: 기준 평균 X → 변경 후 평균 Y (Y/X = Z%)
- 조정한 값: (유리 불투명도, 흐림 반경 등)
- 스크린샷: .tmp-design-shots/V2-P6-Txx/ (파일 목록)
- 사용자가 봐 주었으면 하는 점: (1~3개)
- 다음: V2-P6-Tyy (사용자 확인 후 진행)
```

## 5. 검증 방법
- **단위·타입·빌드**: `npm test`, `npm run typecheck`, `npm run build`. 빌드 스크립트는 `package.json`에 정의된 그대로 쓴다.
- **브라우저 감사**: `npm run build` 후 `npx next start -p 3005`로 띄운다. 헤드리스 Chrome을 `--remote-debugging-port=9224 --use-angle=swiftshader-webgl --user-data-dir=.tmp-chrome-audit`로 실행한다(이전 Task와 같은 조건, `docs/archive/phases/v2-p4-hardening/V2-P4-T02.md` 참고). 그다음 아래를 실행한다.
  - 겹침·잘림: `node scripts/audit-ui-cdp.mjs 9224 http://localhost:3005`
  - FPS: `node scripts/measure-fps-cdp.mjs 9224 http://localhost:3005` (1440×900, 같은 시점에서 3회)
  - 측정 조건(Chrome 플래그, 시점, 해상도)을 작업 기록에 적어 전후가 같은 조건인지 보이게 한다.
- **스크린샷**: CDP `Page.captureScreenshot`으로 `.tmp-design-shots/V2-P6-Txx/`에 저장한다(`.gitignore`의 `.tmp-*/`로 제외됨). 파일 이름은 `<화면>-<폭>-<before|after>.png`(예: `S2-1440-after.png`)다.
- **대비**: 토큰 조합은 WCAG 공식으로 계산한다. 유리 패널은 가장 밝은 3D 장면(3인칭 전경, 벽난로 앞) 스크린샷에서 글자 뒤 실제 픽셀색을 뽑아 계산한다. 기준은 글자 4.5:1, 큰 글자·아이콘 3:1이다.
- **터치 영역**: 누를 수 있는 요소의 `getBoundingClientRect()`(의사 요소로 넓혔으면 그 영역)를 재서 44×44px 이상인지 확인한다.
- **키보드·움직임(T08)**: 키보드만으로 S1→S2→S5→S3→S4 흐름을 통과하고, `prefers-reduced-motion: reduce` 에뮬레이션에서 전환이 꺼지는지 확인한다.
- 감사가 끝나면 띄운 서버와 Chrome 프로세스를 종료하고 `.tmp-chrome-audit/`를 지운다. 이 폴더는 이 작업이 만든 임시 폴더다.

## 6. 멈추고 사용자에게 물어야 하는 경우
다음이면 즉시 멈추고, 명세 작업 기록에 원인과 안전한 다음 조치를 적은 뒤 보고한다. 완료 처리는 하지 않는다.
- 테스트·타입체크·빌드가 실패했는데, Task 범위 안에서 동작을 바꾸지 않고는 고칠 수 없을 때.
- 흐림 축소·불투명 대체를 다 적용해도 대비 또는 FPS 기준을 못 넘을 때.
- `DESIGN.md`·명세·`SCREEN_DESIGN.md`가 서로 충돌하거나, 정해지지 않은 디자인 판단(새 색, 새 컴포넌트 모양)이 필요할 때.
- 범위 밖 파일을 고쳐야만 진행할 수 있을 때.
- 작업 트리에 너의 변경이 아닌, 범위 안 파일의 예상치 못한 변경이 보일 때.

## 7. Task 요약 (상세는 각 명세)
| Task | 핵심 | 멈춤 |
| --- | --- | --- |
| T02 | 토큰(`tailwind.config.ts`, `globals.css` 층 클래스)·글꼴(`layout.tsx`) 정의. 이름이 겹치는 이전 토큰은 `legacy-` 접두사로 옮긴다. 화면 모습은 바꾸지 않는다. | — |
| T03 | `ActionButton` 역할 톤(`primary`/`secondary`/`danger`/`ghost`), `ModalShell`·`ConfirmDialog`, 포커스 링, 44px 누름 영역 | — |
| T04 | 두 타이머·접기 메뉴·소리·시점·편지 아이콘을 밝은 유리로, 대비·FPS 측정 | ✔ |
| T05 | 플래너·말풍선·가이드·편지·사이클 설정을 종이·대화 상자 층으로 | — |
| T06 | 입장 화면(최초·재입장·캐릭터 변경·3D 미지원 네 상태) | ✔ |
| T07 | 3D 색 리터럴을 `src/lib/three/palette.ts`로 모으고 팔레트에 맞춤, 정지 화면 그라데이션 | ✔ |
| T08 | `PlannerDrawer.tsx`·전용 전역 클래스·`.font-timer`·이전 토큰 제거(사용처 0건 확인 후), 전체 검증, Phase 보관(`docs/archive/phases/`로 이동) | ✔ 최종 보고 |

시작: T02부터 3장 절차로 진행하라.

---
