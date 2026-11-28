---
name: Cozy Cabin Library
colors:
  surface: '#fff8f5'
  surface-dim: '#e2d8d2'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fcf2eb'
  surface-container: '#f6ece6'
  surface-container-high: '#f0e6e0'
  surface-container-highest: '#eae1db'
  on-surface: '#1f1b17'
  on-surface-variant: '#50453b'
  inverse-surface: '#342f2c'
  inverse-on-surface: '#f9efe9'
  outline: '#82756a'
  outline-variant: '#d4c4b7'
  surface-tint: '#7d562d'
  primary: '#7d562d'
  on-primary: '#ffffff'
  primary-container: '#d4a373'
  on-primary-container: '#5b3912'
  inverse-primary: '#f0bd8b'
  secondary: '#665e45'
  on-secondary: '#ffffff'
  secondary-container: '#eee2c2'
  on-secondary-container: '#6d644b'
  tertiary: '#3d627c'
  on-tertiary: '#ffffff'
  tertiary-container: '#8cb1ce'
  on-tertiary-container: '#1d445d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdcbd'
  primary-fixed-dim: '#f0bd8b'
  on-primary-fixed: '#2c1600'
  on-primary-fixed-variant: '#623f18'
  secondary-fixed: '#eee2c2'
  secondary-fixed-dim: '#d2c6a7'
  on-secondary-fixed: '#211b08'
  on-secondary-fixed-variant: '#4e462f'
  tertiary-fixed: '#c9e6ff'
  tertiary-fixed-dim: '#a6cbe9'
  on-tertiary-fixed: '#001e2f'
  on-tertiary-fixed-variant: '#244a63'
  background: '#fff8f5'
  on-background: '#1f1b17'
  surface-variant: '#eae1db'
  butter-yellow: '#FEFAE0'
  apricot: '#F4A261'
  sage-mint: '#CCD5AE'
  warm-wood: '#8B5E34'
  surface-glass: rgba(255, 255, 255, 0.65)
typography:
  headline-lg:
    fontFamily: Rubik
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Rubik
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Rubik
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 30px
  timer-lg:
    fontFamily: Rubik
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 40px
  timer-lg-mobile:
    fontFamily: Rubik
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 36px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  letter:
    fontFamily: Nanum Pen Script
    fontSize: 30px
    fontWeight: '400'
    lineHeight: 38px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  margin-mobile: 0.75rem
  space-xs: 0.375rem
  space-sm: 0.75rem
  space-md: 1.25rem
  space-lg: 2rem
  space-xl: 3rem
  touch-target: 2.75rem
---

# Cozy Mountain Library 디자인 시스템

> 문서 상태: 적용 완료 (Phase 6 2026-11-27, 공개 전 정비 Phase 9 반영 2026-11-28). 구현과 다른 점은 9장에 적는다.
> 근거: Stitch 시안 `Cozy Cabin Library`(색·톤앤매너 원본), `docs/product/SCREEN_DESIGN.md`(화면 구조), `src/components/ui/`(현재 구현)
> 범위: 색, 글꼴, 모양, 깊이, 컴포넌트의 시각 규칙만 정한다. 화면 구성과 동작은 `SCREEN_DESIGN.md`, 제품 동작은 `PRODUCT_SPEC.md`가 우선한다.
> 위 YAML 머리말이 토큰 원본이다. 색 값은 Stitch 시안을 그대로 따르고, `warm-wood` 하나만 고쳤다(9장).

## 1. 브랜드와 스타일

해 질 녘 산속 나무 산장 도서관에서 친구들과 함께 공부하는 느낌을 준다. 따뜻하고 포근하며, 오래 켜 두어도 부담이 없는 화면을 목표로 한다.

- **분위기**: 해 질 녘 산장의 따뜻한 불빛 아래에서 조용히 집중하는 시간. 장난스럽기보다는 아늑하고 편안하다.
- **스타일**: 부드러운 글래스모피즘(반투명 유리 패널) + 둥글고 유기적인 모양 + 따뜻한 파스텔 톤.
- **주인공은 3D 도서관이다.** UI는 3D 장면 위에 떠 있는 서리 낀 산장 창문처럼 보이게 하고, 장면을 가리는 면적을 최소로 한다(D-026).
- **두 가지 목소리**: 시스템 안내(확인 창, 버튼, 안내 문구)는 차분한 UI 글꼴과 존댓말, NPC 대사(말풍선, 편지지)는 종이 질감과 반말로 구분한다(`SCREEN_DESIGN.md` 5장).

