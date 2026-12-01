# React 규칙

> 조건부 적용: React 프로젝트에서 [공통 규칙](frontend-common.md)과 함께 항상 적용합니다. 적용 판단은 [스택 팩 안내](README.md#적용-판단)를 따릅니다.
> 에이전트는 코드를 작성하기 전에 이 문서를 읽고 모든 규칙을 그대로 적용합니다. 검사 상태와 관계없이 모든 규칙이 필수입니다.

## 적용 계약

- 구분: 라이브러리
- 선택 기술: React (함수 컴포넌트와 Hook), TypeScript(`.tsx`)
- 적용 경로: `.tsx`, `.ts` 프론트엔드 소스 (채택 시 실제 경로로 기입)
- 함께 적용할 컨벤션: [공통 원칙](../COMMON.md), [Vue·React 공통 규칙](frontend-common.md)
- 공식 문서 기준: [React 공식 문서](https://react.dev/learn), [Rules of React](https://react.dev/reference/rules),
  [react-i18next](https://react.i18next.com/), [React Router](https://reactrouter.com/), [TanStack Router](https://tanstack.com/router/latest),
  [Zustand](https://zustand.docs.pmnd.rs/), [TanStack Query React](https://tanstack.com/query/latest/docs/framework/react/overview).
  채택 시 버전과 확인일을 기록합니다.

## 공식 가이드

React 공식 문서의 Rules of React와 권장 사항을 지킵니다. 리팩터링할 때도 같은 기준을 적용하되,
작업과 관계없는 파일을 일괄 변환하지 않습니다.

자주 확인할 항목:

- 컴포넌트와 Hook은 순수하게 유지하고, 렌더링 중에 외부 값을 변경하지 않습니다.
- Hook은 컴포넌트나 커스텀 Hook의 최상위에서만 호출하고 조건문·반복문 안에서 호출하지 않습니다.
- props나 state로 계산할 수 있는 값은 state나 effect로 동기화하지 않고 렌더링 중에 계산합니다.
- effect는 외부 시스템과 동기화할 때만 사용하고 정리(cleanup) 함수를 함께 작성합니다.
- 목록 렌더링에는 안정적인 `key`를 지정합니다. 배열 index는 순서가 바뀌지 않는 목록에만 사용합니다.

## ESLint·Prettier 설정

[공통 규칙의 기본 도구](frontend-common.md#기본-도구-eslintprettier)에 더해 다음을 설정합니다.

| 도구 | 설정 |
|---|---|
| ESLint | `typescript-eslint`의 recommended 설정 |
| ESLint | `eslint-plugin-react-hooks` (Hook 규칙 검사) |
| ESLint | `eslint-config-prettier` (Prettier와 겹치는 규칙 끄기) |
| ESLint | react-i18next 도입 시 `eslint-plugin-i18next` |
| Prettier | `semi: true` |

## 규칙

| ID | 규칙 | 자동화 후보 |
|---|---|---|
| REACT-1 | 행 끝에 세미콜론을 반드시 씁니다. | Prettier `semi: true` |
| REACT-2 | 컴포넌트는 아래 작성 순서를 따르고 파일 전체에서 한 번만 그룹화합니다. | 문서 전용 (코드 리뷰) |
| REACT-3 | Hook 규칙을 지킵니다. | `eslint-plugin-react-hooks`의 `rules-of-hooks`, `exhaustive-deps` |
| REACT-4 | 화면에 보이는 모든 문자열은 react-i18next 메시지로 관리합니다. JSX에 문자열을 하드코딩하지 않습니다. | `eslint-plugin-i18next`의 `no-literal-string` |
| REACT-5 | 모든 라우팅은 React Router 또는 TanStack Router로 처리합니다. 둘 중 하나를 프로젝트 단위로 선택해 ADR에 기록하고 섞어 쓰지 않습니다. | 문서 전용 |
| REACT-6 | 클라이언트 상태(여러 컴포넌트가 공유하는 UI·세션 상태)는 Zustand로 관리합니다. 컴포넌트는 selector로 필요한 값만 구독합니다. | 문서 전용 |
| REACT-7 | 서버 상태(API 조회 결과, 캐시, 재요청)는 TanStack Query로 관리합니다. 서버 데이터를 Zustand에 복사해 두지 않습니다. | 문서 전용 |
| REACT-8 | 직접 만든 커스텀 Hook은 같은 로직을 두 곳 이상에서 사용할 때만 추가합니다. 한 곳에서만 쓰는 로직은 해당 컴포넌트에 둡니다. | 문서 전용 (코드 리뷰) |

컴포넌트 안에서만 쓰는 지역 상태는 `useState`로 두고 Zustand로 옮기지 않습니다.

## 컴포넌트 작성 순서

파일 수준:

1. import 구문
2. type 구문 (`type`, `interface`, props 타입)
3. 컴포넌트 선언 (arrow function)과 `export`

컴포넌트 본문:

1. 라이브러리·커스텀 Hook 호출 (`useTranslation`, `useNavigate`, `useQuery`, store 등)
2. 상태 선언 (`useState`, `useRef` 등)
3. 파생 값 (렌더링 중 계산하는 변수, 필요한 경우 `useMemo`)
4. 함수 선언 (이벤트 핸들러 등 arrow function)
5. effect (`useEffect`, `useLayoutEffect`)
6. JSX 반환

한 컴포넌트에 목록 조회와 필터처럼 여러 논리 구성이 있어도, 논리 구성마다 위 순서를 반복하지 않습니다.
모든 Hook 호출을 Hook 그룹에, 모든 핸들러를 함수 그룹에 모으는 식으로 컴포넌트 전체에서 한 번만 그룹화합니다.
모든 Hook은 최상위에서 조건 없이 호출되므로 이 순서는 Hook 규칙과 충돌하지 않습니다.

```tsx
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { fetchMemos } from '@/api/memos';

type MemoFilter = 'all' | 'pinned';

type MemoListProps = {
  initialFilter: MemoFilter;
};

export const MemoList = ({ initialFilter }: MemoListProps) => {
  const { t } = useTranslation();
  const { data: memos = [] } = useQuery({ queryKey: ['memos'], queryFn: fetchMemos });

  const [filter, setFilter] = useState<MemoFilter>(initialFilter);

  const visibleMemos = filter === 'pinned' ? memos.filter((memo) => memo.pinned) : memos;

  const changeFilter = (next: MemoFilter) => {
    setFilter(next);
  };

  useEffect(() => {
    document.title = t('memo.title', { filter });
  }, [filter, t]);

  return (
    <section>
      <button type="button" onClick={() => changeFilter('pinned')}>
        {t('memo.showPinned')}
      </button>
      <ul>
        {visibleMemos.map((memo) => (
          <li key={memo.id}>{memo.title}</li>
        ))}
      </ul>
    </section>
  );
};
```

예시의 `@/api/memos`, 메시지 키는 설명용이며 실제 프로젝트에 존재한다고 가정하지 않습니다.

## 예외

| 규칙 ID | 허용 조건 | 적용 파일 | 이유 / 검증 | 재검토 조건 |
|---|---|---|---|---|
| 없음 | | | | |
