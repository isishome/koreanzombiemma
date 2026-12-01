# Claude 추가 규칙

처음에는 이 폴더가 비어 있어도 됩니다.

공통 규칙은 `AGENTS.md`에 둡니다. 특정 영역에서만 적용되는 규칙이 생길 때 파일을 추가합니다.
코딩 컨벤션의 원본과 적용 목록은 [docs/conventions/](../../docs/conventions/README.md)에 둡니다.
이 폴더에 연결할 때는 활성 문서의 경로와 적용 범위를 안내하고 본문을 복제하지 않습니다.
미선택 기술·제품 템플릿을 이 폴더로 일괄 복사하지 않습니다.
Claude Code는 이 폴더의 Markdown을 규칙으로 발견하므로 이 안내도 짧게 유지합니다.
Codex에는 자동 적용된다고 가정하지 말고 공통 지침이나 해당 영역의 `AGENTS.md`에서 참조합니다.

예시:

```text
.claude/rules/
├── frontend.md
├── backend.md
├── database.md
└── testing.md
```

## 언제 규칙으로 추가할까?

다음 중 하나라면 규칙 추가를 고려합니다.

- Claude가 같은 실수를 반복한다.
- 팀원이 매번 같은 주의사항을 설명한다.
- 특정 디렉터리에서 반드시 지켜야 하는 패턴이 있다.
- 코드 리뷰에서 같은 피드백이 반복된다.

## 작성 원칙

나쁜 예:

```text
깨끗한 코드를 작성한다.
최대한 좋은 방식으로 구현한다.
```

좋은 예:

```text
새 helper를 만들기 전에 기존 helper를 검색한다.
이미 배포된 migration 파일은 수정하지 않는다.
API behavior가 변경되면 integration test를 추가한다.
```

규칙은 가능하면 관찰 가능하고 검증 가능한 문장으로 작성합니다.

Claude 전용 영역 규칙은 필요한 경우 `paths` frontmatter로 범위를 제한합니다.
도구별 로딩 차이는 [운영 가이드](../../docs/HARNESS.md)를 참고합니다.
