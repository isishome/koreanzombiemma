# 홈 타이포그래피와 스크롤 경험 개편

상태 `done` · 2026-12-01

## 화면과 서체

Awwwards 홈에서 대표 작품의 이름과 이미지를 먼저 제시하는 방식을 참고했다. 데스크톱은 큰 브랜드 제목, 한 행에 모은 인용·상담 정보, 가로 훈련 사진 순서로 구성한다. 모바일은 제목과 사진, 장면 선택, 인용, 상담 순으로 읽는다. [참고한 Awwwards 홈](https://www.awwwards.com/)

주요 여덟 섹션의 제목은 공통 `.section-title`에서 고딕 서체·굵기·반응형 크기·행간·자간을 지정한다. 한국어 명조는 정찬성 인용문에만 사용한다. 인용 서체는 Google Fonts가 제공한 78,352바이트 나눔명조 서브셋이다. 인용문이 달라지면 새 글자의 지원 여부와 줄바꿈을 확인한다. [나눔명조 배포 정보](https://github.com/google/fonts/tree/main/ofl/nanummyeongjo) · [포함된 라이선스](../../public/licenses/Nanum-Myeongjo.txt)

히어로와 ZFN 사이에 연달아 있던 하단 1px, 상단 3px, 제목 아래 1px 선을 제거했다. ZFN은 어두운 포스터 면, 프로그램은 밝은 훈련 화보, 체육관은 짙은 청록색 공간 투어, 연혁은 흑연색 아카이브, 미디어는 전폭 사진으로 구분한다. 시간표와 연락처는 같은 옅은 회색 바탕을 사용한다. [개편 전 첫 화면](../reviews/editorial/desktop-before.jpg) · [개편 후 첫 화면](../reviews/editorial/desktop-hero.jpg) · [모바일 첫 화면](../reviews/editorial/mobile-hero.jpg)

## 런타임 검증

| 절차 | 실제 결과 |
| --- | --- |
| 히어로 사진 위로 마우스를 옮기고 장면을 클릭하거나 키보드·스와이프로 바꾼다 | 사진이 미세하게 따라 움직이고 선택한 장면으로 전환된다. 모션 감소 설정에서 이동 효과를 생략한다. |
| 스크롤로 섹션에 들어간 뒤 이전 구간과 현재 구간을 다시 왕복한다 | 제목이 처음 들어올 때 한 번만 페이드한다. 모션 감소 설정에서는 즉시 나타난다. [실제 스크롤 녹화](../reviews/editorial/home-scroll.webm) |
| 데스크톱·모바일에서 ZFN과 하위 콘텐츠를 열고 200% 확대로 확인한다 | ZFN 상단 겹선이 사라지고 대회 원화·두 예매처·직접 이동이 유지된다. 320px 폭과 데스크톱 200% 확대에서 가로 넘침이 없다. [ZFN](../reviews/editorial/desktop-zfn.jpg) · [프로그램](../reviews/editorial/desktop-program.jpg) · [미디어](../reviews/editorial/desktop-media.jpg) |
| 첫 화면 서체 응답 지연, 오프라인 다시 보기, 사진 탐색 및 시간표·문의 조작을 재검사한다 | 지연 중 진행률이 완주하지 않는다. 다시 보기는 추가 요청 없이 재생되고, 메뉴·갤러리·시간표의 키보드 조작 및 언어 전환이 작동한다. |
| Windows Chrome에서 주요 제목 여덟 개의 계산된 스타일과 실제 글리프에 적용한 서체를 대조한다 | 1440px에서 모두 76.32px, 390px와 320px에서 모두 32px였다. 굵기 설정은 650이고 실제 렌더링 서체는 모두 맑은 고딕이었다. [프로그램](../reviews/editorial/desktop-program.jpg) · [일정표](../reviews/editorial/desktop-schedule.jpg) |

저장소 루트에서 `npm run typecheck`, `npm run lint`, `npm test`(2건), `npm run format:check`, `npm run build`, Chrome을 사용한 `npm run test:e2e`(80건), `git diff --check`를 통과했다. 정적 검사 직후와 브라우저 검증 후에 앱·테스트·서체 라이선스 파일의 경로와 내용을 합산한 SHA-256은 모두 `c1669954b0c32d5d064e86837fed785e90e23612674271a17156d9c6a5019007`였다.

수정한 컴포넌트에는 기존 스테이징·미스테이징 변경과 미추적 소스가 포함되어 있다. 인덱스를 보존하기 위해 로컬 커밋은 보류했다.
