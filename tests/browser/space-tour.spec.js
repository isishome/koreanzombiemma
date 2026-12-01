import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('훈련 장면을 누르거나 방향키로 바꾸면 대표 사진도 함께 바뀐다', async ({ page }) => {
  await page.goto('./')
  const hero = page.locator('#koreanzombie')
  const photo = hero.locator('.hero-frame img')
  const wraps = hero.getByRole('button', { name: '손 감기' })
  await wraps.click()
  await expect(wraps).toHaveAttribute('aria-pressed', 'true')
  await expect(photo).toHaveAttribute('alt', /붕대/)
  await expect.poll(() => photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true)
  await wraps.press('ArrowRight')
  const rest = hero.getByRole('button', { name: '라운드 사이' })
  await expect(rest).toBeFocused()
  await expect(rest).toHaveAttribute('aria-pressed', 'true')
  await expect(photo).toHaveAttribute('alt', /휴식/)
})

test('체육관 사진의 지점을 열 때만 상세 사진과 확대 도구를 받고 전경으로 돌아온다', async ({
  page,
}) => {
  const requests = []
  page.on('request', (req) => requests.push(req.url()))
  await page.goto('gym/')
  const tour = page.locator('.gym-tour')
  const bag = tour.locator('[data-stop="bag"]')
  await expect(bag).toBeInViewport()
  expect(requests.filter((path) => /gym_(07|08|10)_|\/panzoom[^/]*\.js/.test(path))).toEqual([])
  await bag.click()
  const photo = tour.locator('.tour-photo')
  await expect(photo).toHaveAttribute('alt', '샌드백')
  await expect
    .poll(() =>
      photo.evaluate(
        (img) => img.complete && img.currentSrc.includes('gym_08_') && img.naturalWidth > 0,
      ),
    )
    .toBe(true)
  const zoom = tour.getByRole('button', { name: '사진 확대' })
  await zoom.click()
  await expect
    .poll(() => photo.evaluate((img) => new DOMMatrix(getComputedStyle(img).transform).a))
    .toBeGreaterThan(1)
  await zoom.press('ArrowRight')
  await expect
    .poll(() => photo.evaluate((img) => new DOMMatrix(getComputedStyle(img).transform).e))
    .toBeLessThan(0)
  await zoom.press('Escape')
  await expect(bag).toBeFocused()
  await expect(photo).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const mats = tour.locator('.tour-index').getByRole('button', { name: '지브라 매트' })
  await mats.click()
  await expect(photo).toHaveAttribute('alt', '지브라 매트')
  expect(
    await tour.locator('.tour-detail').evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('none')
  await tour.getByRole('button', { name: '전경으로' }).click()
  await expect(mats).toBeFocused()
})
