# 제품 문서

- `PRODUCT_SPEC.md`: 유일한 현재 제품 기획서.
- `SCREEN_DESIGN.md`: 화면 설계. 기획서의 하위 문서이며 충돌 시 기획서가 우선한다.
- `PRD.md`: 기획서와 화면 설계를 합친 개발 인계 문서. 충돌 시 기획서가 우선한다.
- `SCREEN_DESIGN_PROMPT.md`: 화면 설계를 바탕으로 v0에서 화면 설계 시안(표시 컴포넌트)을 만들게 하는 작업지시 프롬프트. v0는 Figma처럼 화면 설계에만 쓰고, 저장소 반영은 `V2-P2-T09`에서 한다(D-029). 화면 설계·기획서와 다르면 그쪽이 우선한다.
- `archive/`: 대체된 이전 기획 초안. 현재 기준으로 수정하지 않는다.
  - `initial-plan.md`, `initial-plan-image.png`: 초기 기획서 원본(`references/original-plan.zip`에서 추출).
  - `detailed-draft.md`: 고도화 과정의 상세 기획안.
  - `ui-renewal.md`: 이전 UI 리뉴얼 문서.
- `references/`: 원본 자료와 시제품. `PRODUCT_SPEC.md`에 반영되지 않은 내용은 구현 요구사항이 아니다.
  - `v0-screen-design.zip`: v0 화면 설계 시안 결과(압축 상태로 보관, 반영은 `V2-P2-T09`).
  - `original-plan.zip`: 초기 기획서 원본 압축 파일.
  - `prototype.html`: 초기 HTML 시제품(참고용, 실행 코드 아님).
  - `ui-refactor/`: UI 시안 PNG 묶음.
