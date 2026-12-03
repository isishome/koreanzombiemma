# 시스템 아키텍처

## 기술과 배포 단위

하나의 Vue 3 정적 웹 앱을 Vite로 빌드한다. 개발 도구는 Node.js 24.22.3, npm 11.19.1을 기준으로 맞춘다. 저장소 루트의 `package.json`과 `package-lock.json`을 함께 관리한다. 구현에 적용할 규칙은 [활성 컨벤션](conventions/README.md)을 따른다.

Vue Router로 섹션을 이동하고 vue-i18n이 한국어와 영어 메시지를 공급한다. 정적 JSON은 내장 fetch로 읽고 TanStack Vue Query로 조회 상태를 관리한다. Vue UI는 Tailwind CSS v4, Reka UI 대화상자와 `@lucide/vue` 아이콘을 사용한다. 한글·본문 서체는 Pretendard 가변 서체의 글자 범위별 조각, 영문 로고 서체는 Barlow Condensed를 로컬에서 제공한다. 색과 서체 토큰은 `app/styles.css`의 `@theme`에 있다.

| 경로 | 책임 |
| --- | --- |
| `app/` | 새 HTML 진입점, Vue 컴포넌트, 라우팅, 언어 전환과 사이트 상태 |
| `public/data/` | 메인, 이력, 선수·체육관 갤러리, 트레이너, 프로그램, 시간표, 공지 및 수동 확인한 ZFN 일정 JSON |
| `public/images/`, `public/video/` | 기존 콘텐츠가 참조하는 이미지와 영상 |
| `vite.config.js` | 앱 진입점, 정적 파일 경로, 배포 기준 경로, 빌드 출력 |
| `dist/` | 새 앱의 배포 산출물 |
| `.storybook/`, `storybook-static/` | Vue 컴포넌트 미리보기 설정과 독립 빌드 산출물 |
| `docs/tasks/`, `docs/decisions/` | 검증 결과와 장기 기술 결정 |

브라우저는 가벼운 정적 HTML 진입점에서 Vue 앱을 실행한 뒤 같은 배포 경로의 콘텐츠를 불러온다. 콘텐츠 수정 시 사진 파일 이름과 JSON의 상대 참조를 함께 확인한다. 지도와 소셜 링크의 외부 주소는 기존 콘텐츠에 맞춘다. 별도 애플리케이션 서버, 데이터베이스 또는 개발용 자격 증명은 필요하지 않다.

## 경로와 환경

개발 서버는 `/`를 기준으로 한다. 배포 빌드는 두 가지다. 기본 빌드는 시험 배포(`https://isishome.github.io/koreanzombiemma/`)용으로 `/koreanzombiemma/`를 기준으로 `dist/`에 쓴다. 운영 빌드는 운영 도메인(`http://koreanzombiemma.com/`) 루트용으로 Vite의 `root` 모드에서 `/`를 기준으로 `dist-root/`에 쓴다. 브라우저 테스트가 `dist/`를 쓰므로 두 산출물을 나눈다. HTML, JSON, 번들, 사진, 아이콘과 영상은 각 기준 경로 아래에서 열려야 한다. 공유 메타(`og:url`, `og:image`)는 어느 빌드든 운영 주소를 가리킨다. 빌드는 알려진 섹션별 디렉터리에 앱의 진입 HTML을 복사한다. 정적 서버는 디렉터리 인덱스나 SPA 재작성을 통해 직접 접속을 지원한다. 운영 서버의 재작성 설정은 실제 호스팅 환경에서 확인한다. 빌드 산출물은 `dist/`와 `dist-root/`에만 쓴다. 이관 전 소스와 빌드 사본은 저장소에서 정리했고 커밋 `d8eae54`에 남아 있다. [기술 결정](decisions/001-vue-migration.md)

## 실행과 검증 명령

저장소 루트에서 실행한다. 서버 포트는 시작 시 터미널에 표시된 값을 확인하며, 서버는 Ctrl+C로 종료한다.

| 명령 | 용도 |
| --- | --- |
| `npm ci` | 잠금 파일 기준으로 개발 도구 설치 |
| `npm run dev` | 개발 서버 시작 |
| `npm run typecheck` | Vue와 TypeScript 타입 검사 |
| `npm run lint` | 소스 자동 수정 없이 린트 검사 |
| `npm test` | 앱 동작 단위 검사 |
| `npm run format:check` | 소스 자동 수정 없이 서식 검사 |
| `npm run build` | 시험 배포용 빌드(`/koreanzombiemma/`, `dist/`) |
| `npm run build:root` | 운영 도메인 루트용 빌드(`/`, `dist-root/`) |
| `npm run preview` | 시험 배포용 빌드를 로컬에서 미리보기 |
| `npm run preview:root` | 운영 빌드를 4174번 포트 루트 경로에서 미리보기 |
| `npm run test:e2e` | 브라우저에서 사용자 흐름 검증 |
| `npm run storybook` | 6006번 포트에서 공용 컴포넌트의 스토리 실행 |
| `npm run build-storybook` | `storybook-static/`에 Storybook 정적 사이트 생성 |

타입 검사, 린트, 테스트, 서식 검사, 배포 빌드 후 실제 경로에서 [이관 체크리스트](tasks/task-migration-001.md)를 확인한다. 앱 버전과 검증 통과 여부는 해당 시점의 잠금 파일과 작업 기록을 사용한다.

Storybook은 앱의 번역 플러그인과 스타일을 미리보기에도 적용한다. 상세 대화상자 스토리에서 사진을 열면 브라우저 언어에 따라 닫기 버튼의 텍스트가 바뀐다.

Playwright 검증은 배포 빌드를 데스크톱과 모바일 크기로 연다. 외부 HTTPS 요청에는 빈 응답을 제공하므로 Google 지도 프레임의 언어별 주소와 사이트의 접근성을 외부 지도·글꼴 제공 상태에 관계없이 검사할 수 있다. 프로그램 화면에 axe-core를 적용한다. 운영 환경에서 외부 지도가 실제로 표시되는지는 별도 점검한다. 제목용 Barlow Condensed는 로컬 폰트 파일로 배포된다. 브라우저 테스트를 처음 실행할 때는 `npx playwright install chromium webkit`으로 브라우저를 설치한다. 설치된 Chrome을 데스크톱·모바일 프로젝트에 쓰려면 PowerShell에서 `$env:PLAYWRIGHT_CHANNEL = "chrome"`을 설정한다. `iphone` 프로젝트는 테스트 제목에 `@webkit`이 붙은 시나리오만 WebKit으로 실행해 iPhone Safari와의 엔진 차이를 확인한다.

하네스 문서 변경 시 PowerShell 7 이상에서 아래 두 명령을 실행한다. 첫 명령은 문서 구조와 상대 링크를 확인한다. 두 번째 명령은 임시 사본을 만들어 오류 사례를 검사하고 자체 정리한다.

```powershell
pwsh -NoProfile -File scripts/Verify-Starter.ps1
pwsh -NoProfile -File scripts/Test-VerifyStarter.ps1
```