## 2. 색

흙빛 나무색을 뼈대로, 버터 옐로우·살구색의 노을빛과 세이지 민트의 차분한 포인트를 더한다.

### 2.1 역할별 사용

| 역할 | 토큰 | 쓰는 곳 |
| --- | --- | --- |
| 기본 표면 | `surface`, `surface-container-*` | 확인 창, 모달, 말풍선, 플래너 메모지 바탕 |
| 유리 표면 | `surface-glass` + 배경 흐림 | 3D 위에 뜨는 패널(타이머, 접기 메뉴, 입장 카드) |
| 본문 글자 | `on-surface`, `on-surface-variant` | 모든 밝은 표면 위 글자 |
| 주요 행동 | `primary` / `on-primary` | `입장하기`, `저장`, 확인 창의 확정 버튼, 할 일 `추가` |
| 보조 행동 | `secondary-container` / `on-secondary-fixed-variant` | `취소`, `괜찮아`, `아니요`, `그만하기`. 글자는 대비를 높이려고 `on-secondary-container`(4.56:1) 대신 `on-secondary-fixed-variant`(7.27:1)를 쓴다(V2-P6-T03) |
| 선택·강조 | `primary-container` / `on-primary-container` | 선택된 캐릭터 카드 테두리, 시점 토글의 선택 칸 |
| 위험 행동 | `error` / `on-error` | 할 일 `삭제` 확정, 순공 `초기화` 확정 |
| 장면 바탕 | `inverse-surface`, `inverse-on-surface` | 3D 로딩 전 배경, 3D 미지원 안내, 모달 뒤 어둡게 깔리는 막 |

### 2.2 포인트 색 (타이머·상태 구분)

`SCREEN_DESIGN.md` 5장의 "두 타이머는 명칭·색·버튼으로 구분" 규칙을 이 팔레트로 옮긴다.

| 대상 | 색 | 쓰는 방법 |
| --- | --- | --- |
| `도서관 사이클` — 집중 | `butter-yellow` `#FEFAE0` | 단계 칩 바탕, 패널 위쪽 테두리 |
| `도서관 사이클` — 휴식 | `apricot` `#F4A261` | 단계 칩 바탕, 패널 위쪽 테두리 |
| `나의 순공 시간` | `sage-mint` `#CCD5AE` | 패널 위쪽 테두리, 상태 점 |
| 체크·켜짐 상태 | `sage-mint` | 할 일 체크박스 채움, 소리 켜짐 스위치 |
| 편지 아이콘 강조 | `apricot` | 아이콘 둘레 링 |

**포인트 색은 글자색으로 쓰지 않는다.** 세 포인트 색은 모두 밝아서 밝은 표면 위 글자로 쓰면 읽을 수 없다(`butter-yellow` 1.0:1, `apricot` 2.0:1, `sage-mint` 1.5:1 — `surface` 기준). 바탕·테두리·채움으로만 쓰고, 그 위 글자는 `on-surface`(`#1f1b17`)로 쓴다(버터 16.3:1, 살구 8.3:1, 민트 11.2:1). 버터 옐로우 칩은 바탕과 거의 같은 색이라 `outline-variant` 테두리를 함께 둔다.

### 2.3 대비 기준

- 글자와 바탕은 WCAG AA(일반 글자 4.5:1, 큰 글자·아이콘 3:1) 이상을 지킨다.
- 확인된 조합: `on-surface`/`surface` 16.3, `primary`/`surface` 6.2, `on-primary`/`primary` 6.5, `on-primary-container`/`primary-container` 4.6, `on-surface-variant`/`surface` 8.9.
- 유리 패널은 뒤의 3D 장면 밝기에 따라 대비가 바뀐다. 글자가 있는 유리 패널은 불투명도 0.65 아래로 내리지 않는다. 밝은 장면 위에서 대비가 부족하면 `surface-container-low`로 불투명도를 올린다.

## 3. 글꼴

