# 디자인·UI/UX 개선 계획

> 문서 상태: 완료 (2026-11-27) — Phase 6(`V2-P6-T01`~`T08`)으로 모두 수행했다. 실측과 다른 기록의 정정과 남은 보완은 공개 전 정비 Phase 9(`docs/archive/phases/v2-p9-prerelease/`)에서 했다. 이 문서는 계획 당시 기록으로 보존한다.
> 기준: `docs/DESIGN.md`(디자인 시스템), `docs/product/SCREEN_DESIGN.md`(화면 구조·동작), `docs/product/PRODUCT_SPEC.md`(제품 동작 — 최우선)
> Phase: `V2-P6` — 디자인 시스템 적용 (보관: `docs/archive/phases/v2-p6-design-system/`)

## 1. 목적과 범위

`docs/DESIGN.md`의 색·글꼴·모양·깊이 규칙을 입장 화면(S1)부터 학습 화면(S2~S5)까지 모든 화면에 적용한다. 3D 장면 위 UI를 "어두운 패널"에서 "서리 낀 유리 + 종이" 구조로 바꿔, 따뜻하고 가벼운 산장 분위기로 통일한다.

**범위**
- 디자인 토큰(`tailwind.config.ts`, `src/app/globals.css`)과 글꼴(`src/app/layout.tsx`)
- `src/components/ui/`의 표시 컴포넌트 전부
- 3D 조명·재질 색과 3D 미지원 정지 화면의 색 정렬
- 문서 동기화(`SCREEN_DESIGN.md` 5장 색 값, `DECISIONS.md` 결정 기록)

**비범위 — 바꾸지 않는다**
- 화면 흐름, 타이머·플래너·NPC·소리 동작, 저장 데이터 구조(`src/lib/` 도메인 로직)
- 화면 배치 원칙(D-026: 조작 UI는 위쪽 띠, 가운데·아래는 3D와 말풍선)
- 문구(`copy.ts`)와 말투 규칙, 3D 모델 형태와 캐릭터 얼굴 색(D-031)

## 2. 현재 상태 진단

2026-11-27 기준으로 코드를 확인한 결과다.

### 2.1 토큰과 스타일
| # | 발견 | 근거 | 영향 |
| --- | --- | --- | --- |
| A1 | 이전 색 토큰 9종(`cozy-cream`, `mocha-brown`, `night-cocoa`, `dusty-rose` 등)이 컴포넌트 19개에 직접 박혀 있다. 많이 쓰는 곳은 `ActionButton` 18회, `PlannerMemo` 17회, `EntryScreen` 15회다. | `grep` 결과 | 토큰만 바꾸면 의미가 어긋난다. 역할 토큰으로 옮기는 작업이 필요하다. |
| A2 | 세 포인트 색이 DESIGN.md와 다르다. 버터 `#F4D68A`→`#FEFAE0`, 살구 `#EDB58A`→`#F4A261`, 민트 `#B9D3BA`→`#CCD5AE`. | `tailwind.config.ts`, `globals.css`, `SCREEN_DESIGN.md` 5장 | 문서 세 곳과 코드가 함께 바뀌어야 한다. |
| A3 | 타이머 숫자가 포인트 색 글자다(`text-butter-yellow`, `text-sage-mint`). 어두운 패널에서는 읽히지만, 새 밝은 유리 위에서는 대비가 1.0~2.0:1로 떨어진다. | `CycleTimer.tsx:54`, `StudyTimer.tsx:41` | 패널만 밝게 바꾸면 숫자가 사라진다. 색 사용 규칙을 함께 바꿔야 한다. |
| A4 | 상단 띠 패널은 불투명 어두운 패널(`panel-dark`, `rgba(41,35,31,.91)`)이라 3D 장면을 무겁게 가린다. | `globals.css` | DESIGN.md 5장의 유리 층으로 바꿀 대상이다. |
| A5 | `ActionButton` 톤이 색 이름(`butter`/`apricot`/`sage`/`mocha`/`ghost-*`)이고 역할 이름이 아니다. | `ActionButton.tsx` | 주요·보조·위험 구분이 화면마다 다르다. |

