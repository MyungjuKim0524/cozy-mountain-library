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
| 27 | [V2-P5-T01](../archive/phases/v2-p5-entry-flow/V2-P5-T01.md) — 입장 흐름 정책 확정(D-038) | 완료 | Phase 4 |
| 28 | [V2-P5-T02](../archive/phases/v2-p5-entry-flow/V2-P5-T02.md) — 3인칭 입장 연출 | 완료 | V2-P5-T01 |
| 29 | [V2-P5-T03](../archive/phases/v2-p5-entry-flow/V2-P5-T03.md) — 사이클 시작 확인과 타이머·시점·환경음 연동 | 완료 | V2-P5-T02 |
| 30 | [V2-P6-T01](../archive/phases/v2-p6-design-system/V2-P6-T01.md) — 디자인 시스템 결정 기록과 문서 동기화 | 완료 | 없음 |
| 31 | [V2-P6-T02](../archive/phases/v2-p6-design-system/V2-P6-T02.md) — 토큰·글꼴 기반 구축 | 완료 | V2-P6-T01 |
| 32 | [V2-P6-T03](../archive/phases/v2-p6-design-system/V2-P6-T03.md) — 기본 컴포넌트(버튼·모달·포커스) 전환 | 완료 | V2-P6-T02 |
| 33 | [V2-P6-T04](../archive/phases/v2-p6-design-system/V2-P6-T04.md) — 상단 띠 유리 전환 | 완료 | V2-P6-T03 |
| 34 | [V2-P6-T05](../archive/phases/v2-p6-design-system/V2-P6-T05.md) — 종이 레이어 전환 | 완료 | V2-P6-T03 |
| 35 | [V2-P6-T06](../archive/phases/v2-p6-design-system/V2-P6-T06.md) — 입장 화면 전환 | 완료 | V2-P6-T03 |
| 36 | [V2-P6-T07](../archive/phases/v2-p6-design-system/V2-P6-T07.md) — 3D 조명·재질과 정지 화면 색 정렬 | 완료 | V2-P6-T02(V2-P6-T04 이후 권장) |
| 37 | [V2-P6-T08](../archive/phases/v2-p6-design-system/V2-P6-T08.md) — 레거시 정리와 전체 검증 | 완료 | V2-P6-T04, V2-P6-T05, V2-P6-T06, V2-P6-T07 |
| 38 | [V2-P9-T01](../archive/phases/v2-p9-prerelease/V2-P9-T01.md) — 사용자 직접 지시 정비(밝기·개발 서버·hover·캐릭터 격자 키, D-053~D-055) | 완료 | 없음 |
| 39 | [V2-P9-T02](../archive/phases/v2-p9-prerelease/V2-P9-T02.md) — Phase 6과 정비 변경의 커밋 분리 | 완료 | V2-P9-T01, 사용자 커밋 승인 |
| 40 | [V2-P9-T03](../archive/phases/v2-p9-prerelease/V2-P9-T03.md) — 검증 도구 정비(UI 감사·FPS 스크립트) | 완료 | V2-P9-T02 |
| 41 | [V2-P9-T04](../archive/phases/v2-p9-prerelease/V2-P9-T04.md) — 화면 코드 일괄 수정과 브라우저 검증 | 완료 | V2-P9-T03 |
| 42 | [V2-P9-T08](../archive/phases/v2-p9-prerelease/V2-P9-T08.md) — 움직임 줄이기 입장 때 `건너뛰기` 깜빡임 제거(발견 #19) | 완료 | V2-P9-T04 |
| 43 | [V2-P9-T05](../archive/phases/v2-p9-prerelease/V2-P9-T05.md) — Phase 6 완료 기록 정정 | 완료 | V2-P9-T03 |
| 44 | [V2-P9-T06](../archive/phases/v2-p9-prerelease/V2-P9-T06.md) — 디자인·제품·구조 문서 동기화 | 완료 | V2-P9-T04 |
| 45 | [V2-P7-T08](phases/v2-p7-account-sync/V2-P7-T08.md) — 완료한 할 일 아래로 이동(D-048) | 완료 | Phase 6, V2-P9-T08(D-058로 당김) |
| 46 | [V2-P9-T09](../archive/phases/v2-p9-prerelease/V2-P9-T09.md) — 환경음 개선(빗소리 + 배경 음악 하나 고르기, D-068로 범위 변경) | 완료 | V2-P9-T08 |
| 47 | [V2-P9-T10](../archive/phases/v2-p9-prerelease/V2-P9-T10.md) — 3D 산장 정리(복층·계단, 벽난로 원뿔 제거, D-060) | 완료 | 없음(사용자 지적) |
| 48 | [V2-P9-T11](../archive/phases/v2-p9-prerelease/V2-P9-T11.md) — 공개 전 모바일·입장 사용성 정비 | 완료 | V2-P9-T04, V2-P9-T08, V2-P9-T10 |
| 49 | [V2-P9-T12](../archive/phases/v2-p9-prerelease/V2-P9-T12.md) — 휴식 NPC·종소리 대기·산장 조명과 입구 정비(D-065~D-067) | 완료 | V2-P9-T09, V2-P9-T10, V2-P9-T11 |
| 50 | [V2-P9-T13](../archive/phases/v2-p9-prerelease/V2-P9-T13.md) — 창을 닫으면 두 타이머 정지, 재입장 때 켤지 묻기(D-070) | 완료 | V2-P9-T12 |
| 51 | [V2-P9-T14](../archive/phases/v2-p9-prerelease/V2-P9-T14.md) — 1분 스트레칭 근접 시점(D-071) | 완료 | V2-P9-T12, V2-P9-T13 |
| 52 | [V2-P9-T15](../archive/phases/v2-p9-prerelease/V2-P9-T15.md) — 화면을 보지 않던 사이 집중이 시작돼도 순공 확인 띄우기(D-066 보완) | 완료 | V2-P9-T12 |
| 53 | [V2-P9-T07](../archive/phases/v2-p9-prerelease/V2-P9-T07.md) — 공개 준비와 공개 전환 | 완료 | V2-P9-T02~T06, V2-P9-T08~T15, V2-P7-T08, 사용자 공개 승인 |
| 54 | [V2-P10-T01](../archive/phases/v2-p10-deploy/V2-P10-T01.md) — 배포용 빌드 정리(`V2-P7-T02` 대체, D-073) | 완료 | Phase 9 완료 |
| 55 | [V2-P10-T02](../archive/phases/v2-p10-deploy/V2-P10-T02.md) — Vercel Hobby(무료) 연결·첫 배포와 확인(D-073) | 완료 | V2-P10-T01 |
| 56 | [V2-P7-T01](phases/v2-p7-account-sync/V2-P7-T01.md) — 2차 기획 확정과 문서 반영 | 완료 | Phase 6(디자인 시스템 적용) |
| 57 | [V2-P7-T02](phases/v2-p7-account-sync/V2-P7-T02.md) — 배포 가능한 빌드 명령 정리 | 대체(`V2-P10-T01`로 이동, D-073) | V2-P7-T01 |
| 58 | [V2-P7-T03](phases/v2-p7-account-sync/V2-P7-T03.md) — Neon 프로젝트와 개발 환경 | 대기 | V2-P7-T01 |
| 59 | [V2-P7-T04](phases/v2-p7-account-sync/V2-P7-T04.md) — 2차 스키마와 사용자별 접근 제한 | 대기 | V2-P7-T03 |
| 60 | [V2-P7-T05](phases/v2-p7-account-sync/V2-P7-T05.md) — Google 로그인(Neon Auth)과 계정 메뉴 | 대기 | V2-P7-T04 |
| 61 | [V2-P7-T09](phases/v2-p7-account-sync/V2-P7-T09.md) — 서버 공통 가드(허용 목록·계정 상한·끄기 스위치, D-078·D-079) | 대기 | V2-P7-T05 |
| 62 | [V2-P7-T06](phases/v2-p7-account-sync/V2-P7-T06.md) — 서버 저장과 첫 로그인 데이터 옮기기 | 대기 | V2-P7-T09 |
| 63 | [V2-P7-T07](phases/v2-p7-account-sync/V2-P7-T07.md) — 순공 기록 저장과 통계 화면 | 대기 | V2-P7-T06 |
| 64 | [V2-P8-T01](phases/v2-p8-checkout-diary/V2-P8-T01.md) — 퇴실하기와 퇴장·마무리 연출(`V2-P8-T02` 합침, D-093) | 대기 | V2-P7-T07 |
| 65 | [V2-P8-T02](phases/v2-p8-checkout-diary/V2-P8-T02.md) — 하루 마무리 마지막 장면(산장 재사용, D-083) | 대체(`V2-P8-T01`로 합침, D-093) | V2-P8-T01 |
| 66 | [V2-P8-T03](phases/v2-p8-checkout-diary/V2-P8-T03.md) — AI 일기 문장 서버 엔드포인트 | 대기 | V2-P7-T04, V2-P7-T05, V2-P7-T09 |
| 67 | [V2-P8-T04](phases/v2-p8-checkout-diary/V2-P8-T04.md) — 오늘의 일기 카드와 종료 화면 | 대기 | V2-P8-T01, V2-P8-T03 |
| 68 | [V2-P8-T07](phases/v2-p8-checkout-diary/V2-P8-T07.md) — 일기장과 통계 연결(D-081) | 대기 | V2-P8-T04, V2-P7-T07 |
| 69 | [V2-P8-T06](phases/v2-p8-checkout-diary/V2-P8-T06.md) — 하루 잇기: 지난번의 한 장, NPC 입장 인사, 못 끝낸 일 가져오기(D-080, D-085, `V2-P8-T08` 합침) | 대기 | V2-P7-T06, V2-P8-T04 |
| 70 | [V2-P8-T08](phases/v2-p8-checkout-diary/V2-P8-T08.md) — 기록을 아는 NPC 입장 인사(D-085) | 대체(`V2-P8-T06`으로 합침, D-093) | V2-P8-T06 |
| 71 | [V2-P8-T05](phases/v2-p8-checkout-diary/V2-P8-T05.md) — 2차 검증·보안 점검·배포 | 대기 | V2-P8-T04, V2-P8-T06, V2-P8-T07, V2-P10-T01 |
| 72 | [V2-P8-T09](phases/v2-p8-checkout-diary/V2-P8-T09.md) — 1주일 직접 사용 검증(D-084) | 대기 | V2-P8-T05 |
| 73 | [V2-P11-T01](phases/v2-p11-reflection-agent/V2-P11-T01.md) — 평가 체계와 합성 데이터, v1·v1.5 기준선 측정(D-091, D-092) | 대기 | V2-P8-T05 |
| 74 | [V2-P11-T02](phases/v2-p11-reflection-agent/V2-P11-T02.md) — 에이전트 실행 구조·읽기 전용 도구·근거 검증(D-086~D-088) | 대기 | V2-P11-T01, V2-P8-T09 |
| 75 | [V2-P11-T03](phases/v2-p11-reflection-agent/V2-P11-T03.md) — 내일 할 일 제안과 승인 화면, 동의 다시 받기(D-089, D-090) | 대기 | V2-P11-T02, V2-P8-T06 |
| 76 | [V2-P11-T04](phases/v2-p11-reflection-agent/V2-P11-T04.md) — 주간 기억(조건부, D-095) | 대기(조건부) | V2-P11-T02, 평가로 필요 확인 |
| 77 | [V2-P11-T05](phases/v2-p11-reflection-agent/V2-P11-T05.md) — v1·v1.5·v2 비교와 방식 고르기, 실패 분석, 보안 점검, 배포(D-091, D-092) | 대기 | V2-P11-T03, V2-P11-T04(완료 또는 생략) |
| 78 | [V2-P11-T07](phases/v2-p11-reflection-agent/V2-P11-T07.md) — 목표 맞춤 회고(D-097) | 대기 | V2-P11-T05 |
| 79 | [V2-P11-T06](phases/v2-p11-reflection-agent/V2-P11-T06.md) — 회고 기능 설계·평가 기록 | 대기 | V2-P11-T05, V2-P11-T07 |

각 Task는 사용자의 명시적 승인으로 하나씩 활성화한다.

2026-11-24: 화면 설계 확정(D-020~D-024)에 따라 `V2-P2-T08`을 추가하고 `V2-P2-T06` 앞에 두었다.

2026-11-25: v0를 화면 설계 도구로만 쓰기로 하면서(D-029) `V2-P2-T09`를 추가했다. `V2-P1-T05` 바로 뒤에 두고, 화면 Task(`T04`·`T06`·`T08`)의 의존성에 넣었다.

2026-11-27: 사용자 요청(입장 연출, 사이클 시작 확인, 환경음 자동 재생)으로 Phase 5(`V2-P5-T01`~`T03`)를 추가했다(D-038). 세 Task는 사용자 요청으로 함께 승인되어 순서대로 진행한다.

2026-11-27: 사용자 요청으로 Phase 6(`V2-P6-T01`~`T08`, 디자인 시스템 적용)을 등록했다. 근거는 `docs/DESIGN.md`, `docs/DESIGN_IMPROVEMENT_PLAN.md`다. 등록만 승인되었으며, 각 Task는 사용자가 지시할 때 하나씩 활성화한다.

2026-11-27: 2차 개발(사용자 결정 D-041~D-052)을 Phase 7(`V2-P7-T01`~`T08`, 로그인·서버 저장. DB와 무관한 `T08`을 맨 앞에 둠)과 Phase 8(`V2-P8-T01`~`T05`, 퇴실 연출·AI 일기 카드)로 등록했다. 새 화면을 새 디자인 규칙으로 만들기 위해 Phase 6(디자인 시스템 적용) 뒤에 둔다. 각 Task는 사용자 승인으로 하나씩 활성화한다.


2026-11-27: 공개 전 종합 검수 결과(발견 18건)와 사용자 지시로 Phase 9(`V2-P9-T01`~`T07`, 공개 전 정비)를 등록하고 Phase 7(`V2-P7-T08`) 앞에 두었다. `V2-P9-T01`은 사용자 직접 지시로 완료했다. 나머지는 사용자 승인으로 하나씩 활성화한다.

2026-11-28: `V2-P9-T04` 검증 중 찾은 발견 #19(움직임 줄이기 입장 때 `건너뛰기` 깜빡임)를 사용자 결정으로 `V2-P9-T08`에 등록하고 `V2-P9-T05` 앞에 두었다.

2026-11-28: 사용자 확인 중 나온 요청으로 `V2-P7-T08`(완료한 할 일 아래로 이동)을 Phase 9 중에 당겨 진행했고(D-058), 환경음 개선 `V2-P9-T09`를 등록했다. 둘 다 `V2-P9-T07`(공개 전환) 앞에 둔다. 후보(미등록): 배경 음악 장르 고르기(재즈·잔잔함·크리스마스 등). 공개 뒤 Phase를 정해 등록한다.

2026-11-28: 사용자 직접 확인 중 요청한 5개 항목(스트레칭 제안·쪽지 NPC 통일, 쪽지 동작 시간 표기, 종소리 동안 사이클 대기와 순공 타이머 시작 확인, 좌측 상단 조명 제거, 벽난로를 도서관 입구로 교체)을 사용자 승인으로 `V2-P9-T12`에 등록·활성화하고 `V2-P9-T07` 앞에 두었다.

2026-11-28: 사용자 요청(재입장 때 사이클·순공을 켤지 묻기, 창을 닫으면 두 타이머 정지)과 (1분 스트레칭 동작을 화면에서 보기)를 사용자 결정과 함께 `V2-P9-T13`, `V2-P9-T14`로 등록하고 `V2-P9-T07` 앞에 두었다.

2026-11-28: 사용자 지적(종소리 음량 0일 때 순공 확인이 뜨지 않음)을 재현해 결함(화면을 보지 않던 사이의 전환에서 순공 확인 누락)으로 `V2-P9-T15`에 등록하고 `V2-P9-T07` 앞에 두었다. 같은 때 사용자 결정으로 종소리 음량 0이어도 사이클 시작 확인 팝업은 추가하지 않는다.

2026-11-29: Phase 9(`V2-P9-T01`~`T15`, 당겨 온 `V2-P7-T08` 포함)를 마쳤다. 저장소를 공개로 바꾸고 보안 설정을 켰으며, Phase 9 폴더를 `docs/archive/phases/v2-p9-prerelease/`로 옮겼다. 다음 Task는 사용자 승인으로 활성화한다(순서상 `V2-P7-T01`).

2026-11-29: 사용자 결정으로 2차 개발 전에 1차 앱을 Vercel 무료(Hobby) 플랜으로 먼저 배포한다(D-073). Phase 10(`V2-P10-T01`·`T02`)을 등록하고 `V2-P7-T01` 앞에 두었다. `V2-P7-T02`는 `V2-P10-T01`로 대체했다. 활성화는 사용자 승인으로 한다.

2026-11-29: Phase 10(1차 앱 Vercel 무료 Hobby 플랜 배포)을 마쳤다. 배포 주소 https://cozy-mountain-library.vercel.app . Phase 10 폴더를 `docs/archive/phases/v2-p10-deploy/`로 옮겼다. 다음 Task는 사용자 승인으로 활성화한다(순서상 `V2-P7-T01`).

2026-11-29: `V2-P7-T01`(2차 기획 확정과 문서 반영)을 마쳤다. 공식 문서 확인 결과(D-074)와 AI 전송 동의(D-075)로 `V2-P8-T01`·`T03`·`T04` 범위를 보완했다. 다음 Task는 사용자 승인으로 활성화한다(순서상 `V2-P7-T03`).

2026-11-29: 사용자 결정 D-077(Google 로그인 유지, 허용 목록, AI 조건 "사이클 3회 + 순공 2시간")과 요청 D-078(DB·AI 공통 무료 예산 가드)로 `V2-P7-T09`를 등록하고 `V2-P7-T05` 뒤에 두었다. `V2-P7-T06`·`V2-P8-T03`은 `V2-P7-T09`에 의존한다. 활성화는 사용자 승인으로 한다.

2026-11-29: 2차 계획 깊이 검수(기능 수보다 깊이)에서 나온 제안 7개를 사용자가 모두 채택했다(D-079~D-085). `V2-P7-T09`를 서버 공통 가드로 줄이고(D-079), `V2-P8-T02`를 산장 장면 재사용으로 바꾸고(D-083), 기분·오늘 한 줄을 `V2-P8-T01`·`T03`·`T04`에 더했다(D-082). `V2-P8-T07`(일기장, D-081)·`T06`(하루 잇기, D-080)·`T08`(NPC 입장 인사, D-085)를 `V2-P8-T05` 앞에, `V2-P8-T09`(1주일 직접 사용 검증, D-084)를 맨 뒤에 두었다. 활성화는 사용자 승인으로 한다.

2026-11-30: 사용자 결정(D-086~D-091)으로 AI 일기를 하루 마무리 회고 에이전트로 키우는 Phase 11(`V2-P11-T01`~`T06`)을 Phase 8 뒤에 등록했다. Phase 8은 단일 호출(v1)로 마쳐 기준선으로 쓴다. `V2-P11-T01`(평가 체계)은 Phase 8 배포 뒤 1주일 사용 검증과 나란히 할 수 있고, 에이전트 변경(`T02`)은 1주일 검증 뒤에 한다. 활성화는 사용자 승인으로 한다.

2026-11-30: 2차 계획 2차 검수 채택(D-092~D-096). 평가에 v1.5(미리 모아 넣는 단일 호출)와 실패 분석을 넣고, `V2-P8-T02`를 `T01`에, `V2-P8-T08`을 `T06`에 합쳤으며(대체), 일기장의 달력·더 불러오기를 빼고, 주간 기억(`V2-P11-T04`)을 조건부로 바꾸고, 통계 `일` 화면의 시간대별 막대를 뺐다.

2026-11-30: 사용자 제안(진로·공부 상황 컨설턴트)을 목표 맞춤 회고로 좁혀 채택했다(D-097). `V2-P11-T07`을 `V2-P11-T05` 뒤, `V2-P11-T06` 앞에 두었다. 활성화는 사용자 승인으로 한다.
