# task-serasomething-007

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/BrandHero.vue`, `app/index.html`, `app/i18n.ts`, `app/styles.css`, `tests/browser/hero.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit, 이후 임시 배포
- 커밋 상태: 대기

## 목표

첫 화면에서 문구가 왼쪽 위에 작게 몰리고 아래가 비어 무게가 오른쪽 사진으로 쏠리는 문제를 고친다. 이후 GitHub Pages로 임시 배포한다.

## 요구사항

- 인사말 아래에 핵심 기록 세 가지를 큰 숫자로 둔다. 수치는 `public/data/awards.json`의 문구에 있는 것만 쓴다: 17-7-0(프로 전적), 7초(2011년 UFC 역대 최단 KO승), 3위(UFC 페더급 랭킹).
- 인사말을 키워 사진과 균형을 맞추고, 문구 묶음이 사진 높이의 가운데에 오게 한다.
- 정적 HTML(사전 렌더)에도 같은 내용을 둔다.

## 완료 조건

- 1440·390px에서 왼쪽 문구 묶음이 사진과 균형을 이루고 문구가 얼굴을 가리지 않는다.
- typecheck → lint → test → format:check → build → test:e2e가 통과하고 검증 최신성이 확인된다.

## 런타임 검증

필요하다. 첫 화면 배치가 바뀐다. 1440·1024·390px 캡처로 문구·기록·사진·띠의 겹침과 가로 넘침을 확인한다.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck` / `npm run lint` / `npm test` / `npm run format:check` | 통과 |
| `npm run build` | 통과 |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 데스크톱·모바일 96건 통과 |

- 검증 대상 지문: `docs/`를 제외한 변경 파일 SHA-256 목록 해시 `f7eaa9c0c71fa097`.
- 런타임 확인: 1440·1024·390px 캡처에서 인사말·기록·버튼이 얼굴과 겹치지 않고, 세 기록이 같은 간격으로 정렬되며 가로 넘침이 0px임을 확인했다.

## 추가 수정

- 문구 아래가 아니라 화면 왼쪽 3분의 1이 사진 없는 검은 바탕이라 무게가 오른쪽으로 쏠린다는 지적을 받았다. 사진을 키우면 얼굴이 다시 과하게 확대되므로, 같은 사진(`top_400.webp`)을 크게 흐리고 어둡게 해 넓은 화면의 히어로 전체 바탕에 깔고 아래쪽은 다음 구간으로 녹였다. 선명한 사진의 크기와 위치는 그대로다.
- 재검증: typecheck, lint, test, format:check, build, test:e2e(96) 통과. 1440·1024·390px 캡처로 문구 대비와 가로 넘침 0px을 확인했다.
- 아카이브 영상이 표지 사진 아래의 작은 글자 버튼뿐이라 영상인지 알기 어려웠다. 표지 가운데에 큰 재생 표시를 두고(마우스 클릭 보조, 화면 낭독기에는 숨김), 영상 아래 같은 자리의 한 버튼이 "아카이브 영상 재생"과 "사진으로 돌아가기"를 오간다. 영상이 끝나면 표지 사진으로 돌아간다. 일시정지는 장면을 멈춰 보는 동작이라 사진으로 바꾸지 않는다.
- 재검증: typecheck, lint, test, format:check, build, test:e2e(96) 통과. 표지·재생 중 상태를 캡처로 확인했다.
