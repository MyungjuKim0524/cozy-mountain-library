# Task 백로그

V2 작업 순서 인덱스다. 상세 범위는 링크된 각 Task 명세에 둔다. 목록과 순서는 2026-11-23 사용자가 승인했다(V2-P0-T02).

| 순서 | Task | 상태 | 의존성 |
| --- | --- | --- | --- |
| 1 | [V2-P0-T01](../archive/phases/v2-p0-foundation/V2-P0-T01.md) — 저장소 기준선·문서 체계 이전 | 완료 | 없음 |
| 2 | [V2-P0-T02](../archive/phases/v2-p0-foundation/V2-P0-T02.md) — 현재 구현 vs 제품 기획서 감사 | 완료 | V2-P0-T01 |
| 3 | [V2-P0-T03](../archive/phases/v2-p0-foundation/V2-P0-T03.md) — 확정 세부 사항 PRODUCT_SPEC 부록 편입 | 완료 | V2-P0-T02 |
| 4 | [V2-P1-T01](../archive/phases/v2-p1-cleanup/V2-P1-T01.md) — 테스트 기반 구성(Vitest) | 완료 | Phase 0 |
| 5 | [V2-P1-T02](../archive/phases/v2-p1-cleanup/V2-P1-T02.md) — 죽은 코드 제거 | 완료 | Phase 0 |
| 6 | [V2-P1-T03](../archive/phases/v2-p1-cleanup/V2-P1-T03.md) — localStorage 저장 계층 신설 | 완료 | V2-P1-T01 |
| 7 | [V2-P1-T04](../archive/phases/v2-p1-cleanup/V2-P1-T04.md) — 범위 밖 UI·사서·과목 제거 | 완료 | V2-P1-T03 |
| 8 | [V2-P1-T05](../archive/phases/v2-p1-cleanup/V2-P1-T05.md) — 서버·Supabase 코드 삭제와 DB 자산 보관 | 완료 | V2-P1-T04 |
| 9 | [V2-P2-T09](../archive/phases/v2-p2-study-tools/V2-P2-T09.md) — v0 화면 설계 시안 반영(표시 컴포넌트) | 완료 | V2-P1-T05, 사용자의 v0 시안 확정(D-035 충족) |
| 10 | [V2-P2-T01](../archive/phases/v2-p2-study-tools/V2-P2-T01.md) — 도서관 사이클 엔진 | 완료 | V2-P1-T05, V2-P0-T03 |
| 11 | [V2-P2-T02](../archive/phases/v2-p2-study-tools/V2-P2-T02.md) — 나의 순공 시간 | 완료 | V2-P1-T05, V2-P0-T03 |
| 12 | [V2-P2-T03](../archive/phases/v2-p2-study-tools/V2-P2-T03.md) — 집중·휴식 종료 종소리 | 완료 | V2-P2-T01 |
| 13 | [V2-P2-T04](../archive/phases/v2-p2-study-tools/V2-P2-T04.md) — 오늘의 플래너 | 완료 | V2-P1-T05, V2-P2-T09 |
| 14 | [V2-P2-T05](../archive/phases/v2-p2-study-tools/V2-P2-T05.md) — ASMR 믹서 정리 | 완료 | V2-P1-T05 |
| 15 | [V2-P2-T08](../archive/phases/v2-p2-study-tools/V2-P2-T08.md) — 입장 화면과 시점 2종 정리 | 완료 | V2-P1-T05, V2-P2-T01, V2-P2-T09 |
| 16 | [V2-P2-T06](../archive/phases/v2-p2-study-tools/V2-P2-T06.md) — 반응형 학습 화면 배치 | 완료 | V2-P2-T01, V2-P2-T02, V2-P2-T04, V2-P2-T08, V2-P2-T09 |
| 17 | [V2-P2-T07](../archive/phases/v2-p2-study-tools/V2-P2-T07.md) — 해 질 녘 산장 분위기 전환 | 완료 | V2-P1-T04 |
| 18 | [V2-P3-T01](../archive/phases/v2-p3-npc/V2-P3-T01.md) — NPC 이동·행동 스케줄러 | 완료 | V2-P2-T01, V2-P0-T03 |
| 19 | [V2-P3-T02](../archive/phases/v2-p3-npc/V2-P3-T02.md) — 말풍선 UI와 1분 스트레칭 가이드(말풍선·편지지) | 완료 | V2-P3-T01, V2-P2-T06 |
| 20 | [V2-P3-T03](../archive/phases/v2-p3-npc/V2-P3-T03.md) — 랜덤 응원 방문 | 완료 | V2-P3-T02 |
| 21 | [V2-P4-T01](../archive/phases/v2-p4-hardening/V2-P4-T01.md) — 미결 예외 정책 확정 | 완료 | Phase 2·3 |
| 22 | [V2-P4-T02](../archive/phases/v2-p4-hardening/V2-P4-T02.md) — 접근성·반응형 수용 기준 검증 | 완료 | V2-P4-T01 |
| 23 | [V2-P4-T03](../archive/phases/v2-p4-hardening/V2-P4-T03.md) — 휴식 상호작용 예외 규칙 | 완료 | V2-P4-T01 |
| 24 | [V2-P4-T04](../archive/phases/v2-p4-hardening/V2-P4-T04.md) — 다중 탭 단일 활성 실행 | 완료 | V2-P4-T01, V2-P4-T03 |
| 25 | [V2-P4-T05](../archive/phases/v2-p4-hardening/V2-P4-T05.md) — 접이식 메뉴 캐릭터 변경 | 완료 | V2-P4-T01 |
| 26 | [V2-P4-T06](../archive/phases/v2-p4-hardening/V2-P4-T06.md) — 시점 저장과 회전 제한 | 완료 | V2-P4-T01 |

각 Task는 사용자의 명시적 승인으로 하나씩 활성화한다.

2026-11-24: 화면 설계 확정(D-020~D-024)에 따라 `V2-P2-T08`을 추가하고 `V2-P2-T06` 앞에 두었다.

2026-11-25: v0를 화면 설계 도구로만 쓰기로 하면서(D-029) `V2-P2-T09`를 추가했다. `V2-P1-T05` 바로 뒤에 두고, 화면 Task(`T04`·`T06`·`T08`)의 의존성에 넣었다.