### 2.2 글꼴
| # | 발견 | 근거 |
| --- | --- | --- |
| B1 | Rubik·Plus Jakarta Sans를 불러오지 않는다. 지금은 Noto Sans KR 하나다. | `layout.tsx` |
| B2 | `Noto_Serif_KR`를 불러오지만 쓰는 곳은 사용되지 않는 `PlannerDrawer`뿐이다. 불필요한 글꼴 다운로드다. | `layout.tsx:5`, `globals.css .modal-title` |
| B3 | `.font-timer`가 불러오지 않은 `DM Sans`를 지정하고 있고, 어디서도 쓰이지 않는다. | `globals.css:46` |

### 2.3 남은 레거시
| # | 발견 | 근거 |
| --- | --- | --- |
| C1 | `PlannerDrawer.tsx`는 어디서도 import하지 않는다. 입력 제한도 100자라 현재 기획(40자)과 다르다. | `grep` 결과 |
| C2 | `.glass`, `.button-primary`, `.button-secondary`, `.input`, `.modal-card`, `.modal-backdrop`, `.close-button`, `.eyebrow`, `.modal-title`, `.paper-texture`는 `PlannerDrawer`에서만 쓴다. | `globals.css` |

### 2.4 사용성·접근성
| # | 발견 | 근거 | DESIGN.md 기준 |
| --- | --- | --- | --- |
| D1 | 누르는 영역이 44px보다 작은 요소가 많다. 타이머 버튼 `h-8`(32px), 메뉴 버튼 `h-10`(40px), 할 일 입력·추가 `h-8`, 할 일 삭제 `h-6`(24px), 메뉴 안 버튼 `h-9`. | 각 컴포넌트 | `touch-target` 44px |
| D2 | 포커스 외곽선이 버터 옐로우다. 새 버터 `#FEFAE0`는 밝은 표면에서 보이지 않는다. | `globals.css :focus-visible` | 3px `primary` + `surface` 링 |
| D3 | 상태가 색만으로 구분되는 곳은 없다. 단계 칩 글자, 체크 표시가 있다. → 유지한다. | `CycleTimer`, `PlannerMemo` | 8장 |
| D4 | 편지 아이콘 링이 `dusty-rose`다. DESIGN.md에서는 `apricot`이다. | `LetterIcon.tsx:14` | 7.6절 |

## 3. 개선 원칙

1. **동작은 그대로, 겉모습만 바꾼다.** 각 Task는 기존 테스트(`npm test`)를 깨지 않아야 하고, 문구·흐름·저장 키를 바꾸지 않는다.
2. **토큰 먼저, 컴포넌트는 그다음.** 컴포넌트에 색 값을 직접 쓰지 않는다. 역할 토큰(`primary`, `surface-glass` 등)만 쓴다.
3. **유리는 시스템, 종이는 NPC.** 타이머·메뉴·입장 카드는 유리로, 메모지·말풍선·편지지·확인 창은 종이·대화 상자 층으로 만든다.
4. **3D 성능이 우선이다.** `backdrop-filter` 때문에 FPS가 기준 아래로 떨어지면 흐림을 빼고 불투명 바탕으로 대체한다.
5. **이전 토큰은 마지막에 지운다.** 옮기는 동안에는 새 토큰과 이전 토큰을 함께 두고, 모든 화면을 옮긴 뒤 한 번에 제거한다.

## 4. 단계별 계획 (제안 Task)

| 순서 | ID | 제목 | 의존성 | 규모 |
| --- | --- | --- | --- | --- |
| 1 | V2-P6-T01 | 디자인 시스템 결정 기록과 문서 동기화 | — | 소 |
| 2 | V2-P6-T02 | 토큰·글꼴 기반 구축 | T01 | 중 |
| 3 | V2-P6-T03 | 기본 컴포넌트(버튼·모달·포커스) 전환 | T02 | 중 |
| 4 | V2-P6-T04 | 상단 띠 유리 전환(타이머·접기 메뉴·소리·시점) | T03 | 중 |
| 5 | V2-P6-T05 | 종이 레이어 전환(플래너·말풍선·편지·확인 창·설정 모달) | T03 | 중 |
| 6 | V2-P6-T06 | 입장 화면 전환 | T03 | 소 |
| 7 | V2-P6-T07 | 3D 조명·재질과 정지 화면 색 정렬 | T02 | 중 |
| 8 | V2-P6-T08 | 레거시 정리와 전체 검증 | T04~T07 | 중 |

