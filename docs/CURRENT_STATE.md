# 현재 상태

최종 검증: 2026-11-25

## 제품 기준
- 유일한 현재 제품 기획서는 `docs/product/PRODUCT_SPEC.md`다.
- 화면 설계는 `docs/product/SCREEN_DESIGN.md`(5개 화면, D-020~D-027, 세부 규칙 D-030, v0 시안 검토 D-031)다. 기획서와 다르면 기획서가 우선한다.
- 개발 인계용 PRD는 `docs/product/PRD.md`, v0 화면 설계 프롬프트는 `docs/product/SCREEN_DESIGN_PROMPT.md`다(D-028, D-029: v0는 화면 설계 도구로만 쓰고 반영은 V2-P2-T09). 실제 개발 스택은 Three.js 직접 사용 + Tailwind 3 + 직접 만든 UI다.
- 이전 기획 초안과 원본 시제품은 참고 자료이며 구현 기준이 아니다.

## 애플리케이션
- Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 3, Three.js 기반 풀스택 단일 앱.
- UI와 3D 코드는 `src/app`, `src/components`에 있다.
- 단위 테스트: Vitest(`npm test`, 설정 `vitest.config.mts`). 사용법은 `docs/guides/test.md`.
- 브라우저 저장은 `src/lib/storage/`(키 `cozy-mountain-library:v1:*`, D-033)만 거친다. 현재 게스트 캐릭터·할 일이 이 계층을 쓰고, 범위 밖 게스트 기능은 T04 전까지 예전 키(`cozy-mountain-library-guest-v2`)에 남아 있다.
- 서버 Route Handler는 `src/app/api`에 있다.
- Supabase 브라우저·관리자 클라이언트와 현재 저장 훅은 `src/lib`, `src/hooks`에 있다.
- 현재 코드에는 1차 범위 밖 기능(인증, DB, 보상, 상점, 포스트잇, 퇴실 카드, 사서 NPC)이 남아 있다. 감사 결과는 `docs/archive/phases/v2-p0-foundation/V2-P0-T02-audit.md`에 있고, 이 기능들은 V2-P1-T04·T05에서 삭제한다(D-010~D-014).

## 저장소
- 로컬 Git 브랜치: `main`.
- V2 이전 기준선 커밋: `f4bef36`. 문서 체계 이전은 그 다음 커밋에 기록되어 있다.
- 원격 저장소는 설정되어 있지 않으며 이 문서가 승인하지도 않는다.
- 외부 복구 아카이브: `<외부 백업 폴더>/cozy-mountain-library-pre-v2-2026-11-23.zip`.

## 진행 중인 작업
- 활성 Task: 없음. `V2-P1-T01`·`T02`(2026-11-24), `V2-P1-T03`(localStorage 저장 계층, 2026-11-25)이 완료되었다.
- 다음 후보: `V2-P1-T04`(범위 밖 UI·사서·과목 제거), 사용자 승인 대기. 전체 순서는 `docs/tasks/backlog.md`.
- 레거시 `.agent` 계획과 기록은 과거 증거로 보존하며 V2 백로그 기준이 아니다.

## DB 안전
- 루트 SQL 파일(`cozy_mountain_library_supabase_schema (1).sql`)은 문서 이전 동안 그대로 두었다.
- 운영 Supabase 스키마·데이터 변경은 승인되지 않았다.
- DB 자산은 V2-P1-T05에서 `supabase/`로 옮겨 보존한다(D-014).
