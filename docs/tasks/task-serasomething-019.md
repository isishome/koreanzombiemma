# 사진 띠가 들어오는 동안 좁게 잘려 보이는 결함

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `app/SiteContent.vue`의 `band-open` keyframes, `tests/browser/editorial.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `stacks/frontend-common.md`, `stacks/vue.md`

트레이너·체육관 구간의 가로 전체 사진 띠(`.photo-band`)가 화면에 들어오는 동안 양옆 8%, 위 10%가 잘린 채 보이다가 띠의 약 45%가 들어온 순간 한 번에 가로 전체로 바뀐다.

## 원인

`band-open` keyframes에 `from { clip-path: inset(10% 8% 0 8%) }`만 있어 끝값이 요소의 원래 값 `none`이 된다. `inset()`과 `none`은 보간할 수 없어 애니메이션이 구간(`entry 0%`~`entry 90%`)의 절반에서 한 번에 바뀐다.

## 수정

- keyframes에 `to { clip-path: inset(0) }`을 추가해 들어오는 동안 양옆에서 서서히 열리게 한다.
- 브라우저 테스트로 띠가 일부만 들어온 위치에서 `clip-path`가 시작값과 끝값 사이인지 확인한다. 스크롤 연동 애니메이션을 지원하지 않는 브라우저에서는 건너뛴다.

## 런타임 확인 항목

- 데스크톱·모바일에서 트레이너·체육관 띠를 스크롤해 들어오는 동안 잘린 폭이 서서히 줄고, 다 들어오면 가로 전체로 보인다.
- 동작 줄이기 설정에서는 처음부터 가로 전체로 보인다.

## 검증 결과

- 새 브라우저 테스트가 수정 전 빌드에서 데스크톱·모바일 모두 `inset(10% 8% 0px)`에 머물러 실패했고, 수정 후 통과했다.
- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/site-sync/band-static.log`).
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 108건이 통과했다(`logs/site-sync/band-e2e.log`).
- 배포 빌드에서 트레이너·체육관 띠가 데스크톱·모바일 모두 띠 노출 10%→95% 동안 양옆 잘림이 약 7.1%→0%로 서서히 줄었다. 동작 줄이기 설정에서는 모든 위치에서 `none`이었다(`logs/site-sync/band-runtime.log`, 캡처 `band-fixed-*-30.png`).
- 정적 검사 직후와 완료 직전에 변경 파일의 SHA-256이 일치했다.
