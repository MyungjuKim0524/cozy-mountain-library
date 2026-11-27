# V2 Phase 6 — 디자인 시스템 적용

## 목표 결과
`docs/DESIGN.md`(Cozy Cabin Library)의 색·글꼴·모양·깊이 규칙이 입장 화면부터 학습 화면, 3D 조명까지 모두 적용된다. 화면 흐름·동작·문구·배치는 바꾸지 않는다.

## 근거
- 계획: `docs/DESIGN_IMPROVEMENT_PLAN.md`
- 디자인 기준: `docs/DESIGN.md`
- 등록일: 2026-11-27. 사용자 결정은 다음과 같다.
  1. `warm-wood`는 `#8B5E34`(갈색)로 확정한다.
  2. 상단 띠는 계획의 추천안대로 밝은 유리(`surface-glass` + 흐림)로 바꾼다. 가장 밝은 3D 시점에서 대비가 부족하거나 FPS가 떨어지면 불투명도를 올리거나 흐림을 빼서 대응한다.
  3. Phase는 등록하되 각 Task는 사용자가 지시할 때 하나씩 활성화한다.
  4. 3D 조명·재질 색 정렬(`V2-P6-T07`)을 이번 Phase에 포함한다.

## Task
- `V2-P6-T01`: 디자인 시스템 결정 기록(D-040)과 문서 동기화.
- `V2-P6-T02`: 토큰·글꼴 기반 구축.
- `V2-P6-T03`: 기본 컴포넌트(버튼·모달·포커스) 전환.
- `V2-P6-T04`: 상단 띠 유리 전환(타이머·접기 메뉴·소리·시점·편지 아이콘).
- `V2-P6-T05`: 종이 레이어 전환(플래너·말풍선·편지·확인 창·설정 모달).
- `V2-P6-T06`: 입장 화면 전환.
- `V2-P6-T07`: 3D 조명·재질과 정지 화면 색 정렬.
- `V2-P6-T08`: 레거시 정리와 전체 검증.

## 실행 승인 (2026-11-27 사용자 결정)
- `V2-P6-T01`(문서)은 Claude Code가 처리했다. `V2-P6-T02`~`T08`(개발)은 Antigravity CLI가 진행한다.
- **연속 진행 사전 승인**: `T02`→`T03`→`T04`→`T05`→`T06`→`T07`→`T08` 순서로, 앞 Task가 완료 조건을 모두 통과하면 다음 Task를 활성화해도 된다. AGENTS.md의 "다음 Task를 자동으로 활성화하지 않는다"에 대한 이 Phase 한정 예외다.
- **시각 확인 지점**: `T04`, `T06`, `T07`을 완료하면 멈추고 스크린샷 경로를 보고한 뒤 사용자 확인을 받고 이어간다.
- **커밋하지 않는다.** 커밋·push·PR·브랜치 생성은 하지 않고 변경을 작업 트리에 남긴다. 커밋은 사용자가 직접 한다.
- **FPS 기준**: 성능 측정이 있는 Task(`T04`, `T07`, `T08`)는 착수 전에 같은 조건(1440×900, 같은 시점, `scripts/measure-fps-cdp.mjs`)으로 기준값을 3회 재서 평균을 기록한다. 변경 후 평균이 기준의 90% 이상이면 통과다.
- Antigravity 작업 지시문: `ANTIGRAVITY_PROMPT.md`(이 폴더).
- 완료 조건이 실패하면 거기서 멈추고 원인과 다음 조치를 작업 기록에 남긴 뒤 보고한다.

## 완료 요약 (2026-11-27)
- `V2-P6-T01`~`V2-P6-T08` 모두 완료하고 `docs/archive/phases/v2-p6-design-system/`로 보관했다.
- `DESIGN.md`(Cozy Cabin Library) 토큰·글꼴(Rubik, Plus Jakarta Sans, Noto Sans KR, Nanum Pen Script)·층 클래스(`.layer-glass`, `.layer-paper`, `.layer-dialog`, `.layer-scrim`)를 입고·학습·모달·3D(`src/lib/three/palette.ts`)·정지 화면 전체에 적용했다.
- SwiftShader WebGL 환경에서 `backdrop-filter: blur` 적용 시 FPS가 기준의 34~45%로 하락하여, `DESIGN.md` 5장의 성능 우선 규칙에 따라 `.layer-glass`를 `surface-container-low`(`#fcf2eb`) 불투명 대체로 조정해 95.9%(`0.983 / 1.025 FPS`)를 달성했다.
- 레거시 `PlannerDrawer.tsx`, 전용 전역 클래스, `.font-timer`, 이전 색 토큰 9종을 제거했고 `src/` 검색 0건, 단위 테스트 14개 파일 93개·타입체크·빌드·5개 해상도 UI 감사를 모두 통과했다.
