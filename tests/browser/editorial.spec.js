import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('입관 문의와 공식 일정 및 영상 링크를 제공한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'))
  await page.goto('./')
  await expect(page.locator('#koreanzombie a[href^="tel:"]')).toBeVisible()
  await expect(
    page.locator('#koreanzombie a[href="https://zfnofficial.com/upcoming"]'),
  ).toBeVisible()
  const events = page.locator('#zfn')
  await expect(events.getByRole('heading', { name: '궁중잔치 : TAL' })).toBeVisible()
  await expect(events.locator('time')).toHaveAttribute('datetime', '2026-12-19')
  await expect(events.getByRole('link', { name: '티켓링크' })).toHaveAttribute(
    'href',
    'https://www.ticketlink.co.kr/product/66997',
  )
  await expect(page.locator('#media a')).toHaveAttribute(
    'href',
    'https://www.youtube.com/@koreanzombie',
  )
})

test('공식 경기일이 지나면 예매 링크를 내리고 공식 일정으로 안내한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-19T15:00:01Z'))
  await page.goto('zfn/')
  await expect(page.locator('#zfn h2')).toBeInViewport()
  await expect(page.locator('#zfn a')).toHaveCount(1)
  await expect(page.locator('#zfn a')).toHaveAttribute('href', 'https://zfnofficial.com/upcoming')
})

test('화면 너비와 모션 저감 설정에 따라 탐색과 상담 동작을 유지한다', async ({
  page,
}, testInfo) => {
  const widths = testInfo.project.name === 'desktop' ? [1024, 1440, 1920] : [320, 390, 768]
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.locator('#koreanzombie a[href^="tel:"]')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    ).toBe(true)
  }
  if (testInfo.project.name === 'desktop') {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.evaluate(() => {
      document.documentElement.style.zoom = '200%'
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.locator('#gym').getByRole('button', { name: '로비', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    page.locator('#gym').getByRole('button', { name: '로비', exact: true }),
  ).toBeFocused()
})
