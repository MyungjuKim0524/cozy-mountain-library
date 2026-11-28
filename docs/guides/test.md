# 테스트·CI 가이드

## 실행 방법
- 단위 테스트 도구는 Vitest다(오픈소스 MIT, 네트워크·계정 불필요). 설정은 루트 `vitest.config.mts`.
- `npm test`: 전체 테스트를 한 번 실행한다(`vitest run`).
- `npm run test:watch`: 파일을 고칠 때마다 다시 실행한다.
- 테스트 파일은 `src/**/*.test.ts(x)`로 두고, `@/` 경로 별칭을 쓸 수 있다. 기본 환경은 `node`다.
- 시간 로직은 가짜 시계로 검증한다: `vi.useFakeTimers()`, `vi.setSystemTime(...)`, `vi.advanceTimersByTime(...)`. 예시는 `src/__tests__/fake-clock.example.test.ts`.

## 브라우저 검증 스크립트(헤드리스 Chrome CDP)
- 준비
  1. `npm run build` 후 `npx next start -p 3005`로 서버를 띄운다.
  2. Chrome을 검증 전용 프로필로 띄운다. 프로필은 **저장소 밖**에 둔다(예: `<저장소 밖 임시 폴더>/chrome-profile`).
     - GPU: `chrome.exe --headless=new --remote-debugging-port=9231 --user-data-dir=<저장소 밖 경로> --use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist about:blank`
     - GPU가 없는 환경: `--use-angle=swiftshader-webgl --enable-unsafe-swiftshader`
- 스크립트는 탭을 하나만 쓴다. 빈 탭이 있으면 그 탭을 쓰고 끝나면 빈 탭으로 되돌리며, 없으면 새로 만들고 닫는다.
  - 같은 주소의 앱 탭이 이미 열려 있으면 실행을 멈춘다. 다중 탭 규칙(D-036) 때문에 결과가 틀어지기 때문이다.
  - 검사마다 브라우저 저장소를 비운다.
  - 공용 도우미는 `scripts/cdp-helpers.mjs`에 있다.
- `node scripts/audit-ui-cdp.mjs 9231 http://localhost:3005/ [--allow-touch] [--widths 360,768]`
  - 5개 폭(360·768·1024·1440·1920px)에서 입장 화면과 학습 화면(메뉴 닫힘·열림)을 검사한다. 항목은 가로 넘침, 화면 밖 잘림, 층 겹침, 누름 영역 44×44px(`::before` 확장 포함, 숨긴 체크박스는 감싼 label), 이름 없는 아이콘 버튼, 작은 내부 넘침(불필요한 스크롤바, `data-scroll-panel` 제외), 모달 포커스 이동·Escape 복귀(1024px)다. 학습 화면에서는 플래너에 할 일 하나를 넣고 검사한다.
  - 입장 연출 `건너뛰기`와 사이클 시작 확인 `네`를 거쳐 학습 화면에 들어간다(D-038). 들어가지 못하면 실패다.
  - 실패가 하나라도 있으면 종료 코드 1이다. `--allow-touch`를 주면 누름 영역 미달을 경고로만 낸다.
- `node scripts/measure-fps-cdp.mjs 9231 <현재 URL> [--compare <기준 URL>] [--rounds 3] [--seconds 5] [--samples 2]`
  - 1440×900에서 1인칭·3인칭 FPS를 라운드마다 잰다. 결과에는 렌더러(GPU/SwiftShader)가 함께 나온다.
  - **같은 PC에서도 세션에 따라 FPS 수준이 크게 달라진다**(2026-11-28 실측: 1인칭 평균 56 대 27). 그래서 전후 비교는 따로 잰 숫자끼리 하지 말고, 반드시 `--compare`로 같은 세션에서 기준본과 현재본을 번갈아 재서 비율로 판단한다.
- 스크린샷·로그 같은 산출물은 저장소 밖에 둔다. 저장소 안 `.tmp-*`는 만들지 않는다.

## 규칙
- 결정적인 테스트 데이터, 가짜 시계, 권한 거부 케이스를 사용한다.
- DB 테스트는 운영과 분리된 개발 DB(별도 Neon 개발 프로젝트)에서 한다(D-044).

## 금지 사항
- 운영 환경에서 파괴적 테스트, 사용자 생성, 권한 변경, 보상 변경, 리셋을 실행하지 않는다.
- 민감한 값을 출력하지 않는다.

## 검증
대상 검사를 먼저 실행한 뒤 관련 있으면 타입체크와 빌드를 실행하고, 실패와 정당한 생략 사유를 활성 Task에 기록한다.
