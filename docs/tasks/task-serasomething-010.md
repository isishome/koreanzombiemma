# task-serasomething-010

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/router.ts`, `app/App.vue`, `app/SiteContent.vue`, `app/event.ts`, `app/components/EventBanner.vue`, `app/event-messages.ts`, `app/locales/*.json`, `scripts/build-section-pages.mjs`, `tests/browser/editorial.spec.js`, `tests/browser/site.spec.js`, `docs/PROJECT.md`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit, 푸시와 임시 배포 갱신
- 커밋 상태: 대기

## 원인

상단 메뉴(`App.vue`의 `mainLinks`), 드로어 메뉴(`router.ts`의 `sections`), 본문 배치(`SiteContent.vue`)가 각각 순서를 따로 가졌다. 시안 A 개편에서 본문만 수강생 동선으로 바꾸고 메뉴는 1차 이관 범위("기존 메뉴 순서 유지")에 따라 두어 어긋났다. 코리안 좀비 구간(`legacy`)은 어느 메뉴에도 없었고, ZFN은 대회 기간에만 히어로 아래로 올라가 고정된 메뉴와 맞지 않았다.

## 수정

- 순서의 원본을 `router.ts`의 `sections`(프로그램 · 일정표 · 트레이너 · 체육관 · 코리안 좀비 · ZFN · 미디어 · 오시는길)로 두고 드로어와 모바일 헤더의 현재 구간 이름이 이를 쓴다. 상단 메뉴는 그중 프로그램 · 일정표 · 트레이너 · 체육관 · ZFN만 보여 준다. 본문도 같은 순서다.
- 대회 기간 판단을 `app/event.ts`의 `useUpcomingEvent`로 옮겨 배너와 대회 구간이 함께 쓴다.
- ZFN은 대회 기간에도 본문 6번째에 두고, 대신 경기일이 끝날 때까지 상단 메뉴 위에 배너(`EventBanner.vue`)를 둔다. 남은 일수, 대회명, 날짜·장소를 보여 주고 대회 구간으로 연결한다. 닫으면 대회별 쿠키(`kz.zfn.<경기일>`)로 대회가 끝날 때까지 숨긴다.
- `legacy` 섹션 직접 주소용 정적 진입 HTML을 만든다.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck` / `npm run lint` / `npm test` / `npm run format:check` | 통과 |
| `npm run build` | 통과, `dist/legacy/index.html` 생성 확인 |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 101건 통과(배너 이동·닫기·재방문, 메뉴와 본문 순서 일치 추가) |

- 검증 대상 지문: `docs/`를 제외한 변경 파일 SHA-256 목록 해시 `bd04b2042231608b`.
- 런타임 확인: 1440·1024·390·1920px에서 배너가 상단 메뉴 위에 있고 1024px에서도 상단 메뉴가 한 줄에 들어감을 캡처로 확인했다.

## 추가 수정

- 상단 메뉴가 스크롤 후 왼쪽으로 붙던 결함: 스크롤로 현재 구간이 정해지면 헤더에 구간 이름 요소가 생기고, `.site-title:has(+ .header-section)` 규칙이 넓은 화면에서도 로고의 오른쪽 자동 여백을 없앴다(이름은 넓은 화면에서 숨겨져 있다). 이 규칙을 모바일 폭(63.99rem 이하)에서만 적용하도록 옮기고, 스크롤 전후 메뉴 위치가 같은지 테스트에 추가했다.
- 구간 구분: 순서가 바뀌어 첫 화면과 프로그램이 같은 어두운 바탕으로 이어졌다. 프로그램·트레이너·코리안 좀비는 밝은 바탕, 일정표·체육관·ZFN·오시는길은 어두운 바탕으로 다시 배정했다.
- 재검증: typecheck, lint, test, format:check, build, test:e2e(101) 통과. 1440·390px 전체 스크롤 캡처로 바탕 교차와 메뉴 위치를 확인했다.
