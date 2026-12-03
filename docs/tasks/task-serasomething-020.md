# ZFN 구간에 공식 사이트 바로가기 추가

- 상태: done
- 갱신일: 2026-12-03
- 작업 범위: `app/components/EventMedia.vue`, `app/event-messages.ts`, `tests/browser/editorial.spec.js`
- 적용 컨벤션: `docs/conventions/COMMON.md`, `stacks/frontend-common.md`, `stacks/vue.md`(VUE-2 작성 순서, VUE-3 문구는 vue-i18n)

ZFN 구간에 대회 포스터가 있으면 공식 사이트로 가는 링크가 없다. 기존 `event-calendar` 링크는 포스터가 없을 때만 보인다.

## 설계

- 대회 정보(`bill-details`)의 마지막, "전체 대진표 원본 보기" 다음에 `https://zfnofficial.com/`로 가는 "ZFN 공식 사이트" 링크를 둔다. 데스크톱에서는 포스터 왼쪽 정보 열의 끝, 모바일에서는 포스터 아래 대회 정보의 끝이다. 대회 정보를 읽은 뒤 이어서 누르는 위치이고, 같은 바깥 링크 묶음이라 기존 링크 스타일을 그대로 쓴다.
- 주소는 대회마다 바뀌는 값이 아닌 ZFN 대표 주소이므로 `zfn.json`이 아니라 컴포넌트 상수로 둔다.
- 다른 바깥 링크와 같이 새 창(`target="_blank"`, `rel="noopener noreferrer"`)으로 연다.

## 런타임 확인 항목

- 데스크톱·모바일, 한국어·영어에서 링크가 보이고 주소가 `https://zfnofficial.com/`이다.
- 키보드로 "전체 대진표 원본 보기" 다음에 공식 사이트 링크로 이동한다.
- 데스크톱 정보 열과 모바일 배치가 기존 링크와 같은 간격·스타일로 정렬된다.

## 검증 결과

- ZFN 브라우저 테스트에 공식 사이트 링크의 주소·새 창·노출과 키보드 순서 검사를 추가했다. 수정 전 빌드에서 링크 수 3으로 실패했고, 수정 후 한국어·영어 모두 통과했다.
- 프로젝트 루트에서 `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`, `npm run build`가 통과했다(`logs/site-sync/zfn-static.log`).
- `PLAYWRIGHT_CHANNEL=chrome`으로 `npm run test:e2e` 108건이 통과했다(`logs/site-sync/zfn-e2e.log`).
- 배포 빌드에서 데스크톱(1440px)·모바일(390px) 모두 공식 사이트 링크가 "전체 대진표 원본 보기"와 같은 왼쪽 선에 놓이고 높이가 조작 영역 크기(44px)임을 확인했다(`logs/site-sync/zfn-desktop.png`, `zfn-mobile.png`).
- 정적 검사 직후와 완료 직전에 변경 파일의 SHA-256이 일치했다.