| 용도 | 글꼴 | 비고 |
| --- | --- | --- |
| 제목, 타이머 숫자 | Rubik | 둥근 기하 형태로 친근한 인상 |
| 본문, 버튼, 라벨 | Plus Jakarta Sans | 따뜻한 휴머니스트 글꼴, 오래 봐도 편함 |
| 한글 (전 영역) | Noto Sans KR | 위 두 글꼴에 한글 글리프가 없어서 대체 글꼴로 쓴다 |
| 편지지 가이드 | Nanum Pen Script | 손글씨 무늬, 편지지에만 쓴다(`PRODUCT_SPEC.md` 편지지 가이드) |

- **화면 글자는 대부분 한글이다.** 글꼴 스택은 `Rubik, "Noto Sans KR", sans-serif`와 `"Plus Jakarta Sans", "Noto Sans KR", sans-serif`로 둔다. 실제로 Rubik·Plus Jakarta Sans가 보이는 곳은 숫자, 영문 서비스 이름, 기호다.
- **타이머 숫자**(`timer-lg`)는 Rubik에 `font-variant-numeric: tabular-nums`를 적용해 숫자가 바뀌어도 폭이 흔들리지 않게 한다. 모바일에서는 두 타이머 모두 `headline-md`를 쓰고, 데스크톱에서는 `나의 순공 시간`을 사이클보다 한 단계 작게 둔다(D-064).
- 서비스 이름 "Cozy Mountain Library"는 S1에서만 `headline-lg`(모바일 `headline-lg-mobile`)로 표시한다.
- 3D 위 상단 띠의 라벨(타이머 이름, 단계 칩)은 `label-sm`, 말풍선 대사는 `body-lg`, 플래너 항목과 확인 창 본문은 `body-md`를 쓴다.
- 머리말의 글자 토큰 9개는 `tailwind.config.ts`의 `fontSize`에 크기·줄 높이·굵기와 함께 등록되어 있다(`text-timer-lg`, `text-label-sm` 등, V2-P9-T04). 글꼴 종류는 `font-display`(Rubik)·`font-sans`(Plus Jakarta Sans)·`font-pen`(Nanum Pen Script)으로 따로 지정한다. 컴포넌트에는 임의 글자 크기(`text-[..px]`)를 쓰지 않는다. 예외는 편지지 줄 간격 `leading-[2.4rem]`으로, 편지지 줄무늬 간격과 글줄을 맞추기 위한 값이다.

## 4. 레이아웃과 간격

화면 구조는 `SCREEN_DESIGN.md` 3장을 따른다. 여기서는 간격과 크기만 정한다.

```
PC·태블릿 (768px 이상)
┌──────────────────────────────────────────────────┐
│ [순공 시간]        [도서관 사이클]       [메모지] │
│ [☰ 메뉴]                                [✉]     │
│                                                  │
│                  3D 도서관 (비워 둠)              │
│                                                  │
│               [NPC 말풍선 / 가이드 안내]          │
└──────────────────────────────────────────────────┘

모바일 (768px 미만)
┌──────────────────────────┐
│     [도서관 사이클] [메모]│
│                     [✉]  │
│ [순공 시간]              │
│ [☰]                      │
│      3D 도서관           │
│    [NPC 말풍선]          │
└──────────────────────────┘
```

- **바깥 여백**: PC·태블릿은 `space-md`(1.25rem) 안팎, 모바일은 `margin-mobile`(0.75rem). Stitch 시안의 `margin`(2rem)은 S1 입장 카드와 모달 안쪽 여백에만 쓴다. 상단 띠에 쓰면 3D 장면을 너무 많이 가린다.
- **상단 띠 요소 사이**: `space-sm`(0.75rem), PC는 `space-md`.
- **누를 수 있는 요소**는 최소 `touch-target`(44×44px)을 확보한다. 아이콘 버튼이 작게 보여야 하면 보이는 모양은 작게 두고 누르는 영역만 넓힌다.
- **겹침 금지**: 어떤 화면 크기에서도 말풍선, 메모지, 타이머, 주요 버튼이 겹치거나 잘리지 않는다(`SCREEN_DESIGN.md` 3장). 유리 패널의 그림자와 흐림 효과도 이웃 요소를 덮지 않게 한다.

## 5. 깊이와 표면

깊이는 여러 겹의 부드러운 유리 효과와 따뜻한 그림자로 만든다. 날카로운 테두리 대신 흐림과 그림자로 층을 나눈다.

