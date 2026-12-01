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
  await page.getByRole('dialog').getByRole('combobox').selectOption('en')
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
  const photo = page.locator('#gym').getByRole('button', { name: '로비', exact: true })
  await photo.click()
  await expect(page.getByRole('dialog', { name: '로비' }).getByRole('img')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photo).toBeFocused()
  await page.locator('#trainer').getByRole('button', { name: '정찬성', exact: true }).click()
  await expect(page.getByRole('dialog').getByText('관장', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '닫기' }).click()
  const schedule = page.locator('#schedule')
  const day = schedule.getByRole('combobox', { name: '수업 요일' })
  if (await day.isVisible()) await day.selectOption('sat')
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

test('첫 방문 연혁과 7일 공지 숨기기', async ({ page, context }) => {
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
  await expect(page.locator('#career-list')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: '7일간 표시하지 않음' }).click()
  const saved = (await context.cookies()).find((cookie) => cookie.name === 'kz.n.fixture')
  expect(saved?.path).toBe('/koreanzombiemma/')
  expect(saved.expires - Date.now() / 1000).toBeGreaterThan(6.9 * 86400)
  await page.reload()
  await expect(page.getByRole('button', { name: '주요 경력' })).toBeVisible()
  await expect(page.locator('#career-list')).toBeHidden()
  await page.getByRole('button', { name: '주요 경력' }).click()
  await expect(page.locator('#career-list')).toContainText('UFC')
  await expect(page.getByRole('dialog')).toHaveCount(0)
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
