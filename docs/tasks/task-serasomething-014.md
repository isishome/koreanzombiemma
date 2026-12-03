# 모바일 더블 탭 확대 방지

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `app/styles.css`, `tests/browser/site.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`(UI가 있는 경우), `stacks/frontend-common.md`(디자인 시스템·axe-core), `stacks/vue.md`

모바일에서 버튼·링크 등을 빠르게 두 번 누르면 화면이 확대되는 동작을 막는다.

## 설계

- 조작 요소(`a`, `button`, `summary`, `label`, 입력 요소, `[role='button']`)에 `touch-action: manipulation`을 지정한다. 이 값은 이동과 핀치 확대는 허용하고 더블 탭 확대만 끈다.
- 뷰포트 메타의 `user-scalable=no`·`maximum-scale=1`은 쓰지 않는다. 핀치 확대까지 막아 저시력 사용자의 확대(WCAG 1.4.4)를 방해하고 axe-core `meta-viewport` 규칙에 걸린다.
- 루트 요소 한 곳 대신 조작 요소에 직접 지정한다. 입장 화면과 메뉴처럼 `showModal()`로 최상위 레이어에 뜨는 대화상자 안의 버튼에도 조상 경로와 관계없이 적용하기 위해서다.
- `touch-action`은 조상 값과의 교집합으로 동작하므로 갤러리의 `pan-y pinch-zoom`, 입장 그림의 `none` 같은 기존 제한을 넓히지 않는다.

## 런타임 확인 항목

Android Chrome은 `width=device-width` 뷰포트 페이지에서 더블 탭 확대를 이미 끄므로 증상은 주로 iOS Safari에서 나타난다. Chrome 에뮬레이션에서 CDP `Input.synthesizeTapGesture`로 두 번 탭해도 수정 전부터 배율이 1이라 재현 테스트로 쓸 수 없었다. 그래서 브라우저 테스트는 스타일 계약을 확인한다.

- R1 데스크톱·모바일·iPhone WebKit에서 `summary`, 링크, 메뉴 버튼, 메뉴 대화상자 안의 버튼에 `touch-action: manipulation`이 계산된다.
- R2 본문 문단은 `auto`이고 뷰포트 메타는 `width=device-width, initial-scale=1` 그대로여서 핀치 확대가 유지된다. axe 검사가 통과한다.
- R3 갤러리 끌기, 메뉴, 입장 화면 등 기존 브라우저 테스트가 회귀 없이 통과한다.
- R4 실제 iPhone Safari에서 버튼을 두 번 탭해도 확대되지 않는지는 배포 후 실기기로 확인한다(미확인).

## 검증 결과

- 새 계약 테스트는 수정 전 빌드에서 `auto`를 받아 실패했고 수정 후 통과했다.
- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/double-tap/static-2.log`).
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 104건이 통과했다(`logs/double-tap/e2e-2.log`). 첫 실행의 WebKit 2건 실패는 브라우저 미설치 때문이었고 `npx playwright install webkit` 후 통과했다.
- 정적 검사 직후 `app/styles.css`, `tests/browser/site.spec.js`의 SHA-256을 기록했고, 완료 직전 값과 일치했다.