| 층 | 표면 | 그림자 | 예 |
| --- | --- | --- | --- |
| 0. 장면 | 3D 캔버스 또는 노을 산장 정지 이미지 | — | 도서관 |
| 1. 상단 띠 | `surface-glass` + `backdrop-filter: blur(16px)` + 흰색 반투명 테두리(1px, 불투명도 0.6) | 따뜻한 그림자: `0 8px 24px rgba(125, 86, 45, 0.18)` | 타이머, 접기 메뉴, 편지 아이콘 |
| 2. 종이 | `surface-container-low` + 종이 점무늬 | `0 12px 32px rgba(125, 86, 45, 0.22)` | 플래너 메모지, NPC 말풍선, 편지지 |
| 3. 대화 상자 | `surface` | `0 20px 48px rgba(31, 27, 23, 0.28)` | 확인 창, 사이클 설정 모달, 편지 확인 팝업 |
| 막 | `inverse-surface` 불투명도 0.5 | — | 대화 상자 뒤 |

- 그림자는 검정 대신 `primary`(나무색) 계열로 물들인다. 마지막 층만 대비를 위해 `on-surface` 계열을 쓴다.
- `backdrop-filter`를 지원하지 않거나 성능이 낮은 기기에서는 흐림 없이 `surface-container-low` 불투명 바탕으로 대체한다. 3D 렌더링 성능이 우선이다.
- **현재 구현(`.layer-glass`)은 모든 기기에서 흐림 없이 불투명 `surface-container-low` 바탕을 쓴다.** 테두리와 그림자는 위 표대로다. V2-P6-T04에서 SwiftShader 측정 결과 흐림을 켜면 FPS가 기준의 34~45%로 떨어져 이렇게 정했다.
  - 이 수치는 탭이 쌓이던 이전 측정 스크립트로 잰 값이라, GPU 환경에서는 다시 확인하지 않았다(V2-P6-T04 정정).
  - 다시 흐림을 쓰려면 `scripts/measure-fps-cdp.mjs --compare` 교대 측정으로 먼저 확인하고, GPU 판별 분기를 두어 낮은 성능 기기에서는 불투명 바탕을 유지한다.
  - `surface-glass` 토큰은 그때를 위한 예비 토큰이다.
  - 불투명 바탕이라 3D 장면이 밝든 어둡든 유리 위 글자 대비(숫자 15.5:1, 라벨 8.4:1)가 바뀌지 않는다.
- **모달 성격의 새 화면(예: 통계)은 대화 상자 층을 쓴다.** 종이 층은 NPC 목소리와 손으로 쓴 메모(플래너·말풍선·편지지)에만 쓴다(D-056).
- 플래너·말풍선·편지지는 유리가 아닌 **종이**로 둔다. 손으로 쓴 메모와 NPC가 남긴 쪽지라는 의미를 살리고, 시스템 UI(유리)와 NPC 목소리(종이)를 눈으로 구분하게 한다.

## 6. 모양

알약 모양과 깊고 친근한 곡선을 쓴다. 딱딱한 모서리는 피한다.

| 요소 | 둥글기 |
| --- | --- |
| 버튼, 단계 칩, 시점 토글, 소리 스위치 | `full` |
| 타이머 패널, 접기 메뉴 패널, 입장 카드, 모달 | `lg`(2rem), 모바일 타이머는 `md`(1.5rem) |
| 캐릭터 선택 카드, 말풍선 | `md`(1.5rem) |
| 플래너 메모지, 편지지 | `DEFAULT`(1rem) — 종이 느낌을 위해 다른 패널보다 덜 둥글게 |
| 입력란, 체크박스 | `sm`(0.5rem) |
| 편지 아이콘, 접기 메뉴(☰) 버튼 | `full`(원형) |

## 7. 컴포넌트

현재 구현 파일을 함께 적는다. 경로는 `src/components/ui/` 기준이다.