T04·T05·T06·T07은 서로 독립이다. 그래도 하나씩 순서대로 활성화한다(AGENTS.md: 활성 Task는 하나).

### V2-P6-T01 — 디자인 시스템 결정 기록과 문서 동기화
- `DECISIONS.md`에 `D-040 — 디자인 시스템 Cozy Cabin Library 채택`을 기록한다. 포함 내용: 팔레트 교체, `warm-wood` 수정, 유리/종이 구분, 포인트 색은 글자색 금지, 글꼴 구성.
- `SCREEN_DESIGN.md` 5장 타이머 색 표를 새 값으로 바꾸고, 시각 규칙은 `DESIGN.md`를 따른다는 문장을 넣는다. 기존 D-030 항목은 "D-040으로 대체"로 표시한다.
- `AGENTS.md` 문서 지도에 `docs/DESIGN.md`와 이 계획 문서를 추가한다.
- **완료 조건**: 세 문서의 색 값이 `DESIGN.md` 머리말과 일치한다. 문서 사이에 충돌하는 색 값이 없다(`grep #F4D68A docs/product` 결과 0건, archive 제외).

### V2-P6-T02 — 토큰·글꼴 기반 구축
- `tailwind.config.ts`에 `DESIGN.md` 머리말의 색, `borderRadius`, `spacing`(`touch-target`, `margin-mobile`), `fontFamily`(`display`=Rubik, `sans`=Plus Jakarta Sans, 둘 다 Noto Sans KR로 대체, `pen`=Nanum Pen Script)를 추가한다. 이전 색 토큰은 T08까지 남긴다.
- `globals.css`에 CSS 변수(`--color-*`)를 정의한다. 새 층 클래스 `.layer-glass`, `.layer-paper`, `.layer-dialog`, `.layer-scrim`(DESIGN.md 5장)을 추가한다. `backdrop-filter`를 지원하지 않을 때의 대체(`@supports not (backdrop-filter: blur(1px))`)도 함께 둔다.
- `layout.tsx`: `next/font/google`으로 Rubik·Plus Jakarta Sans를 불러오고, `Noto_Serif_KR`는 뺀다(B2). 글꼴 API는 `node_modules/next/dist/docs/`에서 Next 16 기준으로 확인한다.
- **완료 조건**: `npm run typecheck`, `npm test`, `npm run build`가 통과한다. 화면 모습은 아직 바뀌지 않는다(새 토큰은 정의만 한다). 글꼴 다운로드 수가 늘어난 만큼(Rubik·Jakarta 추가, Serif 제거) 빌드 결과에 기록한다.

### V2-P6-T03 — 기본 컴포넌트 전환
- `ActionButton` 톤을 역할 기준으로 바꾼다: `primary` / `secondary` / `danger` / `ghost`. 호출하는 곳을 모두 옮긴다. 크기 `sm`은 보이는 높이 32px를 유지하되, 의사 요소로 누르는 영역을 44px로 넓힌다(D1).
- `ModalShell`: `.layer-dialog` + `.layer-scrim`, `lg` 둥글기를 적용한다.
- `ConfirmDialog`: 확정 버튼 톤을 정한다. 할 일 삭제·순공 초기화는 `danger`, 할 일 추가는 `primary`다.
- `:focus-visible`을 `primary` 3px + `surface` 링으로 바꾼다(D2).
- **완료 조건**: 버튼·모달을 쓰는 모든 화면이 새 톤을 쓴다. 키보드 포커스가 유리·종이·어두운 장면 위에서 모두 보인다. 텍스트 대비가 AA를 만족한다.

