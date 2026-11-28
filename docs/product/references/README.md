# 제품 참고 자료

원본 기획 자료, 시각 시안, 독립 실행 시제품을 둔다. 모두 참고 증거일 뿐이며, 현재 제품 기준은 `../PRODUCT_SPEC.md`다.

## 출처
모든 자료는 저장소 소유자가 직접 만들었거나 AI 도구를 써서 만든 것이다. 제3자의 이미지·디자인은 들어 있지 않다(2026-11-28 소유자 확인). 이용 조건은 저장소 루트 `LICENSE`(권리 유보)를 따른다.

| 자료 | 내용 | 출처 |
| --- | --- | --- |
| `original-plan.zip` | 최초 기획 문서(Markdown)와 기획 이미지 1장 | 소유자 작성 |
| `prototype.html` | 초기 독립 실행 시제품(단일 HTML) | 소유자가 AI 도구와 함께 제작 |
| `ui-refactor/cozy_mountain_library_png_pack/` | 화면 개편 방향 시안 PNG 9장(`00_overview`~`08_character_redesign`) | 소유자가 AI 도구로 제작 |
| `v0-screen-design.zip` | v0 화면 설계 시안 결과 | 소유자가 v0(AI 도구)로 생성 |

## 메모
- `prototype.html`은 시제품 당시 Tailwind·Three.js·Google Fonts를 외부 CDN에서 불러온다. 참고용 파일이고 앱 빌드에는 포함되지 않는다.
- `ui-refactor/`에는 같은 PNG를 담은 zip도 있었으나, 내용이 풀어 둔 PNG와 같아(해시 일치) 2026-11-28 지웠다(V2-P9-T07). 필요하면 Git 이력에서 복구한다.
- `v0-screen-design.zip`: v0 화면 설계 시안 결과(2026-11-25, `../SCREEN_DESIGN_PROMPT.md`로 생성). 저장소 `tsconfig.json`이 모든 `.ts`/`.tsx`를 검사하므로 압축을 풀지 않은 채로 보관한다. 반영은 `V2-P2-T09`에서 했다(D-029).
