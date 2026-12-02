# task-serasomething-011

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/App.vue`, `app/styles.css`, `app/components/EventBanner.vue`, `app/router.ts`, `app/first-view.ts`, `app/SiteContent.vue`, `tests/browser/editorial.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit
- 커밋 상태: 완료

## 목표

대회 배너가 스크롤과 함께 사라지지 않고 헤더처럼 화면 위에 붙어 있게 한다.

## 요구사항

- 배너와 헤더를 `.site-top` 한 묶음으로 감싸 함께 sticky로 둔다.
- 메뉴 이동·첫 진입 스크롤 위치, 프로그램 사진의 sticky 위치, 첫 화면 높이가 배너 높이까지 뺀 값을 쓴다(`--site-top-height`).
- 배너를 닫으면 헤더 높이만 쓴다.

## 런타임 검증

필요하다. 스크롤 뒤 배너 위치와 구간 제목 가림 여부를 브라우저 테스트로 확인한다.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck` / `npm run lint` / `npm test` / `npm run format:check` | 통과 |
| `npm run build` | 통과 |
| `PLAYWRIGHT_CHANNEL=chrome npx playwright test` | 101건 통과 |

- 검증 대상 지문: `docs/`를 제외한 변경 파일 SHA-256 목록 해시 `409969604bfc0e80`.
- 런타임 확인: 배너 클릭으로 ZFN 구간에 이동한 뒤 배너가 화면 맨 위(0px)에 있고, 헤더가 바로 아래 붙으며, 구간 제목이 헤더 아래에 보임을 데스크톱·모바일에서 확인했다.