### V2-P6-T04 — 상단 띠 유리 전환
- `CycleTimer`·`StudyTimer`: `.layer-glass`, 위쪽 4px 포인트 테두리, 숫자는 `on-surface` + Rubik `timer-lg` / `headline-md`(A3). 단계 칩은 포인트 색 바탕 + `on-surface` 글자를 쓰고, 버터 칩에는 `outline-variant` 테두리를 둔다.
- `FoldMenu`: 원형 유리 ☰ 버튼(44px)과 유리 패널.
- `SoundPanel`: 스위치 켜짐 `sage-mint`, 슬라이더 채움 `primary-container`, 손잡이 `primary`. `input[type=range]` 색 지정을 `globals.css`의 `accent-color`에서 토큰으로 옮긴다.
- `ViewToggle`: 알약 두 칸, 선택 칸 `primary-container`.
- `LetterIcon`: 원형 종이 버튼, `apricot` 링(D4).
- **완료 조건**: 360·768·1024·1440·1920px에서 겹침·잘림이 없다(`scripts/audit-ui-cdp.mjs`). 3D 장면이 가장 밝은 시점(3인칭 전경, 벽난로 앞)에서도 타이머 글자 대비가 4.5:1 이상이다. 부족하면 유리 불투명도를 올린다.

### V2-P6-T05 — 종이 레이어 전환
- `PlannerMemo`: `.layer-paper`, `DEFAULT` 둥글기, 점선 구분선. 입력란은 안쪽 그림자에 포커스 빛 테두리를 둔다. 체크박스는 `sage-mint` 채움이고, 삭제 버튼 누름 영역을 44px로 넓힌다(D1).
- `NpcBubble`, `BubbleGuide`, `GuideProgress`: 종이 표면, `md` 둥글기, 진행 막대 색(DESIGN.md 7.5).
- `LetterConfirmPopup`, `LetterGuide`: 편지지 줄무늬 색을 `outline-variant`로 바꾸고, 현재 동작 강조는 `butter-yellow` 형광펜으로 한다.
- `CycleSettingsModal`: [`−` · 값 · `+`] 원형 보조 버튼.
- **완료 조건**: 말풍선·메모지·편지지가 유리 패널과 눈으로 구분된다. 편지지의 손글씨 글꼴과 줄 간격이 기존과 같다. 플래너 6줄 스크롤, 40자 제한, 모바일 접힘 동작이 그대로다.

### V2-P6-T06 — 입장 화면 전환
- 입장 카드를 `.layer-glass` + `lg` 둥글기로 바꾸고, 뒤에 `inverse-surface` 0.4 막을 깐다.
- 서비스 이름은 Rubik `headline-lg`(모바일 `headline-lg-mobile`), `on-surface`로 쓴다.
- 캐릭터 카드: `md` 둥글기, 선택 시 `primary-container` 테두리와 체크 배지. 얼굴 색은 바꾸지 않는다(D-031).
- 3D 준비 중 진행 막대와 3D 미지원 안내 문구 상자에 새 색을 적용한다.
- **완료 조건**: 최초 입장·재입장·캐릭터 변경(`mode="change"`)·3D 미지원 네 상태의 화면을 확인하고 기록한다.

### V2-P6-T07 — 3D 조명·재질과 정지 화면 색 정렬
- `LibraryCanvas.tsx`, `builders.ts`의 색 리터럴(약 95곳)을 팔레트 상수 파일(예: `src/lib/three/palette.ts`)로 모은다. 그 상수를 DESIGN.md 7.9절 대응에 맞춘다: 벽난로·전등은 `apricot`·`butter-yellow`, 목재는 `warm-wood`·`primary`, 노을은 `apricot`→`tertiary-container`.
- 밝기와 노출은 크게 바꾸지 않는다. 유리 UI 대비(T04)가 깨지지 않는 범위에서만 색을 바꾼다.
- `LibraryScenePlaceholder`(정지 화면)의 그라데이션을 같은 팔레트로 맞춘다.
- **완료 조건**: 바꾸기 전후의 스크린샷을 같은 시점에서 비교한다. FPS가 기존 측정값 아래로 떨어지지 않는다(`scripts/measure-fps-cdp.mjs`). 캐릭터 털색은 그대로다.

