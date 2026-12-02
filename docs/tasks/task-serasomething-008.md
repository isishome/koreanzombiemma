# task-serasomething-008

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/entrance.js`, `app/entrance.css`, `app/styles.css`, `playwright.config.js`, `tests/browser/loader.spec.js`, `docs/ARCHITECTURE.md`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit, 푸시와 임시 배포 갱신
- 커밋 상태: 대기

## 목표

1. 모바일에서 첫 진입 로딩 게이지(좀비 채색)가 차오르지 않는 원인을 찾아 고친다.
2. 첫 화면 왼쪽이 여전히 어두워, 사진의 밝은 색이 왼쪽으로 퍼지게 한다.

## 원인과 수정

- 로딩 게이지: iPhone Safari 엔진(WebKit)에서 재현했다. 진행률 41%에서 Chromium은 아래만 칠해지는데 WebKit은 처음부터 다 칠해져 보였다. 진행률 계산과 물결 잘라내기는 정상이었고, 아직 칠해지지 않은 부분을 검게 보여 주는 실루엣이 CSS `filter: brightness(0)`에 의존했다. WebKit은 SVG 요소에 CSS filter 함수를 적용하지 않아 실루엣이 원래 색으로 그려졌다. 같은 효과(색은 검정, 투명도 유지)를 SVG `feColorMatrix` 필터로 바꿨다. 모양과 동작은 이전과 같다.
- 재발 방지: Playwright `iphone` 프로젝트(WebKit)를 추가하고, 채색 픽셀 검사 테스트에 `@webkit` 표시를 붙였다. 수정을 되돌리면 이 테스트가 실패함을 확인했다. Chrome 채널 설정은 Chromium 프로젝트에만 적용한다.
- 첫 화면 바탕: 흐린 바탕 사진의 밝기를 0.42에서 0.8로, 채도를 1.6으로 올리고 좌우로 뒤집어 오른쪽의 조명과 피부 톤이 왼쪽으로 퍼지게 했다. 밝아진 바탕에서 읽히도록 첫 화면 보조 글자를 밝게 하고 옅은 그림자를 줬다.

## 런타임 검증

필요하다. iPhone 13(WebKit)과 Pixel 7(Chromium)에서 데이터 응답을 막아 진행률 41%의 채색을 캡처해 비교하고, 1440·1024·390px 첫 화면을 캡처해 글자 대비와 가로 넘침을 확인한다.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck` / `npm run lint` / `npm test` / `npm run format:check` | 통과 |
| `npm run build` | 통과 |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 데스크톱·모바일·iPhone(WebKit) 97건 통과 |

- 검증 대상 지문: `docs/`를 제외한 변경 파일 SHA-256 목록 해시 `515a57623a76e9be`.
- 런타임 확인: 진행률 41%에서 iPhone 13(WebKit)과 Pixel 7의 채색이 같게 아래쪽만 칠해짐을 캡처로 확인했다. 첫 화면은 1440·1024·390px에서 보조 글자가 읽히고 가로 넘침이 0px이다.
