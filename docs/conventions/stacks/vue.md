# Vue 규칙

> 조건부 적용: Vue 프로젝트에서 [공통 규칙](frontend-common.md)과 함께 항상 적용합니다. 적용 판단은 [스택 팩 안내](README.md#적용-판단)를 따릅니다.
> 에이전트는 코드를 작성하기 전에 이 문서를 읽고 모든 규칙을 그대로 적용합니다. 검사 상태와 관계없이 모든 규칙이 필수입니다.

## 적용 계약

- 구분: 프레임워크
- 선택 기술: Vue 3, `<script setup lang="ts">`, Composition API
- 적용 경로: `.vue`, `.ts` 프론트엔드 소스 (채택 시 실제 경로로 기입)
- 함께 적용할 컨벤션: [공통 원칙](../COMMON.md), [Vue·React 공통 규칙](frontend-common.md)
- 공식 문서 기준: [Vue 스타일 가이드](https://vuejs.org/style-guide/), [Vue 모범 사례](https://vuejs.org/guide/best-practices/production)(성능·접근성·보안 문서 포함),
  [vue-i18n](https://vue-i18n.intlify.dev/), [Vue Router](https://router.vuejs.org/), [Pinia](https://pinia.vuejs.org/),
  [TanStack Query Vue](https://tanstack.com/query/latest/docs/framework/vue/overview). 채택 시 버전과 확인일을 기록합니다.

## 공식 스타일 가이드

Vue 공식 스타일 가이드의 필수(Essential)·강력 권장(Strongly Recommended) 규칙을 지킵니다.
권장(Recommended) 규칙도 기본으로 따르고, 따르지 않을 때는 이유를 이 문서의 예외에 기록합니다.
리팩터링할 때도 같은 기준을 적용하되, 작업과 관계없는 파일을 일괄 변환하지 않습니다.

자주 확인할 항목:

- 컴포넌트 이름은 여러 단어로 짓고 SFC 파일명은 PascalCase를 사용합니다.
- props는 `defineProps<...>()`로 타입을 명시합니다.
- `v-for`에는 `key`를 지정하고, 같은 요소에 `v-if`와 `v-for`를 함께 쓰지 않습니다.
- 템플릿에는 단순한 표현식만 두고, 복잡한 계산은 `computed`로 옮깁니다.

## ESLint·Prettier 설정

[공통 규칙의 기본 도구](frontend-common.md#기본-도구-eslintprettier)에 더해 다음을 설정합니다.

| 도구 | 설정 |
|---|---|
| ESLint | `eslint-plugin-vue`의 `flat/recommended` (공식 스타일 가이드 규칙 검사) |
| ESLint | `@vue/eslint-config-typescript` (`.vue` 파일의 TypeScript 검사) |
| ESLint | `@vue/eslint-config-prettier`의 `skip-formatting` (Prettier와 겹치는 규칙 끄기) |
| ESLint | vue-i18n 도입 시 `@intlify/eslint-plugin-vue-i18n` |
| Prettier | `semi: false` |

## 규칙

| ID | 규칙 | 자동화 후보 |
|---|---|---|
| VUE-1 | 행 끝에 세미콜론을 쓰지 않습니다. | Prettier `semi: false` |
| VUE-2 | `<script setup>`은 아래 작성 순서를 따르고 파일 전체에서 한 번만 그룹화합니다. | 문서 전용 (코드 리뷰) |
| VUE-3 | 화면에 보이는 모든 문자열은 vue-i18n 메시지로 관리합니다. 템플릿과 스크립트에 문자열을 하드코딩하지 않습니다. | `@intlify/eslint-plugin-vue-i18n`의 `no-raw-text` |
| VUE-4 | 모든 라우팅은 Vue Router로 처리합니다. `location.href` 변경 등으로 앱 내부 이동을 구현하지 않습니다. | 문서 전용 |
| VUE-5 | 클라이언트 상태(여러 컴포넌트가 공유하는 UI·세션 상태)는 Pinia로 관리합니다. store는 setup store 문법으로 작성합니다. | 문서 전용 |
| VUE-6 | 서버 상태(API 조회 결과, 캐시, 재요청)는 TanStack Query(`@tanstack/vue-query`)로 관리합니다. 서버 데이터를 Pinia에 복사해 두지 않습니다. | 문서 전용 |
| VUE-7 | 직접 만든 composable은 같은 로직을 두 곳 이상에서 사용할 때만 추가합니다. 한 곳에서만 쓰는 로직은 해당 컴포넌트에 둡니다. | 문서 전용 (코드 리뷰) |

컴포넌트 안에서만 쓰는 지역 상태는 `ref`/`reactive`로 두고 Pinia로 옮기지 않습니다.

## `<script setup>` 작성 순서

1. import 구문
2. type 구문 (`type`, `interface`)
3. `defineProps`, `defineEmits`, `defineModel` 등 컴파일러 매크로
4. 컴포저블 선언 (`useI18n`, `useRoute`, `useQuery`, store 등)
5. 변수 선언 (`ref`, `reactive`, `computed`, 상수)
6. 함수 선언 (arrow function)
7. 와처 (`watch`, `watchEffect`)
8. 라이프사이클 훅 (`onMounted`, `onBeforeUnmount` 등)

3번 매크로는 type을 참조하고 컴포저블보다 먼저 props를 확정해야 하므로 type 다음에 둡니다.

한 컴포넌트에 목록 조회와 필터처럼 여러 논리 구성이 있어도, 논리 구성마다 1~8을 반복하지 않습니다.
모든 import를 맨 위에, 모든 변수를 변수 그룹에 모으는 식으로 파일 전체에서 한 번만 그룹화합니다.

```vue
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { fetchMemos } from '@/api/memos'

type MemoFilter = 'all' | 'pinned'

const props = defineProps<{ initialFilter: MemoFilter }>()

const { t } = useI18n()
const { data: memos } = useQuery({ queryKey: ['memos'], queryFn: fetchMemos })

const filter = ref<MemoFilter>(props.initialFilter)
const visibleMemos = computed(() =>
  filter.value === 'pinned' ? memos.value?.filter((memo) => memo.pinned) : memos.value
)

const changeFilter = (next: MemoFilter) => {
  filter.value = next
}

watch(filter, (next) => {
  document.title = t('memo.title', { filter: next })
})

onMounted(() => {
  document.title = t('memo.title', { filter: filter.value })
})
</script>
```

예시의 `@/api/memos`, 메시지 키는 설명용이며 실제 프로젝트에 존재한다고 가정하지 않습니다.

## 예외

| 규칙 ID | 허용 조건 | 적용 파일 | 이유 / 검증 | 재검토 조건 |
|---|---|---|---|---|
| 없음 | | | | |
