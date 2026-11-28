# Cozy Mountain Library

혼자 공부하는 사람을 위한 3D 산장 도서관 — 뽀모도로 타이머, 순공 타이머, 오늘의 플래너, 함께 공부하는 NPC를 한 화면에 담은 Next.js 웹 앱입니다.

**배포 주소:** https://cozy-mountain-library.vercel.app (Vercel 무료 Hobby 플랜, 비상업 개인 프로젝트, D-073)

## 문서
- 제품 기획: [`docs/product/PRODUCT_SPEC.md`](docs/product/PRODUCT_SPEC.md)
- 디자인 시스템: [`docs/DESIGN.md`](docs/DESIGN.md)
- 현재 상태: [`docs/CURRENT_STATE.md`](docs/CURRENT_STATE.md)
- 구조 / 보안 / 결정: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/SECURITY.md`](docs/SECURITY.md) · [`docs/DECISIONS.md`](docs/DECISIONS.md)
- 작업: [`docs/tasks/active.md`](docs/tasks/active.md) · [`docs/tasks/backlog.md`](docs/tasks/backlog.md)
- 에이전트 규칙: [`AGENTS.md`](AGENTS.md)

## 실행
Next.js 16, React 19, TypeScript, Tailwind CSS 3, Three.js를 씁니다. 1차 앱은 서버·계정·DB가 없고 환경 변수 없이 실행되며, 데이터는 브라우저 저장소에만 저장됩니다.

```bash
npm install        # 의존성 설치(설치 후 Next.js Windows 호환 패치가 자동 적용됨)
npm run dev        # 개발 서버(webpack). http://localhost:3000
npm test           # 단위 테스트(Vitest)
npm run typecheck  # 타입 검사
npm run build      # 프로덕션 빌드(webpack)
```

- 개발 서버는 webpack으로 실행합니다. 일부 Windows 환경에서 Turbopack의 하위 프로세스가 실패하기 때문입니다(`docs/DECISIONS.md` D-054).
- `npm run build`는 `scripts/build.mjs`를 거쳐 빌드합니다. 개발 PC(Windows)에서는 프로젝트에 포함된 Node 22(`node-win-x64`, Windows에서만 설치)를, 리눅스·Vercel에서는 실행 중인 Node를 씁니다. 배포 환경 Node는 `engines`의 22.x입니다(D-073).
- 헤드리스 Chrome으로 하는 화면 감사·FPS 측정 방법은 [`docs/guides/test.md`](docs/guides/test.md)에 있습니다.
- 2차 개발(로그인·서버 저장)은 Vercel 연동 Neon을 쓸 예정입니다(D-044). [`supabase/`](supabase/README.md)는 V2 이전 DB 설계 자산을 보관한 폴더이고, 연결된 원격 Supabase 프로젝트는 없습니다.

## 포함된 음원
- 소리 패널의 `로파이` 음악 `public/audio/lofi-autumn-in-the-corner-booth.mp3`("Autumn in the Corner Booth")는 **Google 생성형 AI(제미나이)로 만든 음원**입니다. 파일에 C2PA 출처 정보와 SynthID 워터마크가 들어 있습니다(D-059).
- 집중·휴식 종료 종소리 `public/audio/bell-playground-clockwork-10s.mp3`는 **Google 생성형 AI(제미나이)로 만든 음원 "Playground Clockwork"의 앞 10초**입니다. 잘라 내면서 원본의 C2PA 출처 정보는 무효가 되어 뺐습니다(D-061).
- 배경 음악 `재즈` `public/audio/jazz-snow-on-the-cafe-glass.mp3`("Snow on the Cafe Glass")와 `어쿠스틱` `public/audio/acoustic-before-the-light-returns.mp3`("Before the Light Returns")도 **Google 생성형 AI(제미나이)로 만든 음원**입니다. 파일에 C2PA 출처 정보와 SynthID 워터마크가 들어 있습니다(D-069).
- 빗소리는 파일 없이 브라우저에서 실시간으로 합성하는 소리입니다(D-062, D-068).

## 라이선스
**모든 권리 보유(All rights reserved).** 이 저장소는 열람용으로 공개하며, 저작권자의 서면 허락 없이 코드·문서·이미지를 복제·수정·배포·이용할 수 없습니다. 자세한 내용은 [`LICENSE`](LICENSE)를 보세요. GitHub에서 열람하고 fork를 만드는 것은 GitHub 이용약관이 요구하는 범위 안에서만 허용됩니다.
