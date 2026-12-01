# task-serasomething-005

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/BrandHero.vue`, `app/i18n.ts`, `app/styles.css`, `tests/browser/hero.spec.js`, `package.json`, `package-lock.json`, 관련 문서
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit
- 커밋 상태: 대기

## 목표

1. 첫 화면 수상 경력 띠가 WCAG 2.2.2(일시 정지, 정지, 숨기기)를 충족하도록 누구나 쓸 수 있는 정지·재생 수단을 둔다.
2. `npm audit`의 moderate 취약점 3건을 조사하고 호환성을 깨지 않는 방법으로 해소한다.

## 요구사항

- 띠 앞에 키보드·터치로 쓸 수 있는 정지/재생 버튼을 둔다. 멈춘 자리에서 다시 흐른다. 이름은 두 언어 메시지로 관리한다.
- 마우스 올림 정지는 유지한다. 모션 감소 환경에서는 띠가 흐르지 않으므로 버튼을 숨긴다.
- 취약점: `@intlify/eslint-plugin-vue-i18n`(개발 의존성)이 끌어오는 `glob` 10.x와 그 하위 `minimatch` 9.x가 대상이다. 플러그인 최신판(4.5.1)도 `glob ^10.3.3`을 요구하므로 npm `overrides`로 이 플러그인의 `glob`만 올린다.

## 완료 조건

- 버튼 동작과 모션 감소 처리가 브라우저 테스트로 확인된다.
- `npm audit`에서 취약점이 0건이고, lint가 정상 동작하며 `no-raw-text` 규칙이 위반을 잡는다.
- typecheck → lint → test → format:check → build → test:e2e가 통과하고 검증 최신성이 확인된다.

## 런타임 검증

필요하다. 첫 화면 조작이 추가되고 개발 도구 의존성이 바뀐다.

| 사전 상태 | 실행 | 기대 결과 |
| --- | --- | --- |
| 데스크톱·모바일 첫 화면 | 정지 버튼을 키보드·터치로 누른다 | 띠가 멈추고 버튼 이름이 재생으로 바뀐다. 다시 누르면 이어서 흐른다 |
| 모션 감소 | 첫 화면 진입 | 버튼이 없고 경력이 줄바꿈되어 모두 보인다 |
| 의존성 변경 후 | lint에 원문 문자열이 든 Vue 파일을 넣는다 | `no-raw-text` 오류가 보고된다 |

## 진행 기록

- 조사: 취약 범위는 `glob` >=9.0.0 <13.0.7([GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)), `minimatch` >=7.0.0 <11.0.1([GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)). npm이 제안한 `audit fix --force`는 플러그인을 2.0.0으로 내리는 호환성 깨짐 변경이라 쓰지 않는다.
- `glob 13.0.7`은 `minimatch ^10`을 써서 여전히 취약 범위다. `glob 15.0.0`은 2026-11-30 배포로 너무 최근이다. `glob` 14.x(isaacs 관리)는 `minimatch ^11.0.0`을 쓰고, 플러그인이 쓰는 `globSync`·`sync`와 `ignore.ignored` 옵션을 그대로 제공한다. 배포 후 2주가 지난 `14.0.6`(2026-11-12)으로 정확히 고정한다. 라이선스는 BlueOak-1.0.0(허용형)이며 배포물에 포함되지 않는 개발 도구다.
- 정지 버튼: 띠 왼쪽에 아이콘 버튼을 두고 `data-paused`로 애니메이션을 멈춘다. 버튼이 띠 안에 있어 포커스 시 정지 규칙과 충돌하므로, 마우스 올림 정지는 경력 목록 영역에만 둔다.
- 검증 중 발견한 결함 1: 메뉴 이동의 브라우저 기본 부드러운 스크롤이 뒤로 가기 후에도 이어져 복원 위치를 덮었다(이전 task에서 도입, 모바일에서 3회 중 2회 재현). `requestAnimationFrame`으로 직접 스크롤하고 뒤로 가기·다른 이동·휠·터치·키 입력·외부 스크롤에서 멈추도록 `app/router.ts`를 고쳤다.
- 검증 중 발견한 결함 2: 띠의 `overflow`를 안쪽으로 옮기자 한 줄 목록 폭(약 7,000px)만큼 히어로 격자가 넓어져 왼쪽 문구가 화면 밖으로 밀렸다. 격자 열을 `minmax(0, 1fr)`로 묶고 회귀 테스트를 추가했다.
- 띠를 본문과 같은 좌우 여백 안에 두고 양 끝을 흐리게 했다.
- 동시에 진행 중인 task-006(트레이너 사진)의 미완성 변경이 작업 트리에 있어, 마지막 커밋에 이 task 변경만 얹은 격리 작업 트리에서 검증했다.

## 검증 결과

| 명령 (격리 작업 트리) | 결과 |
| --- | --- |
| `npm run typecheck` | 통과 |
| `npm run lint` (검사 모드) | 통과, 원문 문자열 위반 시 `no-raw-text` 오류 보고 확인 |
| `npm test` | 2건 통과 |
| `npm run format:check` | 통과 |
| `npm audit` | 취약점 0건 |
| `npm run build` | 통과 |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 데스크톱·모바일 90건 통과 |

- 검증 대상 지문: 이 task가 바꾼 7개 파일(`app/BrandHero.vue`, `app/i18n.ts`, `app/router.ts`, `app/styles.css`, `tests/browser/hero.spec.js`, `package.json`, `package-lock.json`)의 SHA-256 목록 해시 `09e93d034259af00`. 격리 작업 트리와 실제 작업 트리가 같다.
- 런타임 확인: 1440·390px 첫 화면에서 문구·정지 버튼·띠 위치와 좌우 여백을 캡처로 확인했다.
