# task-serasomething-009

- 상태: done
- 작성자: serasomething
- 갱신일: 2026-12-02
- 작업 범위 / 소유 파일: `app/styles.css`, `app/App.vue`, `app/SiteContent.vue`, `app/components/ClassSchedule.vue`, `app/components/EventMedia.vue`, `app/components/GymContact.vue`, `app/components/SiteGallery.vue`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `docs/conventions/stacks/frontend-common.md`, `docs/conventions/stacks/vue.md`
- 관련 결정: 없음
- 커밋 처리: 검증 후 로컬 commit, 푸시와 임시 배포 갱신
- 커밋 상태: 대기

## 목표

1. 첫 화면 가로 흐름을 왼쪽 끝 어두움 → 문구 뒤 조명 → 사진 → 오른쪽 끝 어두움으로 만든다.
2. 모바일에서 구간 구분이 약하고 한 구간이 한 화면을 크게 넘는 문제를 고친다.

## 수정

- 첫 화면: 흐린 사진 바탕과 보조 글자 밝기 조정을 되돌렸다. 사진 중심을 왼쪽으로 옮기고(오른쪽 여백 8%) 양옆과 아래를 바탕으로 녹였다. 문구 뒤에는 사진 속 경기장 조명 색(`--color-glow-cool`, `--color-glow-warm`)의 빛을 두고 왼쪽 끝은 어둡게 시작한다.
- 모바일 구분: 두 바탕색 차이를 키우고(`--color-surface` #0f1317 → #151b21), 구간 제목 위에 민트 시작 표시를 두었다. 모바일 헤더 로고 옆에 현재 구간 이름을 보여 주고, 갤러리 소제목은 작고 흐리게 했다.
- 모바일 한 화면 맞춤: 구간 여백, 프로그램 목록, 일정표(종료 시간을 시작 시간 옆으로), 사진 띠·트레이너 카드, 오시는길 주소·지도를 줄였다. 공식 포스터는 자르지 않고 원래 비율로 높이만 묶었다. 코리안 좀비 구간의 경력 목록은 첫 화면 띠와 같아 모바일에서는 접어 두고 넓은 화면에서는 펼친다.
- iPhone 13(390×664, 헤더·하단 바 제외 540px) 기준 구간 높이: ZFN 1174→778, 프로그램 832→699, 일정표 986→674, 트레이너 951→684, 체육관 741→570, 코리안 좀비 1360→791, 오시는길 788→636px.

## 검증 결과

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck` / `npm run lint` / `npm test` / `npm run format:check` | 통과 |
| `npm run build` | 통과 |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 데스크톱·모바일·iPhone(WebKit) 97건 통과 |

- 검증 중 공식 포스터를 잘라 표시해 비율 검사가 실패했고, 자르지 않는 방식으로 고쳐 다시 통과했다.
- 검증 대상 지문: `docs/`를 제외한 변경 파일 SHA-256 목록 해시 `da16adfaf17d8fea`.
- 런타임 확인: 1440·1024·1920px 첫 화면과 390px 전체 스크롤, 모바일 ZFN 포스터를 캡처로 확인했다.
