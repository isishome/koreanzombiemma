import { defineConfig, devices } from '@playwright/test'

// 설치된 Chrome을 쓰려면 PLAYWRIGHT_CHANNEL=chrome을 지정한다. Chromium 프로젝트에만 적용한다.
const chromeChannel = process.env.PLAYWRIGHT_CHANNEL || undefined

export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4175/koreanzombiemma/',
    locale: 'ko-KR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 }, channel: chromeChannel } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium', channel: chromeChannel },
    },
    // 엔진 차이로 생긴 결함을 다시 막기 위해 표시한 테스트만 iPhone의 WebKit으로 실행한다.
    { name: 'iphone', use: { ...devices['iPhone 13'] }, grep: /@webkit/ },
  ],
  globalSetup: './tests/preview.js',
})
