---
name: harness-readiness
description: Review initialization readiness of an agentic harness starter or a project adopting it. Use for setup audits of project instructions, product scope, environment and verification contracts; not for ordinary feature implementation or general code review.
---

# 초기화 준비 상태 점검

프로젝트 루트를 먼저 확인한다. 아래 경로는 스킬 설치 위치가 아닌 프로젝트 루트 기준이다.
이 검토 요청만으로 제품 코드나 설정을 변경하지 않는다. 사용자가 개선 구현까지 요청했다면
그 범위에서 검토 후 수정할 수 있다.

읽을 자료는 `AGENTS.md`, 존재하는 `CLAUDE.md`, `docs/PROJECT.md`,
`docs/ARCHITECTURE.md`, 현재 요청에 해당하는 task다. 누락된 파일은 숨기지 않는다.
문서의 명령을 검증할 때 실제 패키지 설정이나 스크립트와 대조한다.

다음을 구분하여 평가한다.

- 스타터 구조 결함: import나 링크 대상 부재, 공통 지침 충돌.
- 채택 프로젝트의 미결정 사항: 제품 범위, 환경, 실제 검증 명령. 템플릿 TODO는
  스타터 자체의 오류가 아니지만 해당 결정을 필요로 하는 구현의 준비 완료를 의미하지 않는다.
- 선택적 확장: 스킬, Hook, MCP, 병렬 작업. 첫 작업에 필요하지 않으면 차단 사유로 삼지 않는다.

실제로 실행 가능한 설치·검증 절차, 관찰 가능한 완료 조건, 작업 재개 정보를 확인한다.
예시 명령을 실행 가능한 명령으로 취급하거나 기술 스택을 임의로 채우지 않는다.
실행하지 않은 명령은 미실행으로 표시한다. 문서 구조 검사 통과와 제품 준비 완료를 구분한다.

결과에는 우선순위, 근거 파일/위치, 영향, 가장 작은 개선안을 포함한다.
준비 여부는 첫 작업에 필요한 항목을 기준으로 판단하고 미확인 사항을 명시한다.
사용자 선택이 필요한 결정과 바로 고칠 수 있는 문서 결함을 구분한다.
