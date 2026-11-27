# supabase/ — 2차 DB 개발용 보존 자산

1차 앱은 이 폴더를 참조하지 않는다. 앱은 서버·계정 없이 브라우저 저장소만 쓴다(D-007, D-010, D-014).
이 폴더는 2차 DB 개발 때 다시 쓸 수 있도록 V2 이전 Supabase 자산을 Git 이력과 함께 옮겨 둔 곳이다(V2-P1-T05).
이 자산이 쓰이던 V2 이전 Supabase 프로젝트는 2026-11-27 삭제했다(D-037). 지금은 연결된 원격 프로젝트가 없고, 이 폴더는 설계 참고 자료다.
2차 DB는 Supabase 대신 Vercel 연동 Neon으로 한다(D-044). 이 폴더의 스키마는 테이블 설계를 참고할 때만 쓰며, Supabase 전용 문법(`auth.users`, `auth.uid()` 기반 RLS 등)은 그대로 옮기지 않는다.

## 내용
| 경로 | 원래 위치 | 설명 |
| --- | --- | --- |
| `schema.sql` | `cozy_mountain_library_supabase_schema (1).sql` | V2 이전 앱의 전체 스키마(테이블, RLS, 함수·RPC) |
| `scripts/test-schema-source.mjs` | `scripts/` | SQL 원문만 읽는 결정적 검사. DB에 접속하지 않는다. `npm run test:schema-source`로 실행한다. |
| `scripts/test-supabase-connection.mjs` | `scripts/` | 원격 Supabase 연결 확인(예전 `test:integration`). 대상 프로젝트가 삭제되어 새 프로젝트 전까지 실행 대상이 없다. |
| `scripts/test-supabase-auth-e2e.mjs` | `scripts/` | 사용자 생성을 포함한 인증 종단 테스트(예전 `test:auth-e2e`) |

삭제한 앱 코드(API 라우트, 인증 페이지, Supabase 클라이언트, 세션 토큰, DB 타입)는 Git 이력에서 복원한다. V2-P1-T05 커밋의 부모 커밋을 기준으로 보면 된다.

## 재사용 전 점검 사항
- **스키마가 1차 제품과 다르다.** `schema.sql`에는 V2에서 없앤 기능(도토리·출석·스트릭·사서 친밀도·상점·응원 벽 포스트잇·과목·서버 세션)이 들어 있다. 2차 설계를 할 때 `docs/product/PRODUCT_SPEC.md`와 브라우저 저장 스키마(`src/lib/storage/schema.ts`, D-033)를 기준으로 다시 검토한다.
- **연결·인증 스크립트는 지금 바로 실행되지 않는다.** `@supabase/supabase-js` 의존성과 `test:integration`, `test:auth-e2e` npm 스크립트를 제거했기 때문이다. 다시 쓰려면 의존성 추가를 먼저 승인받는다.
- **새 프로젝트가 필요하다.** 예전 프로젝트와 그 데이터·키는 삭제되어 복구할 수 없다. 2차 개발은 새 프로젝트를 만들고 새로 발급한 키를 쓴다.
- **필요한 환경 변수**(지금은 `.env.example`에 없다): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_HMAC_SECRET`. service-role 값은 서버 전용이며 브라우저 번들에 넣지 않는다.
- **사용자 생성·리셋 테스트는 격리된 로컬 Supabase에서만** 실행한다. 운영 프로젝트에는 승인과 검증된 백업·롤백 계획 없이 스키마·데이터를 쓰지 않는다(`docs/SECURITY.md`, `docs/guides/supabase.md`).
- 로컬로 옮긴 브라우저 데이터(`cozy-mountain-library:v1:*`)를 서버로 올리는 이전 경로는 아직 설계되지 않았다.
