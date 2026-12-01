# Korean Zombie MMA

코리안좀비 MMA의 수업·팀·입관 상담과 ZFN 공식 일정을 한국어와 영어로 안내하는 Vue 정적 웹사이트입니다.

## 로컬 실행

저장소 루트에서 Node.js 24.22.3과 npm 11.19.1을 사용합니다.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소로 접속합니다. Vue 컴포넌트를 편집할 때는 VS Code의 Vue - Official 확장을 사용할 수 있습니다.

## 빌드와 미리보기

```sh
npm run build
npm run preview
```

개발 주소의 기준 경로는 `/`이고, 빌드 결과를 확인할 경로는 `/koreanzombiemma/`입니다. 호스팅할 파일은 `dist/`에 생성됩니다. 빌드는 기존 섹션 주소와 ZFN·미디어 주소에 디렉터리 인덱스를 생성합니다. 정적 서버에서 이 디렉터리의 `index.html`을 제공하거나 SPA 재작성을 설정합니다.

공용 상세 대화상자는 `npm run storybook`으로 볼 수 있습니다. `npm run build-storybook`은 컴포넌트 미리보기를 `storybook-static/`에 생성합니다.

## 프로젝트 문서

디자인 지시의 위치는 `prompts/DESIGN.md`입니다. [개편 기록](docs/reviews/site-renewal.md)에서 화면 구성과 공식 정보 출처를, [성능 및 화면 비교](docs/reviews/renewal/measurement.md)에서 1차 개편 전후 결과를, [진입 화면과 인터랙션 검증](docs/reviews/interaction/verification.md)에서 최신 화면과 측정 결과를 확인합니다.

| 문서 | 내용 |
| --- | --- |
| [제품 정의](docs/PROJECT.md) | 방문자가 이용하는 콘텐츠와 주요 동작 |
| [아키텍처](docs/ARCHITECTURE.md) · [기술 결정](docs/decisions/001-vue-migration.md) | 앱과 콘텐츠 경로, 빌드·검증·배포 계약 |
| [작업 기록](docs/tasks/task-migration-001.md) | 1차 이관의 완료 기준, 확인 결과와 재개 지점 |
| [컨벤션](docs/conventions/README.md) · [공통 지침](AGENTS.md) | 활성 Vue 규칙과 변경 시 확인할 사항 |
| [스타터 사용 가이드](docs/START_NEW_PROJECT.md) · [하네스 운영](docs/HARNESS.md) | 초기화 절차, 프롬프트, 템플릿과 검사기 사용법 |
