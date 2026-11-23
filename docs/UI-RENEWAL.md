# Cozy Mountain Library UI renewal

## UX flow

`입실 → 소형 출석 카드 → 자동 착석 → 집중 → 선택형 휴식 → 집중 복귀 → 퇴실 카드`

- 재방문자는 탐색 화면의 `집중 시작하기` 한 번으로 기존 세션 API를 호출한다.
- 캐릭터 바는 공부 친구 변경만 담당한다. 카메라 프리셋은 별도 컨트롤로 분리했다.
- Focus에서는 플래너·공방·캐릭터 바를 접고 타이머, 환경음, 카메라만 남긴다.
- Break에서는 스트레칭·응원 벽·공방을 선택적으로 열고 `집중으로 복귀`를 주 동작으로 둔다.

## Tokens and components

- Color: Cream `#F7F0E4`, Beige `#E9DAC4`, Butter `#F4D68A`, Mocha `#66503F`, Forest `#29473D`, Cocoa `#29231F`, Sage `#B9D3BA`, Rose `#E8C4C2`, Apricot `#EDB58A`.
- Type: 제목은 MaruBuri 우선, 본문은 Pretendard 우선, 타이머는 DM Sans 우선이며 모두 로컬/시스템 대체 글꼴을 둔다. 외부 폰트가 차단되어도 기능과 레이아웃은 유지된다.
- Radius: control 16px, HUD/card 20–26px. Shadow는 한 단계만 사용한다.
- `PlannerDrawer`: 오늘 할 일/집중 기록/과목 통계를 탭으로 구분한 우측 드로어.
- `Adaptive HUD`: Explore/Focus/Break 상태 머신. 데이터 스키마와 서버 API는 변경하지 않는다.

## Character direction

`UI-refactor/cozy_mountain_library_png_pack/08_character_redesign.png`를 방향 참고 자료로 사용하며 런타임 에셋으로 직접 사용하지 않는다. 여섯 캐릭터의 종·기존 색·이름은 유지하고, 작은 썸네일 식별성을 위해 귀, 꼬리, 얼굴 외곽 실루엣을 우선한다. 눈 크기와 재질 거칠기는 공통 규격으로 맞추고 액세서리는 늑대의 비니처럼 정체성에 필요한 하나만 허용한다. 2D 표정 시트는 기본/집중/기쁨/졸림 네 표정, 3D는 기본·집중·휴식 포즈부터 제작한다. 실제 3D 모델 교체와 전후면 턴어라운드는 별도 아트 제작 과제다.

## Remaining work

- 캐릭터 2D 턴어라운드와 최종 3D 모델 교체는 미구현이다. 현재 3D 빌더의 여섯 캐릭터 ID와 애니메이션 리그는 유지했다.
- 공유 카드는 1080×1920/1080×1080 PNG 출력과 닉네임·집중 기록 공개 선택을 지원한다.
- 실제 기기 GPU 메모리 프로파일링과 인증 서버 E2E는 배포 환경에서 다시 확인해야 한다.

## Reference-to-implementation map

- `04_planner.png` → `PlannerDrawer`: 요약 지표, 할 일, 과목 비율, 14일 기록.
- `05_workshop.png` → `DeskShopDrawer`: 배치 미리보기, 슬롯, 소유/장착/가격/친밀도 상태.
- `06_kind_words.png` → `KindWordsDrawer`: 밝은 단일 스크롤 보드, 종이 색상, 신고.
- `07_checkout_card.png` → `CheckoutCardModal`: 캐릭터·날짜·집중 시간·완료 목표·스탬프·문구.
- `08_character_redesign.png` → 캐릭터 식별성과 2D/3D 제작 기준.
