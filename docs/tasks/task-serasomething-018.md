# 운영 도메인 루트 배포용 빌드

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `vite.config.js`, `scripts/build-section-pages.mjs`, `package.json` scripts, `.gitignore`, `.prettierignore`, `eslint.config.js`, `docs/ARCHITECTURE.md`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `stacks/frontend-common.md`(검사·자동 수정 명령 분리)

사이트는 시험 배포(`https://isishome.github.io/koreanzombiemma/`, 하위 경로)와 운영 배포(`http://koreanzombiemma.com/`, 루트) 두 곳에서 열린다. 지금 빌드는 `/koreanzombiemma/`로 고정되어 있어 운영 루트에 올리면 사진·데이터·번들 경로가 깨진다.

## 계획

- 앱 코드는 `import.meta.env.BASE_URL`, `%BASE_URL%`, 부트스트랩의 `data-base`로 경로를 만들므로 고치지 않는다. 기준 경로를 정하는 곳은 `vite.config.js` 한 곳이다.
- Vite의 `--mode`로 배포 대상을 고른다. `root` 모드는 기준 경로 `/`, 산출 폴더 `dist-root/`를 쓴다. 기본 빌드는 지금처럼 `/koreanzombiemma/`와 `dist/`를 쓴다.
- 산출 폴더를 나누는 이유: 브라우저 테스트는 `dist/`의 하위 경로 빌드를 미리보기로 열기 때문에, 운영 빌드가 `dist/`를 덮으면 테스트가 깨진다.
- `scripts/build-section-pages.mjs`가 산출 폴더를 인자로 받게 한다.
- `npm run build:root`(운영 빌드), `npm run preview:root`(운영 빌드 미리보기)를 추가하고 `docs/ARCHITECTURE.md`의 경로 설명과 명령 표를 갱신한다.
- `dist-root/`를 Git·ESLint·Prettier 제외 목록에 추가한다.

## 런타임 확인 항목

- 운영 빌드를 루트 경로 미리보기로 열어 첫 화면, 구간 직접 접속(`/schedule`, `/gym` 등), 사진·데이터·번들 요청이 모두 성공하고 `/koreanzombiemma/` 요청이 없는지 확인한다.
- 운영 빌드의 언어 쿠키 경로가 `/`인지 확인한다.
- 기본 빌드는 기존 브라우저 테스트 전체로 회귀를 확인한다.

## 검증 결과

- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`, `npm run build:root`가 통과했다(`logs/site-sync/root-static.log`). `docs/ARCHITECTURE.md` 변경에 따라 `scripts/Verify-Starter.ps1`, `scripts/Test-VerifyStarter.ps1`도 통과했다.
- `dist-root/index.html`에 `/koreanzombiemma/` 참조가 없고, 구간 디렉터리 9개가 생성됐다.
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 106건이 통과했다(`logs/site-sync/root-e2e.log`). 기본 빌드는 회귀가 없다.
- 운영 빌드를 루트 경로 미리보기로 열어 데스크톱·모바일에서 첫 화면과 구간 직접 접속 5곳의 요청 실패 0건, 깨진 이미지 0건, `/koreanzombiemma/` 요청 0건, 언어 쿠키 경로 `/`와 새로고침 후 언어 유지를 확인했다. 모바일(390px)에서 구간 직접 접속 8곳 모두 해당 구간 제목이 화면 안에 보였다(`logs/site-sync/root-runtime.log`).
- 정적 검사 직후와 완료 직전에 변경 파일 7개의 SHA-256이 일치했다(`logs/site-sync/root-fingerprint.txt`).
- 자동 브라우저 테스트는 기본 빌드만 대상으로 한다. 운영 빌드는 배포 전에 `npm run build:root` 후 `npm run preview:root`로 위 항목을 확인한다.
