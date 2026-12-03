# 공유 미리보기 이미지를 로딩 화면 로고로 교체

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `public/images/og.jpg`, `app/index.html`의 `og:image` 크기 메타, `tests/browser/site.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`(UI가 있는 경우)

공유 미리보기 이미지(`og.jpg`)가 예전 로고(800×400)여서, 첫 로딩 화면에 쓰는 현재 로고로 바꾼다.

## 설계

- 원본은 로딩 화면이 쓰는 벡터 `app/assets/entrance-taegeuk.svg`, `app/assets/entrance-zombie.svg`다. `app/entrance.css`와 같이 태극 원 위에 78% 크기의 얼굴을 겹치고, 로딩 화면 배경색 `#000014` 위에 사방 12px 여백을 두어 200×200 JPEG로 렌더링한다. 벡터를 목표 크기에서 바로 그리므로 확대에 의한 흐림이 없다.
- 200×200은 Facebook이 요구하는 최소 크기다. `og:image:width`·`og:image:height`를 실제 크기와 맞춘다.
- `og:image` 주소는 이 저장소의 배포 위치(`/koreanzombiemma/` 경로)와 일치하므로 바꾸지 않는다. 운영 도메인 `koreanzombiemma.com`이 이 주소를 그대로 가리키는 문제는 운영 배포에서 다룬다.

## 런타임 확인 항목

- 배포 빌드의 `og.jpg`가 200×200으로 디코딩되고, 메타의 크기 값과 일치한다.
- 이미지가 로딩 화면 완료 시점의 로고와 같은 모습인지 화면으로 대조한다.

## 검증 결과

- 메타의 크기와 실제 이미지 크기가 같고 최소 200픽셀인지 확인하는 브라우저 테스트를 추가했다.
- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/site-sync/og-static.log`).
- 빌드된 HTML 10개의 `og:image` 크기 메타가 모두 200이고, `dist/images/og.jpg`가 새 파일과 같은 해시임을 확인했다.
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 106건이 통과했다(`logs/site-sync/og-e2e.log`).
- 렌더링 결과를 로딩 화면 캡처와 대조해 같은 로고임을 확인했다. 정적 검사 직후와 완료 직전에 변경 파일의 SHA-256이 일치했다.
