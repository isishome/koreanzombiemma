# 프론트엔드 스택 팩

Vue 또는 React 프로젝트에서 에이전트가 코드를 작성할 때 항상 적용하는 컨벤션 묶음입니다.
[기술별 템플릿](../../../templates/conventions/TECHNOLOGY.md)처럼 TODO를 채우는 양식이 아니라, 결정이 끝난 규칙을 담고 있습니다.
[적용 목록](../README.md)에 조건부 적용으로 등록되어 있으므로 별도 복사나 등록 없이 조건에 맞으면 적용됩니다.

## 구성

| 문서 | 적용 대상 | 내용 |
|---|---|---|
| [frontend-common.md](frontend-common.md) | Vue·React 프로젝트 공통 | ESLint·Prettier, 문법, TypeScript, 요청 방식, 컴포넌트 책임, 디자인 시스템 |
| [vue.md](vue.md) | Vue 프로젝트 | `<script setup>` 작성 순서, 세미콜론 금지, 필수 라이브러리 |
| [react.md](react.md) | React 프로젝트 | 컴포넌트 작성 순서, 세미콜론 필수, 필수 라이브러리 |

Vue 프로젝트는 `frontend-common.md` + `vue.md`, React 프로젝트는 `frontend-common.md` + `react.md`를 함께 적용합니다.
두 팩의 규칙이 충돌하면 프레임워크별 문서(`vue.md`, `react.md`)를 우선합니다.

## 적용 판단

에이전트는 코딩 작업을 시작할 때 아래 순서로 프레임워크를 확인하고 해당 팩을 읽습니다.

1. 변경 경로에 가장 가까운 `package.json`의 `dependencies`에 `vue` 또는 `react`가 있는지 확인합니다.
2. `package.json`이 아직 없으면 [ARCHITECTURE.md](../../ARCHITECTURE.md)의 Frontend 기술 스택에 확정된 선택을 따릅니다.
3. 둘 다 없거나 미정이면 팩을 적용하지 않고, 프레임워크 선택이 필요하다고 보고합니다.
4. 모노레포에서 Vue와 React 앱이 함께 있으면 변경하는 앱의 경로 기준으로 판단합니다.

## 프로젝트 초기화 시 할 일

1. [기술 선택](../../TECH_SELECTION.md)에서 Vue 또는 React를 확정하고 ADR에 기록합니다.
   React Router/TanStack Router처럼 팩이 후보 두 개를 제시한 항목은 하나를 골라 함께 기록합니다.
2. ESLint·Prettier를 설정하고 검사·자동 수정 명령을 ARCHITECTURE의 검증 명령 표에 등록합니다.
3. 채택한 버전에 맞게 팩의 공식 문서 링크와 확인일을 갱신합니다. 버전이 바뀌어 동작이 달라진 규칙은 함께 고칩니다.
4. 각 규칙의 검사 상태를 실제 설정에 맞게 갱신합니다. lint·formatter 설정과 정상/위반 사례를 확인하기 전에는 `자동 검사 확인`으로 표기하지 않습니다.

팩에 적힌 라이브러리는 해당 기능이 처음 필요해지는 시점에 설치하는 기본 선택입니다.
예를 들어 UI 문자열을 처음 추가할 때 i18n을 함께 도입하며, 문자열을 하드코딩한 뒤 나중에 옮기지 않습니다.
아직 쓰지 않는 기능의 패키지를 미리 설치하지 않습니다.
프로젝트 제약으로 다른 선택이 필요하면 ADR에 이유를 남기고 팩 문서의 해당 행을 수정합니다.
