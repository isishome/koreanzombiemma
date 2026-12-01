import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('홍보 기간에는 히어로 다음에 공식 포스터를 표시하고 예매처와 대진표로 연결한다', async ({
  page,
  isMobile,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'))
  await page.goto('./')
  await expect(page.locator('#koreanzombie a[href^="tel:"]')).toBeVisible()
  await expect(
    page.locator('#koreanzombie a[href="https://zfnofficial.com/upcoming"]'),
  ).toBeVisible()
  const events = page.locator('#zfn')
  await expect(page.locator('#koreanzombie + .site-content > section:first-child')).toHaveAttribute(
    'id',
    'zfn',
  )
  await expect(page.locator('#legacy + #media')).toHaveCount(1)
  await expect(events.getByRole('heading', { name: '궁중잔치 : TAL' })).toBeVisible()
  await expect(events.locator('time')).toHaveAttribute('datetime', '2026-12-19')
  const checkPoster = async (posterName, ticketlinkName, nolName, fullCardName) => {
    const poster = events.getByRole('img', { name: posterName })
    await poster.scrollIntoViewIfNeeded()
    await poster.evaluate((image) => image.decode())
    const { source, ratio } = await poster.evaluate((image) => {
      const { width, height } = image.getBoundingClientRect()
      return { source: image.currentSrc, ratio: width / height }
    })
    expect(source).toContain(isMobile ? '-portrait-' : '-landscape-')
    expect(ratio).toBeCloseTo(isMobile ? 9 / 16 : 16 / 9, 2)
    await expect(events.getByRole('link')).toHaveCount(3)
    const nol = events.getByRole('link', { name: nolName })
    const fullCard = events.getByRole('link', { name: fullCardName })
    await expect(events.getByRole('link', { name: ticketlinkName })).toHaveAttribute(
      'href',
      'https://www.ticketlink.co.kr/product/66997',
    )
    await expect(nol).toHaveAttribute('href', 'https://nol.yanolja.com/ticket/products/26016582')
    await expect(fullCard).toHaveAttribute(
      'href',
      'https://cdn.imweb.me/upload/S20240223d741f5a26b540/5c0b6a1c24f61.jpg',
    )
    await nol.focus()
    await page.keyboard.press('Tab')
    await expect(fullCard).toBeFocused()
  }
  await expect(page.locator('#site-loader')).toBeHidden()
  await checkPoster('궁중잔치 : TAL 공식 포스터', '티켓링크', 'NOL 티켓', '전체 대진표 원본 보기')
  await expect(page.locator('#media a')).toHaveAttribute(
    'href',
    'https://www.youtube.com/@koreanzombie',
  )
  if (isMobile) await page.getByRole('button', { name: '메뉴', exact: true }).click()
  const navigation = isMobile ? page.getByRole('dialog') : page.locator('.desktop-nav')
  const wordmark = navigation.getByRole('link', { name: 'ZFN 대회 안내' })
  await expect(wordmark.getByRole('img')).toBeVisible()
  await wordmark.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/zfn$/)
  await expect(events.getByRole('heading', { level: 2 })).toBeInViewport()
  await page.getByRole('button', { name: '메뉴', exact: true }).click()
  await page.getByRole('dialog').getByRole('combobox').selectOption('en')
  await checkPoster(
    'Official poster for TAL',
    'Ticketlink',
    'NOL Ticket',
    'Open the full fight card',
  )
})

test('대회 해시와 직접 진입 주소가 해당 섹션을 표시한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'))
  for (const url of ['./#zfn', 'zfn/']) {
    await page.goto(url)
    await expect(page.locator('#site-loader')).toBeHidden()
    await expect(page.locator('#zfn h2')).toBeInViewport()
  }
})

test('홈의 주요 구간 제목은 같은 서체와 크기 체계를 따른다', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const styles = await page.locator('.site-content > section').evaluateAll((sections) =>
    sections.map((section) => {
      const style = getComputedStyle(section.querySelector('h2'))
      return [
        style.fontFamily,
        style.fontSize,
        style.fontWeight,
        style.lineHeight,
        style.letterSpacing,
      ]
    }),
  )
  expect(styles).toHaveLength(8)
  for (const style of styles) expect(style).toEqual(styles[0])
})

test('스크롤한 구간의 제목은 한 번 나타나고 모션 감소 설정에서는 즉시 표시된다', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const heading = page.locator('.program-heading')
  await page.evaluate(() => {
    document.addEventListener('animationstart', (event) => {
      if (event.animationName === 'chapter-in' && event.target.matches('.program-heading')) {
        event.target.dataset.starts = String(Number(event.target.dataset.starts ?? 0) + 1)
      }
    })
  })
  await heading.scrollIntoViewIfNeeded()
  await expect(heading).toHaveAttribute('data-starts', '1')
  await page.locator('#koreanzombie').scrollIntoViewIfNeeded()
  await heading.scrollIntoViewIfNeeded()
  await expect(heading).toHaveAttribute('data-starts', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const archive = page.locator('.archive-heading')
  await archive.scrollIntoViewIfNeeded()
  await expect(archive).toHaveCSS('animation-name', 'none')
  await expect(archive).toHaveCSS('opacity', '1')
})

test('공식 경기일이 지나면 예매 링크를 내리고 공식 일정으로 안내한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-19T15:00:01Z'))
  await page.goto('zfn/')
  await expect(page.locator('#zfn h2')).toBeInViewport()
  await expect(page.locator('.site-content > section:first-child')).toHaveAttribute('id', 'program')
  await expect(page.locator('#legacy + #zfn + #media')).toHaveCount(1)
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