### 7.1 버튼 (`ActionButton.tsx`)
- 알약 모양. 주요 버튼은 `primary` 바탕에 `on-primary` 글자이고, `primary`에서 `surface-tint`로 가는 아주 옅은 그라데이션을 허용한다.
- 보조 버튼은 `secondary-container` 바탕, 위험 확정 버튼은 `error` 바탕을 쓴다.
- 마우스를 올리면 그림자가 살짝 커지면서 1px 떠오르고, 누르면 `scale(0.98)`로 눌린다. 비활성은 불투명도 0.4이고 반응하지 않는다.
- 마우스를 올리면 바탕이 한 단계 어두워진다. 주요 버튼은 `on-primary-fixed-variant`(`#623f18`)다. `surface-tint`는 `primary`와 같은 값이라 hover 색으로 쓰지 않는다(D-055).
- 타이머 안의 작은 버튼(`시작`·`정지`·`계속`·`초기화`)도 같은 규칙을 따르되, 보이는 높이는 32px로 두고 누르는 영역은 44px을 확보한다.

### 7.2 두 타이머 (`CycleTimer.tsx`, `StudyTimer.tsx`)
- 유리 패널이고 위쪽에 4px 포인트 색 테두리를 둔다(2.2절).
- `도서관 사이클`: 가운데 정렬 [타이머 이름 · 단계 칩] → `timer-lg` 숫자(`MM:SS`) → 버튼 줄.
- `나의 순공 시간`: 왼쪽 정렬 [타이머 이름] → `headline-md` 숫자(`HH:MM:SS`) → 버튼 줄.
- 숫자는 `on-surface`로 쓴다. 단계는 색만으로 구분하지 않고 칩 글자(`집중`/`휴식`)로도 보여준다.

### 7.3 플래너 메모지 (`PlannerMemo.tsx`)
- 종이 표면이다. 머리에는 날짜(`M월 D일 (요일)`)만 쓰고, 머리 아래는 `outline-variant` 점선으로 나눈다.
- 입력란: 모서리가 둥글고 `surface-container` 바탕을 쓴다. 테두리 대신 옅은 안쪽 그림자를 두고, 포커스를 받으면 `primary-container` 빛 테두리가 생긴다. 오른쪽 아래에 `12/40` 글자 수를 `label-sm`으로 표시한다.
- 목록: 항목 사이를 넉넉히 띄우고 옅은 점선으로 나눈다. 한 줄은 최소 44px(누름 영역)이고, 6줄(목록 최대 높이 17.5rem)을 넘으면 메모지 안에서 스크롤한다.
- 목록 오른쪽에는 여백을 둔다. 삭제 버튼은 24px로 작게 보이지만 누름 영역이 44px라서, 여백이 없으면 그 영역이 목록 밖으로 넘쳐 쓸데없는 스크롤바가 생긴다(V2-P9-T04).
- 체크박스: 둥근 사각형. 체크하면 `sage-mint`로 채우고 `on-surface` 체크 표시를 넣는다. 완료한 항목은 `on-surface-variant` 글자에 취소선을 긋는다. 실제 체크박스는 화면에서 숨기고, 줄 전체(44px)를 눌러 체크한다.
- 완료 항목 이동(D-048): 체크·해제할 때 항목이 새 자리로 220ms `ease-out`으로 미끄러진다(8장 전환 시간 범위). 움직임 줄이기 설정이면 애니메이션 없이 바로 옮긴다.
- 모바일에서는 접힌 머리(날짜 + 펼침 화살표)로 시작한다.

### 7.4 접기 메뉴 (`FoldMenu.tsx`, `SoundPanel.tsx`, `ViewToggle.tsx`)
- ☰ 버튼은 원형 유리 버튼이다. 펼치면 같은 유리 패널이 왼쪽 가장자리를 따라 아래로 열린다.
- 패널이 남은 화면 높이를 넘으면 패널 안에서 스크롤한다(최소 160px). 키가 작은 휴대폰이나 모바일에서 메모지를 펼쳤을 때 패널이 화면 아래로 잘리지 않게 하기 위해서다(V2-P9-T04).
- 소리 패널: 한 줄에 [이름 · 켜기/끄기 스위치 · 음량 슬라이더]. 스위치가 켜지면 `sage-mint`, 슬라이더 채움은 `primary-container`, 손잡이는 `primary`다. 종소리 줄은 스위치 없이 슬라이더만 둔다.
- 슬라이더는 보이는 막대를 0.375rem로 얇게 두고, 누름 영역(입력 높이)은 44px이다. 스위치(보이는 크기 24×40)와 `사이클 설정`·`캐릭터 변경` 버튼도 누름 영역을 44px 이상으로 넓힌다.
- 시점 토글: `1인칭 | 3인칭` 알약 모양 두 칸이다. 선택된 칸은 `primary-container` 바탕에 `on-primary-container` 글자를 쓴다.

