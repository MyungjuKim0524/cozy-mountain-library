# 테스트·CI 가이드

## 실행 방법
- 단위 테스트 도구는 Vitest다(오픈소스 MIT, 네트워크·계정 불필요). 설정은 루트 `vitest.config.mts`.
- `npm test`: 전체 테스트를 한 번 실행한다(`vitest run`).
- `npm run test:watch`: 파일을 고칠 때마다 다시 실행한다.
- 테스트 파일은 `src/**/*.test.ts(x)`로 두고, `@/` 경로 별칭을 쓸 수 있다. 기본 환경은 `node`다.
- 시간 로직은 가짜 시계로 검증한다: `vi.useFakeTimers()`, `vi.setSystemTime(...)`, `vi.advanceTimersByTime(...)`. 예시는 `src/__tests__/fake-clock.example.test.ts`.

## 규칙
- 결정적인 테스트 데이터, 가짜 시계, 권한 거부 케이스를 사용한다.
- DB 테스트는 운영과 분리된 개발 DB(별도 Neon 개발 프로젝트)에서 한다(D-044).

## 금지 사항
- 운영 환경에서 파괴적 테스트, 사용자 생성, 권한 변경, 보상 변경, 리셋을 실행하지 않는다.
- 민감한 값을 출력하지 않는다.

## 검증
대상 검사를 먼저 실행한 뒤 관련 있으면 타입체크와 빌드를 실행하고, 실패와 정당한 생략 사유를 활성 Task에 기록한다.
