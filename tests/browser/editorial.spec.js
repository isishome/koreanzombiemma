import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('홍보 기간에는 상단 메뉴 위 배너로 알리고 대회 구간에서 공식 포스터·예매처·대진표로 연결한다', async ({
  page,
  isMobile,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'))
  await page.goto('./')
  // 모바일은 히어로 대신 하단 고정 바가 상담 연락을 제공한다.
  await expect(
    page
      .locator('#koreanzombie .call-action, .bottom-bar .call-action')
      .filter({ visible: true })
      .first(),
  ).toBeVisible()
  const events = page.locator('#zfn')
  // 대회 전까지는 상단 메뉴 위의 배너로 알리고, 대회 구간은 코리안 좀비 다음 자리에 둔다.
  const banner = page.getByRole('complementary', { name: 'ZFN 대회 안내' })
  await expect(banner).toContainText('D-18')
  const bannerBox = await banner.boundingBox()
  const headerBox = await page.locator('.site-header').boundingBox()
  expect(bannerBox.y + bannerBox.height).toBeLessThanOrEqual(headerBox.y + 1)
  await expect(page.locator('#legacy + #zfn + #media')).toHaveCount(1)
  await expect(events.getByRole('heading', { name: '궁중잔치 : TAL' })).toBeVisible()
  await expect(events.locator('time')).toHaveAttribute('datetime', '2026-12-19')
  const checkPoster = async (posterName, ticketlinkName, nolName, fullCardName, officialName) => {
    const poster = events.getByRole('img', { name: posterName })
    await poster.scrollIntoViewIfNeeded()
    await poster.evaluate((image) => image.decode())
    const { source, ratio } = await poster.evaluate((image) => {
      const { width, height } = image.getBoundingClientRect()
      return { source: image.currentSrc, ratio: width / height }
    })
    expect(source).toContain(isMobile ? '-portrait-' : '-landscape-')
    expect(ratio).toBeCloseTo(isMobile ? 9 / 16 : 16 / 9, 2)
    await expect(events.getByRole('link')).toHaveCount(4)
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
    const official = events.getByRole('link', { name: officialName })
    await expect(official).toHaveAttribute('href', 'https://zfnofficial.com/')
    await expect(official).toHaveAttribute('target', '_blank')
    await expect(official).toBeVisible()
    await nol.focus()
    await page.keyboard.press('Tab')
    await expect(fullCard).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(official).toBeFocused()
  }
  await expect(page.locator('#site-loader')).toBeHidden()
  await checkPoster(
    '궁중잔치 : TAL 공식 포스터',
    '티켓링크',
    'NOL 티켓',
    '전체 대진표 원본 보기',
    'ZFN 공식 사이트',
  )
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
  await page.getByRole('dialog').getByRole('button', { name: 'English' }).click()
  await checkPoster(
    'Official poster for TAL',
    'Ticketlink',
    'NOL Ticket',
    'Open the full fight card',
    'Official ZFN website',
  )
})

test('대회 배너를 누르면 대회 구간으로 가고, 닫으면 그 대회가 끝날 때까지 다시 나오지 않는다', async ({
  page,
  context,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-01T03:00:00Z'))
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const banner = page.getByRole('complementary', { name: 'ZFN 대회 안내' })
  await banner.getByRole('link').click()
  await expect(page).toHaveURL(/\/zfn$/)
  await expect(page.locator('#zfn h2')).toBeInViewport()
  // 스크롤한 뒤에도 배너는 헤더와 함께 화면 맨 위에 붙어 있고, 구간 제목을 가리지 않는다.
  await expect.poll(() => banner.evaluate((element) => element.getBoundingClientRect().top)).toBe(0)
  const bannerBox = await banner.boundingBox()
  const headerBox = await page.locator('.site-header').boundingBox()
  expect(headerBox.y).toBeCloseTo(bannerBox.y + bannerBox.height, 0)
  const titleBox = await page.locator('#zfn h2').boundingBox()
  expect(titleBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height)
  await banner.getByRole('button', { name: '대회 안내 닫기' }).click()
  await expect(banner).toHaveCount(0)
  const saved = (await context.cookies()).find((cookie) => cookie.name === 'kz.zfn.2026-12-19')
  expect(saved?.value).toBe('closed')
  await page.reload()
  await expect(page.locator('#site-loader')).toBeHidden()
  await expect(banner).toHaveCount(0)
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

test('구간 제목과 사진 띠는 스크롤에 연동되고 모션 감소 설정에서는 움직이지 않는다', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const title = page.locator('#program .section-title')
  const band = page.locator('#trainer .photo-band')
  await expect(title).toHaveCSS('animation-timeline', 'view()')
  await expect(band).toHaveCSS('animation-timeline', 'view()')
  await band.scrollIntoViewIfNeeded()
  await expect(band.getByRole('heading', { name: '트레이너' })).toBeInViewport()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(title).toHaveCSS('animation-name', 'none')
  await expect(band).toHaveCSS('animation-name', 'none')
  await expect(title).toHaveCSS('opacity', '1')
})

test('사진 띠는 들어오는 동안 양옆에서 서서히 열린다', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const band = page.locator('#trainer .photo-band')
  // 띠의 30%만 화면 아래에서 올라온 위치로 스크롤한다.
  await band.evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top - window.innerHeight + element.offsetHeight * 0.3)
  })
  // 시작값(inset(10% 8% 0px))에 머물거나 바로 none으로 바뀌지 않고 중간값을 거친다.
  await expect(band).not.toHaveCSS('clip-path', 'inset(10% 8% 0px)')
  await expect(band).not.toHaveCSS('clip-path', 'none')
  await expect(band).toHaveCSS('clip-path', /^inset\(/)
})

test('공식 경기일이 지나면 예매 링크를 내리고 공식 일정으로 안내한다', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-19T15:00:01Z'))
  await page.goto('zfn/')
  await expect(page.locator('#zfn h2')).toBeInViewport()
  await expect(page.locator('.site-content > section:first-child')).toHaveAttribute('id', 'program')
  await expect(page.locator('#legacy + #zfn + #media')).toHaveCount(1)
  await expect(page.getByRole('complementary', { name: 'ZFN 대회 안내' })).toHaveCount(0)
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
    await expect(
      page
        .locator('#koreanzombie .call-action, .bottom-bar .call-action')
        .filter({ visible: true })
        .first(),
    ).toBeVisible()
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
  await page
    .locator('#gym')
    .getByRole('button', { name: '체육관 전경', exact: true })
    .first()
    .focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    page.locator('#gym').getByRole('button', { name: '체육관 전경', exact: true }).first(),
  ).toBeFocused()
})