### 7.5 NPC 말풍선 (`NpcBubble.tsx`)
- 종이 표면에 `md` 둥글기, 위쪽 가운데에 꼬리를 단다. 위에 NPC 이름을 `label-sm` `on-surface-variant`로 쓰고, 대사는 `body-lg`로 2~3줄까지 쓴다.
- 선택지(`응, 알려줘`·`괜찮아`)는 주요/보조 알약 버튼이다.
- 가이드 진행 중에는 아래에 "남은 0:42"와 얇은 진행 막대(채움 `primary-container`, 바탕 `surface-container-highest`)를 둔다.

### 7.6 편지 아이콘과 편지지 가이드 (`LetterIcon.tsx`, `LetterConfirmPopup.tsx`, `LetterGuide.tsx`)
- 편지 아이콘: 원형 종이 버튼(44px)에 `apricot` 링을 두른다. 글자는 없고 접근성 이름만 단다.
- 편지지: PC는 화면 오른쪽(폭 최대 26rem·34vw), 모바일은 아래쪽(92% 폭, 높이 최대 44dvh)에 두어 스트레칭하는 두 캐릭터를 가리지 않는다(D-071). 종이 표면에 가로 줄무늬를 넣는다. 글씨는 `letter`(Nanum Pen Script)를 쓴다. 지금 할 동작 줄은 `butter-yellow` 형광펜처럼 칠하고, 서명은 오른쪽에 정렬한다.
- 아래 띠에는 남은 시간, 진행 막대, `그만하기` 보조 버튼을 둔다.

### 7.7 확인 창과 모달 (`ModalShell.tsx`, `ConfirmDialog.tsx`, `CycleSettingsModal.tsx`)
- 대화 상자 층(5장)이고 `lg` 둥글기, 최대 폭은 24rem이다. 문구는 가운데 정렬 `body-md` 굵게 쓴다.
- 할 일 내용을 인용할 때는 `surface-container` 바탕의 둥근 칸에 넣는다.
- 버튼 두 개를 같은 폭으로 나란히 두고, 확정이 왼쪽, `취소`가 오른쪽이다.
- 사이클 설정: 값마다 [`−` · 값 · `+`] 줄을 둔다. `−`/`+`는 원형 보조 버튼이고, 범위 끝에서 비활성화한다.

### 7.8 입장 화면 (`EntryScreen.tsx`, `CharacterFace.tsx`)
- 3D 미리보기(또는 정지 이미지) 위에 `inverse-surface` 0.4 막을 깔고, 가운데에 유리 입장 카드를 둔다.
- 캐릭터 카드: 3열 격자에 `md` 둥글기를 쓴다. 선택하면 `primary-container` 2px 테두리와 오른쪽 위 체크 배지가 붙는다. 얼굴 그림 색은 디자인 토큰과 별도로 3D 털색을 따른다(D-031).
- 키보드: 좌우 화살표는 한 칸, 위아래 화살표는 같은 열의 이전·다음 줄로 움직이고, 끝에서는 반대쪽으로 돌아간다(D-055).
- 3D 준비 중 진행 막대는 7.5절 진행 막대와 같은 색을 쓰고, 좌우로 흐르는 애니메이션을 넣는다.
- 3D 미지원 정지 이미지(`LibraryScenePlaceholder.tsx`)는 SVG 색을 디자인 토큰 CSS 변수로 칠한다. hex 값을 직접 쓰지 않는다. 위아래를 어둡게 덮어 3D 장면(7.9절)과 같은 어두운 실내 분위기로 둔다.

