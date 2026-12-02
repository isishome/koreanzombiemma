# task-serasomething-012

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `docs/reviews/`, `README.md`, `docs/tasks/task-migration-001.md`
- 적용 컨벤션: `docs/conventions/COMMON.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit
- 커밋 상태: 완료

## 목표

저장소 전체에서 쓰지 않거나 현재 화면과 맞지 않는 파일을 정리한다.

## 조사 결과

- `app/`, `public/`, `scripts/`, `tests/`의 모든 파일은 코드·데이터·설정에서 참조된다. SNS 아이콘(`images/*-brands.svg`)은 `App.vue`에서 이름을 조합해 쓰고, `public/licenses/`는 배포본의 서체 라이선스 고지다.
- 스타터 안내·프롬프트·하네스 검사기·템플릿은 에이전트 지침이 참조하므로 유지한다.

## 정리한 파일

- `docs/reviews/2026-09-19-harness-review.md`: 코드가 없던 스타터 시점의 검토 문서로 참조처가 없다.
- `docs/reviews/renewal/measurement.md`, `docs/reviews/interaction/verification.md`: 현재 디자인 이전 화면의 측정·검증 기록이고 캡처도 이미 정리됐다. 연결하던 문서에는 원본이 남은 커밋을 적었다.
- 추적하지 않는 로컬 생성물 `logs/`, `test-results/`, `dist/`.

## 런타임 검증

불필요하다. 문서만 바뀌고 앱 코드·자산은 그대로다.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `pwsh -NoProfile -File scripts/Verify-Starter.ps1` | 통과(Markdown 44개, 상대 링크 정상) |
