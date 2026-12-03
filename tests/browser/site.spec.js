import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// 외부 지도와 글꼴의 네트워크 상태에 관계없이 사이트 자체 동작을 검증한다.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('섹션 직접 접속과 새로고침, 메뉴 이동, 뒤로 가기, 언어 기억', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('schedule')
  await expect(page.locator('#schedule h2')).toHaveText('일정표')
  await expect(
    page.locator('.site-footer').getByText('Copyright © 2026', { exact: true }),
  ).toBeVisible()
  await expect(page).toHaveTitle(/일정표/)
  await expect(page.locator('#schedule h2')).toBeInViewport()
  await page.reload()
  await expect(page.locator('#schedule h2')).toBeInViewport()
  await page.getByRole('button', { name: '메뉴', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: '오시는길' }).click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.locator('#contact h2')).toBeInViewport()
  await page.goBack()
  await expect(page.locator('#schedule h2')).toBeInViewport()
  await page.getByRole('button', { name: '메뉴', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'English' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(
    page.locator('.site-footer').getByText('Copyright © 2026', { exact: true }),
  ).toBeVisible()
  await expect(page.locator('#schedule h2')).toBeInViewport()
  await expect(page.locator('#contact iframe')).toHaveAttribute('src', /!1sen/)
  expect(errors).toEqual([])
})

