# Vue·React 공통 규칙

> 조건부 적용: Vue 또는 React 프로젝트에서 항상 적용합니다. 적용 판단은 [스택 팩 안내](README.md#적용-판단)를 따릅니다.
> 에이전트는 코드를 작성하기 전에 이 문서를 읽고 모든 규칙을 그대로 적용합니다. 검사 상태와 관계없이 모든 규칙이 필수입니다.
> 프레임워크별 규칙은 [vue.md](vue.md), [react.md](react.md)에 있으며 충돌 시 프레임워크별 문서를 우선합니다.

## 적용 계약

- 구분: 언어 / 스타일·UI 도구 / 아키텍처
- 선택 기술: JavaScript(ES6+), TypeScript, ESLint, Prettier, Tailwind CSS v4와 디자인 시스템 도구
- 적용 경로: 프론트엔드 소스 전체 (채택 시 실제 경로로 기입)
- 함께 적용할 컨벤션: [공통 원칙](../COMMON.md), 선택한 프레임워크의 팩
- 공식 문서 기준: [MDN JavaScript](https://developer.mozilla.org/ko/docs/Web/JavaScript),
  [TypeScript tsconfig](https://www.typescriptlang.org/tsconfig/), [ESLint](https://eslint.org/docs/latest/),
  [Prettier](https://prettier.io/docs/), [Tailwind CSS](https://tailwindcss.com/docs).
  채택 시 버전과 확인일을 기록합니다.

## 기본 도구: ESLint·Prettier

Vue·React 프로젝트는 ESLint와 Prettier를 항상 사용합니다. 프로젝트 초기화 task에서 함께 설치·설정하며 생략하지 않습니다.

- 역할을 나눕니다. Prettier는 포맷(세미콜론, 따옴표, 줄바꿈, 들여쓰기)을, ESLint는 코드 품질 규칙을 담당합니다.
- ESLint는 flat config(`eslint.config.*`)로 작성하고 `typescript-eslint`와 프레임워크 플러그인을 포함합니다.
- 포맷과 겹치는 ESLint 규칙은 `eslint-config-prettier` 계열 설정으로 끕니다. Prettier를 ESLint 규칙으로 실행하지 않고 별도 명령으로 실행합니다.
- 빌드 산출물과 dependency 폴더는 ESLint ignore와 `.prettierignore`에서 제외합니다.
- 검사 명령과 자동 수정 명령을 분리합니다. 검사 명령에는 `--fix`, `--write`를 넣지 않습니다.

| 용도 | 권장 script 이름 | 명령 | 검증 단계 |
|---|---|---|---|
| lint 검사 | `lint` | `eslint .` | 정적 검사 2단계 (검사 모드) |
| lint 자동 수정 | `lint:fix` | `eslint . --fix` | 정적 검사 전 준비 단계 |
| 포맷 검사 | `format:check` | `prettier --check .` | 추가 필수 검사 |
| 포맷 적용 | `format` | `prettier --write .` | 정적 검사 전 준비 단계 |

실제 script 이름과 명령은 [ARCHITECTURE.md](../../ARCHITECTURE.md)의 검증 명령 표에 기록합니다.
프레임워크별 플러그인과 Prettier 옵션은 [vue.md](vue.md), [react.md](react.md)를 따릅니다.

## 규칙

ESLint·Prettier로 검사할 수 있는 규칙은 `자동화 예정`, 나머지는 `문서 전용`으로 시작합니다.
초기화 task에서 아래 자동화 후보를 설정하고 정상/위반 사례 결과를 확인하면 `자동 검사 확인`으로 갱신합니다.

| ID | 규칙 | 자동화 후보 |
|---|---|---|
| FE-1 | ES6+ 문법을 사용합니다. `var` 대신 `const`/`let`, 문자열 결합 대신 template literal, module `import`/`export`를 씁니다. | ESLint `no-var`, `prefer-const`, `prefer-template` |
| FE-2 | 함수는 모두 arrow function으로 작성합니다. 컴포넌트, 이벤트 핸들러, 유틸리티, 콜백을 포함합니다. `function` 선언과 `function` 표현식은 쓰지 않습니다. | ESLint `func-style` (`expression`), `prefer-arrow-callback` |
| FE-3 | TypeScript `strict`를 켜고 타입 검사 오류를 남기지 않습니다. | `tsconfig.json`의 `"strict": true`, typecheck 명령 |
| FE-4 | `any`를 사용하지 않습니다. 형태를 모르는 값은 `unknown`으로 받고 type guard나 schema 검증으로 좁힙니다. 암묵적 `any`도 허용하지 않습니다. | `@typescript-eslint/no-explicit-any`, `noImplicitAny`(strict에 포함) |
| FE-5 | HTTP 요청은 내장 `fetch`를 우선 사용합니다. 업로드 진행률 등 내장 API로 해결할 수 없는 요구가 확인될 때만 axios 같은 패키지를 추가하고 ADR에 이유를 남깁니다. | 문서 전용 (의존성 추가 리뷰) |
| FE-6 | `fetch`는 HTTP 오류 상태에서 reject하지 않습니다. `response.ok`를 확인해 실패를 오류로 변환한 뒤 서버 상태 라이브러리에 전달합니다. | 문서 전용 (테스트로 실패 응답 확인) |
| FE-7 | 컴포넌트와 페이지는 단일 책임 원칙(SRP)과 관심사의 분리를 기준으로 설계합니다. 한 파일에 비즈니스 로직과 UI 책임이 몰리지 않게 나누되, 재사용 지점이나 책임 경계가 없는 세분화와 추상화는 하지 않습니다. | 문서 전용 (코드 리뷰) |
| FE-8 | 파일 안의 선언 순서는 프레임워크 팩이 정한 순서를 따르고, 파일 전체에서 한 번만 그룹화합니다. 한 파일에 여러 논리 구성이 있어도 논리 구성마다 순서를 반복하지 않습니다. | 문서 전용 (코드 리뷰) |

FE-2 예시:

```ts
// 권장
const formatPrice = (value: number): string => `${value.toLocaleString()}원`

// 위반
function formatPrice(value: number): string {
  return `${value.toLocaleString()}원`
}
```

세미콜론 표기는 프레임워크별로 다릅니다. 위 예시는 Vue 팩 기준이며 React 팩에서는 행 끝에 세미콜론을 붙입니다.

FE-7 판단 기준:

- 분리할 때: 한 컴포넌트가 데이터 조회, 상태 변경 규칙, 여러 화면 영역의 렌더링을 함께 담당할 때.
- 분리하지 않을 때: 한 곳에서만 쓰이고 독립된 책임이 없는 작은 마크업 조각, 이름만 바꿔 감싸는 wrapper.
- 기능적 응집도를 우선합니다. 함께 바뀌는 코드는 가까이 두고, 따로 바뀌는 코드는 나눕니다.

## 디자인 시스템

UI가 있는 프로젝트는 아래 도구를 기본으로 사용합니다. 버전과 설치 명령은 채택 시점의 공식 문서로 확인합니다.

| 구성 요소 | React | Vue |
|---|---|---|
| CSS 프레임워크 | Tailwind CSS v4 | Tailwind CSS v4 |
| UI 컴포넌트 기반 | shadcn/ui | shadcn-vue |
| Headless UI | Radix UI / Base UI | Reka UI |
| 아이콘 | Lucide React | Lucide Vue (`@lucide/vue`) |
| 스타일 변형 | CVA / tailwind-variants | tailwind-variants |
| 디자인 토큰 | CSS Variables | CSS Variables |
| 컴포넌트 문서화 | Storybook | Storybook |
| 접근성 검증 | axe-core | axe-core |

- 디자인 토큰은 CSS Variables로 정의하고 Tailwind v4의 `@theme`에 연결합니다. 색상·간격 값을 컴포넌트에 직접 쓰지 않습니다.
- 새 UI 요소는 shadcn 계열 컴포넌트와 Headless UI를 먼저 확인한 뒤 만듭니다.
- 컴포넌트의 시각적 변형(크기, 상태 등)은 스타일 변형 도구로 정의하고, 조건부 class 문자열을 흩어 쓰지 않습니다.
- React에서 Radix UI/Base UI, CVA/tailwind-variants는 각각 하나를 프로젝트 단위로 선택해 ADR에 기록합니다. 같은 역할의 도구를 섞어 쓰지 않습니다.
- 공용 컴포넌트는 Storybook story를 함께 작성하고, axe-core 검사를 런타임 체크리스트나 테스트에 포함합니다.