### V2-P6-T08 — 레거시 정리와 전체 검증
- 쓰지 않는 `PlannerDrawer.tsx`와 그 전용 클래스(C1·C2), `.font-timer`(B3), 이전 색 토큰 9종을 지운다. 지우기 전에 `grep`으로 사용처가 0건인지 확인한다. 되돌릴 경로는 Git 이력이다.
- 전체 검증: `npm test`, `npm run typecheck`, `npm run build`, 다섯 화면 폭 UI 감사, FPS 측정, 키보드만으로 S1→S2→S5→S3→S4 흐름 통과, `prefers-reduced-motion` 확인.
- `CURRENT_STATE.md` 갱신, Phase 폴더 보관.
- **완료 조건**: `src`에서 이전 토큰 이름 `grep` 결과 0건, 위 검증 전부 통과, 결과를 각 Task 작업 기록에 남긴다.

## 5. 검증 방법

| 항목 | 방법 | 기준 |
| --- | --- | --- |
| 동작 회귀 | `npm test`, `npm run typecheck`, `npm run build` | 모두 통과 |
| 배치·겹침 | `scripts/audit-ui-cdp.mjs`(360·768·1024·1440·1920px) | 겹침·잘림 0건(`SCREEN_DESIGN.md` 3장) |
| 대비 | 토큰 조합 계산, 밝은 3D 장면 위 실측 | 글자 4.5:1, 큰 글자·아이콘 3:1 이상 |
| 터치 영역 | UI 감사 스크립트로 누를 수 있는 요소 크기 측정 | 44×44px 이상 |
| 성능 | `scripts/measure-fps-cdp.mjs`, 유리 흐림 켜기/끄기 비교 | 기존 측정값 대비 하락 없음 |
| 시각 확인 | 화면별(S1~S5) 전후 스크린샷 | 작업 기록에 첨부 |

## 6. 위험과 대응

| 위험 | 대응 |
| --- | --- |
| 유리 흐림(`backdrop-filter`)이 3D 렌더링과 겹쳐 FPS가 떨어진다. | T04에서 측정한다. 떨어지면 흐림 반경을 줄이거나 불투명 대체로 바꾼다. 저사양 감지 조건은 T04에서 정한다. |
| 밝은 유리 위 글자가 밝은 3D 장면에서 안 읽힌다. | 글자 있는 유리는 불투명도 0.65 이상을 지킨다. 가장 밝은 시점에서 실측한다. |
| 영문 글꼴 2종 추가로 첫 로딩이 늘어난다. | Noto Serif KR 제거로 상쇄한다. 필요한 굵기만 불러오고(Rubik 600·700, Jakarta 400·500·600) `display: swap`을 쓴다. |
| 버튼 톤 이름 변경으로 호출부가 많이 바뀐다. | T03에서 한 번에 바꾸고 타입체크로 누락을 잡는다(톤은 문자열 유니언 타입). |
| 지금 작업 트리에 커밋하지 않은 변경이 많다. | Phase 시작 전에 사용자가 현재 변경을 커밋할지 정한다. 디자인 변경과 섞이지 않게 한다. |
| 시각 결과를 자동 테스트로 잡지 못한다. | 스크린샷 비교와 UI 감사 스크립트 결과를 작업 기록에 남긴다. 시각 회귀 도구는 도입하지 않는다(유료·신규 의존성 회피). |

## 7. 사용자 결정 (2026-11-27 확정)

1. **`warm-wood` 색**: `#8B5E34`(갈색)로 확정한다. 원본 `#9B5DE5`(보라)는 쓰지 않는다.
2. **상단 띠 밝기**: 추천안대로 밝은 유리(`surface-glass` + 흐림)로 바꾼다. `DESIGN.md`의 톤을 그대로 따르고 시스템 UI(유리)와 NPC(종이)를 구분하기 위해서다. 가장 밝은 3D 시점에서 대비가 부족하거나 FPS가 떨어지면 V2-P6-T04에서 불투명도를 올리거나 흐림을 빼서 대응한다.
3. **Phase 등록**: `V2-P6`으로 `backlog.md`에 등록했다. Task 수행은 사용자가 지시할 때 시작한다.
4. **3D 색 정렬(T07)**: 이번 Phase에 포함한다.
