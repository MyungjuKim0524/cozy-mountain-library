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
- 브라우저 저장은 `src/lib/storage/`(키 `cozy-mountain-library:v1:*`, D-033)만 거친다. 게스트 캐릭터·할 일이 이 계층을 쓴다. 예전 키(`cozy-mountain-library-guest-v2`)는 1회 이전할 때만 읽고 더 이상 쓰지 않는다(D-034).
- 서버 기능이 없다. 라우트는 `/` 하나이고, 앱은 환경 변수 없이 실행된다. Supabase 코드·의존성, API 라우트, `/auth/*` 페이지는 V2-P1-T05에서 삭제했다(D-010).
- 범위 밖 화면 기능(도토리·출석·상점·응원 벽·퇴실 카드·로그인·과목·통계)과 사서 NPC는 V2-P1-T04에서 제거했다(D-010~D-013, D-034).

## 저장소
- 로컬 Git 브랜치: `main`.
- V2 이전 기준선 커밋: `f4bef36`. 문서 체계 이전은 그 다음 커밋에 기록되어 있다.
- 원격 저장소는 설정되어 있지 않으며 이 문서가 승인하지도 않는다.
- 외부 복구 아카이브: `<외부 백업 폴더>/cozy-mountain-library-pre-v2-2026-11-23.zip`.

## 진행 중인 작업
- 활성 Task: 없음. Phase 1(`V2-P1-T01`~`T05`)의 모든 Task가 완료되었다(2026-11-25). Phase 폴더는 `docs/archive/phases/v2-p1-cleanup/`로 보관했다.
- v0 화면 설계 시안은 2026-11-25 확정되었다(D-035).
- 다음 후보: `V2-P2-T09`(v0 시안 반영) 또는 `V2-P2-T01`(도서관 사이클 엔진), 사용자 승인 대기. 전체 순서는 `docs/tasks/backlog.md`.
- 레거시 `.agent` 계획과 기록은 과거 증거로 보존하며 V2 백로그 기준이 아니다.

## DB 안전
- DB 자산은 `supabase/`에 Git 이력과 함께 보존한다(`schema.sql`, `scripts/`, D-014). 재사용 전 점검 사항은 `supabase/README.md`.
- 운영 Supabase 스키마·데이터 변경은 승인되지 않았고, 이번 Phase에서도 하지 않았다.