### 7.9 3D 장면과의 연결
- 3D 조명과 재질은 이 팔레트에 맞춘다. 전등(천장 펜던트·책상 스탠드)은 `apricot`·`butter-yellow`, 목재는 `warm-wood`·`primary`, 창밖 노을은 `apricot`에서 `tertiary-container`로 이어지는 그라데이션이다. 색 상수는 `src/lib/three/palette.ts`의 `THREE_PALETTE`에 있다(V2-P6-T07).
- **밝기는 "어두운 방에 호롱불을 켜 둔" 정도**로 둔다. 오래 띄워 둬도 눈이 편하되 침침하지 않아야 한다(D-053). 값은 같은 파일의 `THREE_LIGHTING`에서 정한다.
  - 노출은 시점별로 다르다: 1인칭 0.43, 3인칭 0.70(D-060에서 한 단계 더 낮춤). 1인칭은 책상 스탠드와 종이가 가까워 더 밝게 보이므로 더 낮춘다.
  - 빛이 고이는 곳(천장 펜던트 아래, 내 책상 스탠드)만 따뜻하게 밝고, 바닥과 구석은 어둡게 가라앉는다.
  - 1인칭 정면의 책상 칸막이는 눈부시지 않게 `secondary-fixed-dim`(`#d2c6a7`)을 쓴다.
  - 기준 측정(1440×900, 상단 UI 띠 제외 평균 휘도 0~255): 1인칭 약 120, 3인칭 약 60(D-060). 밝기를 바꾸면 같은 방법으로 다시 재서 기록한다.

## 8. 움직임과 접근성

- 전환은 짧고 부드럽게 한다(150~250ms, `ease-out`). 튀거나 흔들리는 효과는 쓰지 않는다.
- `prefers-reduced-motion`에서는 전환을 끄고, 진행 막대 애니메이션은 느리게 바꾼다(현재 `globals.css` 규칙 유지).
- 키보드 포커스는 3px `primary` 외곽선에 2px 간격을 둔다. 유리 위에서도 보이도록 바깥에 `surface` 1px 링을 함께 둔다.
- 상태는 색만으로 전달하지 않는다(단계 칩 글자, 체크 표시, 스위치 위치).

## 9. 적용 결과와 예외

Phase 6(V2-P6-T02~T08, 2026-11-27)에서 이 문서를 코드에 반영했고, 공개 전 정비(Phase 9, 2026-11-28)에서 부족한 점을 고쳤다. 토큰 값(색 52개, 둥글기 6개, 간격 9개, 글자 9개)은 머리말과 `tailwind.config.ts`·`src/app/globals.css`가 같다. 이전 팔레트(버터 `#F4D68A`, 살구 `#EDB58A`, 민트 `#B9D3BA`, `panel-dark` 등)와 이전 글꼴(Noto Serif KR, DM Sans)은 코드에서 지웠다.

이 문서와 일부러 다르게 둔 점은 다음과 같다.

| 항목 | 이 문서의 원칙 | 현재 구현 | 근거 |
| --- | --- | --- | --- |
| 상단 띠 유리 | `surface-glass` + 흐림 16px | 흐림 없이 불투명 `surface-container-low`. `surface-glass`는 예비 토큰 | 5장, V2-P6-T04(+정정) |
| 보조 버튼 글자 | `on-secondary-container` | `on-secondary-fixed-variant`(대비 7.27:1) | 2.1절, V2-P6-T03 |
| 3D 책상 칸막이 | `surface-container` | `secondary-fixed-dim`(1인칭 눈부심 방지) | 7.9절, D-053 |
| 편지지 줄 간격 | `letter` 줄 높이 38px | `leading-[2.4rem]`(줄무늬 간격과 맞춤) | 3장 |
| 정지 이미지 색 | 팔레트 | SVG가 CSS 변수(`var(--color-*)`)로 토큰을 직접 쓴다. 3D 장면처럼 어두운 실내로 맞춘다 | 7.8절, V2-P9-T04 |

**Stitch 원본에서 고친 점**
- `warm-wood`: 원본 값 `#9B5DE5`는 보라색이라 이름("따뜻한 나무")과 설명("나무색이 구조의 바탕")과 맞지 않았다. 입력 실수로 보고 나무 갈색 `#8B5E34`로 고쳤다.
- 독서 서비스용 요소(장르 태그 칩, 책 미리보기 카드, 책장 캐러셀, 라디오 버튼)는 우리 화면에 없어서 지웠다. 대신 단계 칩, 타이머, 플래너, 말풍선, 편지지, 시점 토글 규칙을 넣었다.
- 한글 대체 글꼴, 타이머 숫자 글꼴(`timer-lg`), 편지지 글꼴(`letter`), 모바일 여백(`margin-mobile`), 최소 터치 영역(`touch-target`) 토큰을 추가했다.
- 포인트 색을 글자색으로 쓰지 못하게 대비 규칙(2.2·2.3절)을 추가했다.
