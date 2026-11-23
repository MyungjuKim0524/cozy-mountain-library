# 현재 상태

최종 검증: 2026-11-23

## 제품 기준
- 유일한 현재 제품 기획서는 `docs/product/PRODUCT_SPEC.md`다.
- 이전 기획 초안과 원본 시제품은 참고 자료이며 구현 기준이 아니다.

## 애플리케이션
- Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 3, Three.js 기반 풀스택 단일 앱.
- UI와 3D 코드는 `src/app`, `src/components`에 있다.
- 서버 Route Handler는 `src/app/api`에 있다.
- Supabase 브라우저·관리자 클라이언트와 현재 저장 훅은 `src/lib`, `src/hooks`에 있다.
- 현재 코드에는 새로 확정된 1차 개발 범위를 벗어나는 인증, DB, 보상, 상점, 포스트잇, 기록 보관 기능이 남아 있다. 제거나 리팩터링 전에 V2-P0-T02에서 차이를 감사해야 한다.

## 저장소
- 로컬 Git 브랜치: `main`.
- V2 이전 기준선 커밋: `f4bef36`. 문서 체계 이전은 그 다음 커밋에 기록되어 있다.
- 원격 저장소는 설정되어 있지 않으며 이 문서가 승인하지도 않는다.
- 외부 복구 아카이브: `<외부 백업 폴더>/cozy-mountain-library-pre-v2-2026-11-23.zip`.

## 진행 중인 작업
- 활성 Task: 없음. `V2-P0-T01`은 2026-11-23 완료.
- 다음 후보: `V2-P0-T02`, 사용자 승인 대기.
- 레거시 `.agent` 계획과 기록은 과거 증거로 보존하며 V2 백로그 기준이 아니다.

## DB 안전
- 루트 SQL 파일(`cozy_mountain_library_supabase_schema (1).sql`)은 문서 이전 동안 그대로 두었다.
- 운영 Supabase 스키마·데이터 변경은 승인되지 않았다.
- DB 소스 위치 변경은 V2-P0-T02 감사 이후 별도로 검토된 Task가 필요하다.
