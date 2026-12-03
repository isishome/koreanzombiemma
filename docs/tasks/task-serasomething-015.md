# 운영 사이트 최신 정보와 사진 반영

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `public/data/{schedule,trainer,awards,gym,program}.json`, `public/images/gym/`, `public/images/trainer/main_*`, `public/images/editorial/tour-overview-*`, `public/images/og.jpg`, 관련 브라우저 테스트
- 적용 컨벤션: `docs/conventions/COMMON.md`(UI가 있는 경우), `stacks/frontend-common.md`

[운영 사이트](http://koreanzombiemma.com/)의 `/data/*.json`과 이미지를 저장소와 대조해, 2022년 이후 운영에서 갱신된 정보를 반영한다.

## 반영 기준

- 시간표, 트레이너 정보, 수상 이력, 체육관 사진 설명은 운영 값으로 교체한다. 경로 표기(`/images/…`)는 저장소의 상대 경로 형식을 유지한다.
- 김한슬 트레이너는 현재 체육관 소속이 아니므로 운영 명단에 남아 있어도 표시하지 않는다.
- 크로스핏 프로그램은 운영 프로그램 목록에 남아 있으므로 유지한다.
- 사진은 트레이너 개인 프로필을 제외하고 운영 파일로 교체한다. 대상은 체육관 사진 12장(운영은 13번이 없음), 체육관 배너(`gym/main`), 트레이너 구간 단체 사진(`trainer/main`)이다. `ufc.svg`는 보이는 모습이 같아 유지한다.
- 운영 체육관 JPEG는 2~12번이 크기별로 줄이지 않은 3:2 원본이어서, 화면에 쓰이는 운영 WebP(4:3)를 같은 크기의 JPEG(품질 0.85)로 변환해 대체 파일로 둔다.
- 운영 `og.jpg`는 새 로고지만 100×100이어서 Facebook 최소 크기(200×200)에 못 미친다. 운영 사이트와 웹 검색에서 같은 로고의 고해상도 원본을 찾지 못해 기존 800×400 파일을 유지한다. 원본을 받으면 별도로 교체한다.
- 예전 체육관 배너에서 만든 `editorial/tour-overview-*`와 예전 체육관 사진을 쓰던 종목 사진 네 곳은 새 사진으로 다시 만들고 설명을 새 사진에 맞춘다.

## 런타임 확인 항목

- 일정표의 요일별 수업을 운영 데이터와 대조한다.
- 체육관 갤러리 12장, 배너, 트레이너 단체 사진, 종목 사진이 새 체육관 사진으로 디코딩되는지 데스크톱·모바일에서 확인한다.
- 최한길 인스타그램, 정찬성 키, 수상 이력 띠의 새 항목을 확인한다.

## 검증 결과

- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/site-sync/static.log`).
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 104건이 통과했다(`logs/site-sync/e2e.log`).
- 배포 빌드에서 데스크톱 일정표의 수업 41개가 운영 데이터와 일치했다. 갤러리 12장과 설명, 종목 사진 네 곳, 정찬성 175cm, 최한길 인스타그램, 수상 띠의 타이틀전 항목을 데스크톱·모바일에서 확인했다(`logs/site-sync/runtime.log`, 화면 캡처는 같은 폴더).
- 정적 검사 직후와 완료 직전에 변경 파일의 SHA-256 묶음 지문이 일치했다.
