import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('체육관 사진은 갤러리가 가까워지고 가로 화면에 들어올 때 읽는다', async ({ page }) => {
  const thumbnails = []
  page.on('request', (request) => {
    if (request.url().includes('/images/gym/gym_')) thumbnails.push(request.url())
  })
  await page.goto('./')
  const photos = page.locator('#gym .gallery-track button')
  await expect(photos).toHaveCount(13)
  await expect(photos.locator('img')).toHaveCount(0)
  expect(thumbnails).toEqual([])
  await photos.first().scrollIntoViewIfNeeded()
  await expect(photos.first().locator('img')).toBeVisible()
  await expect(photos.last().locator('img')).toHaveCount(0)
  await photos.last().scrollIntoViewIfNeeded()
  await expect(photos.last().locator('img')).toBeVisible()
})

test('종목 설명을 열고 시간표로 이동한 뒤 지도 없이도 길찾기와 상담을 이용할 수 있다', async ({
  page,
}) => {
  await page.goto('program')
  const program = page.locator('#program')
  const wrestling = program
    .locator('details')
    .filter({ has: page.getByText('레슬링 트레이닝', { exact: true }) })
  await wrestling.locator('summary').click()
  await expect(wrestling.locator('p')).toBeVisible()
  await program.getByRole('link', { name: '시간표 보기' }).click()
  await expect(page).toHaveURL(/\/schedule$/)
  await expect(page.locator('#schedule h2')).toBeInViewport()
  const contact = page.locator('#contact')
  const directions = await contact.getByRole('link', { name: '길찾기' }).getAttribute('href')
  expect(new URL(directions).searchParams.get('destination')).toMatch(/역삼로 123/)
  await expect(contact.getByRole('link', { name: /전화 문의/ })).toHaveAttribute(
    'href',
    'tel:+8225569924',
  )
  await expect(contact.getByRole('link', { name: /이메일 문의/ })).toHaveAttribute(
    'href',
    /^mailto:/,
  )
})

test('갤러리에서 방향키로 사진을 선택하고 대화상자를 닫으면 해당 사진에 포커스가 돌아온다', async ({
  page,
}) => {
  await page.goto('gym')
  const gallery = page.locator('#gym').getByRole('region', { name: '체육관' })
  const photos = gallery.getByRole('button')
  await gallery.focus()
  await page.keyboard.press('ArrowRight')
  await expect(photos.nth(0)).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(photos.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: '체육관 전경' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(photos.nth(1)).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(photos.nth(0)).toBeFocused()
})

test('아카이브 영상은 재생을 선택할 때만 네트워크로 읽는다', async ({ page }) => {
  const media = []
  page.on('request', (request) => {
    if (/\/video\/kz\.mp4/.test(request.url())) media.push(request.url())
  })
  await page.goto('legacy')
  const legacy = page.locator('#legacy')
  const play = legacy.getByRole('button', { name: '아카이브 영상 재생' })
  await expect(play).toBeInViewport()
  await expect(legacy.locator('video')).toHaveCount(0)
  expect(media).toEqual([])
  const requested = page.waitForRequest('**/video/kz.mp4')
  await play.click()
  await requested
  await expect(legacy.locator('video')).toHaveAttribute('controls', '')
})