test('갤러리 확대, 트레이너 프로필, 시간표 상세', async ({ page }) => {
  await page.goto('gym')
  const photo = page
    .locator('#gym')
    .getByRole('button', { name: '체육관 전경', exact: true })
    .first()
  await photo.click()
  await expect(page.getByRole('dialog', { name: '체육관 전경' }).getByRole('img')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photo).toBeFocused()
  await page.locator('#trainer').getByRole('button', { name: '정찬성', exact: true }).click()
  await expect(page.getByRole('dialog').getByText('관장', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '닫기' }).click()
  const schedule = page.locator('#schedule')
  const days = schedule.getByRole('group', { name: '수업 요일' })
  if (await days.isVisible()) await days.getByRole('button', { name: '토요일' }).click()
  const saturdayClass = schedule.getByRole('button', { name: /자유 수련.*13:00/ })
  await saturdayClass.click()
  const detail = page.getByRole('dialog')
  await expect(detail).toContainText('토요일')
  await expect(detail).toContainText('13:00')
  await page.keyboard.press('Escape')
  await expect(detail).toHaveCount(0)
  await expect(saturdayClass).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('7일 공지 숨기기와 늘 보이는 수상 이력', async ({ page, context }) => {
  await page.route('**/data/notice.json', (route) =>
    route.fulfill({
      json: {
        notice: [
          {
            id: 'expired',
            start: '2000-01-01',
            end: '2001-01-01',
            title: { ko: '지난 공지', en: 'Expired' },
          },
          { id: 'fixture', start: '2000-01-01', title: { ko: '테스트 공지', en: 'Notice' } },
        ],
      },
    }),
  )
  await page.goto('./')
  await expect(page.getByRole('dialog', { name: '테스트 공지' })).toBeVisible()
  await page.getByRole('button', { name: '닫기' }).click()
  await expect(page.locator('#legacy .award-list')).toContainText('UFC')
  await page.reload()
  await page.getByRole('button', { name: '7일간 표시하지 않음' }).click()
  const saved = (await context.cookies()).find((cookie) => cookie.name === 'kz.n.fixture')
  expect(saved?.path).toBe('/koreanzombiemma/')
  expect(saved.expires - Date.now() / 1000).toBeGreaterThan(6.9 * 86400)
  await page.reload()
  await expect(page.locator('#legacy .award-list')).toContainText('UFC')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('상단 메뉴와 드로어 메뉴가 본문 구간과 같은 순서를 따른다', async ({ page, isMobile }) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const order = await page
    .locator('.site-content > section')
    .evaluateAll((sections) => sections.map((section) => section.id))
  expect(order).toEqual([
    'program',
    'schedule',
    'trainer',
    'gym',
    'legacy',
    'zfn',
    'media',
    'contact',
  ])
  if (!isMobile) {
    const header = page.locator('.desktop-nav').getByRole('link')
    const names = await header.evaluateAll((links) =>
      links.map((link) => link.textContent.trim() || link.querySelector('img')?.alt),
    )
    expect(names).toEqual(['프로그램', '일정표', '트레이너', '체육관', 'ZFN 대회 안내'])
    // 스크롤해 현재 구간이 바뀌어도 상단 메뉴는 오른쪽 정렬을 유지한다.
    const before = await page.locator('.desktop-nav').boundingBox()
    await page.locator('#schedule').scrollIntoViewIfNeeded()
    await expect(page.locator('.desktop-nav .is-current')).toHaveCount(1)
    expect((await page.locator('.desktop-nav').boundingBox()).x).toBeCloseTo(before.x, 0)
  }
  await page.getByRole('button', { name: '메뉴', exact: true }).click()
  const drawer = await page
    .getByRole('dialog')
    .locator('nav a')
    .evaluateAll((links) =>
      links.map((link) => link.textContent.trim() || link.querySelector('img')?.alt),
    )
  expect(drawer).toEqual([
    '프로그램',
    '일정표',
    '트레이너',
    '체육관',
    '코리안 좀비',
    'ZFN 대회 안내',
    '미디어',
    '오시는길',
  ])
})

// 브라우저 테스트로는 iOS Safari의 더블 탭 확대를 재현할 수 없어, 이를 막는 스타일이 적용됐는지 확인한다.
test('조작 요소는 더블 탭 확대를 막고 핀치 확대는 허용한다 @webkit', async ({ page }) => {
  await page.goto('program')
  await expect(page.locator('#site-loader')).toBeHidden()
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    'width=device-width, initial-scale=1',
  )
  await expect(page.locator('#program summary').first()).toHaveCSS('touch-action', 'manipulation')
  await expect(page.locator('.site-title')).toHaveCSS('touch-action', 'manipulation')
  await expect(page.locator('#program details p').first()).toHaveCSS('touch-action', 'auto')
  const menu = page.getByRole('button', { name: '메뉴', exact: true })
  if (await menu.isVisible()) {
    await expect(menu).toHaveCSS('touch-action', 'manipulation')
    await menu.click()
    // 최상위 레이어에 뜨는 대화상자 안의 버튼에도 적용된다.
    await expect(page.getByRole('dialog').getByRole('button', { name: 'English' })).toHaveCSS(
      'touch-action',
      'manipulation',
    )
  }
})

test('공유 메타는 운영 주소를 가리키고 이미지는 적힌 크기이며 최소 200픽셀이다', async ({
  page,
}) => {
  await page.goto('./')
  // 시험 배포에서 열어도 공유 결과는 운영 사이트를 가리킨다.
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    'http://koreanzombiemma.com/',
  )
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'http://koreanzombiemma.com/images/og.jpg',
  )
  const width = Number(
    await page.locator('meta[property="og:image:width"]').getAttribute('content'),
  )
  const height = Number(
    await page.locator('meta[property="og:image:height"]').getAttribute('content'),
  )
  // 메타의 주소는 운영 서버를 가리키므로 같은 파일을 미리보기 서버에서 읽는다.
  const size = await page.evaluate(async () => {
    const image = new Image()
    image.src = 'images/og.jpg'
    await image.decode()
    return { width: image.naturalWidth, height: image.naturalHeight }
  })
  expect(size).toEqual({ width, height })
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(200)
})

test('프로그램 화면의 접근성 기본 검사', async ({ page }) => {
  await page.goto('program')
  await expect(page.locator('#program h2')).toBeInViewport()
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(
    results.violations.map(({ id, nodes }) => ({ id, elements: nodes.map((node) => node.target) })),
  ).toEqual([])
})
