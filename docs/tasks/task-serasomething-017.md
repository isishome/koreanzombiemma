# 공유 메타 주소를 운영 도메인으로 변경

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `app/index.html`의 `og:url`·`og:image`, `tests/browser/site.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`

`og:url`과 `og:image`가 시험 배포 주소(`work.serasome.com/koreanzombiemma`)를 가리켜, 운영 도메인에서 공유해도 다른 사이트의 주소와 이미지가 쓰인다.

## 설계

- 사이트는 시험 배포(`https://isishome.github.io/koreanzombiemma/`, 하위 경로)와 운영 배포(`http://koreanzombiemma.com/`, 루트) 두 곳에서 열린다. 공유 메타는 어느 배포에서 열려도 운영 주소를 가리키도록 `http://koreanzombiemma.com/`과 `http://koreanzombiemma.com/images/og.jpg`로 고정한다.
- 운영 도메인은 현재 HTTPS 인증서가 신뢰되지 않으므로 `http`를 쓴다.
- 빌드 기준 경로는 `/koreanzombiemma/`로 고정되어 있어 운영 루트 배포용 빌드는 이 task 범위가 아니다. 운영 배포 전 별도 task에서 다룬다.

## 런타임 확인 항목

- 배포 빌드의 모든 HTML에서 `og:url`·`og:image`가 운영 주소다.

## 검증 결과

- 공유 메타 브라우저 테스트에 `og:url`·`og:image`가 운영 주소인지 확인하는 검사를 추가했다.
- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/site-sync/og-url-static.log`).
- 빌드된 HTML 10개 모두 `og:url`이 `http://koreanzombiemma.com/`, `og:image`가 `http://koreanzombiemma.com/images/og.jpg`이고 `serasome` 주소가 남아 있지 않다.
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 106건이 통과했다(`logs/site-sync/og-url-e2e.log`). 정적 검사 직후와 완료 직전에 변경 파일의 SHA-256이 일치했다.
