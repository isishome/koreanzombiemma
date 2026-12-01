import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

const holdRequests = async (page, pattern) => {
  const gate = Promise.withResolvers()
  await page.route(pattern, async (route) => {
    await gate.promise
    await route.continue()
  })
  return gate.resolve
}

test('앱과 콘텐츠가 지연되어도 첫 화면의 문의와 공식 일정 링크를 사용할 수 있다', async ({
  page,
}) => {
  const startApp = await holdRequests(page, '**/assets/*.js')
  const loadData = await holdRequests(page, '**/data/main.json')
  try {
    await page.goto('trainer', { waitUntil: 'commit' })
    const loader = page.locator('#site-loader')
    await expect(loader).toBeVisible()
    await expect(loader).toHaveRole('status')
    await expect(loader).toHaveAttribute('data-phase', 'boot')
    await expect(loader).toContainText('사이트를 여는 중입니다.')
    const hero = page.locator('#koreanzombie')
    await expect(hero.getByRole('heading', { name: 'Korean Zombie MMA' })).toBeVisible()
    const inquiry = hero.getByRole('link', { name: '입관 상담' })
    await expect(inquiry).toHaveAttribute('href', 'tel:+8225569924')
    await inquiry.focus()
    await expect(inquiry).toBeFocused()
    await expect(hero.getByRole('link', { name: 'ZFN 공식 일정' })).toHaveAttribute(
      'href',
      'https://zfnofficial.com/upcoming',
    )
    const firstLayout = await loader.boundingBox()
    const viewport = page.viewportSize()
    expect(firstLayout).not.toBeNull()
    expect(firstLayout.width).toBeLessThan(viewport.width * 0.9)
    expect(firstLayout.height).toBeLessThan(viewport.height * 0.2)
    await expect(loader).toHaveCSS('pointer-events', 'none')

    const artwork = loader.locator('.loader-mark img')
    await expect(artwork).toHaveCount(2)
    await expect(artwork.first()).toBeVisible()
    await expect(artwork.last()).toBeVisible()
    await expect
      .poll(() =>
        artwork.evaluateAll((items) =>
          items.every((item) => item.complete && item.naturalWidth > 0),
        ),
      )
      .toBe(true)

    // img에 삽입한 외부 SVG의 애니메이션은 부모 문서의 getAnimations에 나타나지 않는다.
    const faceUrl = await artwork.last().evaluate((image) => image.currentSrc)
    const graphic = await page.context().newPage()
    try {
      await graphic.emulateMedia({ reducedMotion: 'no-preference' })
      await graphic.goto(faceUrl)
      const face = graphic.locator('svg rect').first()
      await expect(face).not.toHaveCSS('animation-name', 'none')
      await expect(face).toHaveCSS('animation-iteration-count', '1')
      await graphic.emulateMedia({ reducedMotion: 'reduce' })
      await expect(face).toHaveCSS('animation-name', 'none')
    } finally {
      await graphic.close()
    }

    startApp()
    await expect(loader).toHaveAttribute('data-phase', 'content')
    await expect(loader).toContainText('체육관 정보를 불러오는 중입니다.')
    await expect(page.locator('#app')).toHaveJSProperty('inert', false)
    await inquiry.focus()
    await expect(inquiry).toBeFocused()
    const audit = await new AxeBuilder({ page })
      .include('#site-loader')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(audit.violations.map(({ id }) => id)).toEqual([])

    loadData()
    await expect(loader).toHaveCount(0)
    await expect(page.locator('#app')).toHaveJSProperty('inert', false)
    await expect(page.locator('#trainer h2')).toBeInViewport()
  } finally {
    startApp()
    loadData()
  }
})

test('동작 줄이기 설정에서는 애니메이션 없이 데이터가 준비된 프레임에 로더를 해제한다', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  const loadData = await holdRequests(page, '**/data/main.json')
  try {
    const initialResponses = [
      'main',
      'awards',
      'master',
      'trainer',
      'gym',
      'program',
      'schedule',
    ].map((name) =>
      page.waitForResponse(`**/data/${name}.json`).then((response) => response.finished()),
    )
    await page.goto('schedule', { waitUntil: 'domcontentloaded' })
    const loader = page.locator('#site-loader')
    await expect(loader).toHaveAttribute('data-phase', 'content')
    expect(
      await loader.evaluate((element) => element.getAnimations({ subtree: true }).length),
    ).toBe(0)
    loadData()
    await Promise.all(initialResponses)
    // Vue가 DOM을 반영할 두 프레임만 진행한다. 별도 표시 시간을 두면 로더가 남는다.
    await page.clock.runFor(32)
    await expect(page.locator('#schedule h2')).toHaveText('일정표')
    await expect(loader).toHaveCount(0)
    await expect(page.locator('#app')).toHaveJSProperty('inert', false)
  } finally {
    loadData()
    await page.clock.resume()
  }
})

test('콘텐츠 요청 실패 시 로더를 종료하고 재시도로 직접 열었던 섹션에 복귀한다', async ({
  page,
}) => {
  let failure = true
  await page.route('**/data/schedule.json', (route) =>
    failure ? route.fulfill({ status: 503, body: '' }) : route.continue(),
  )
  await page.goto('schedule', { waitUntil: 'domcontentloaded' })
  const error = page.getByRole('alert')
  await expect(error).toContainText('체육관 정보를 불러오지 못했습니다.', { timeout: 16000 })
  await expect(page.locator('#site-loader')).toHaveCount(0)
  await expect(page.locator('#app')).toHaveJSProperty('inert', false)
  failure = false
  await error.getByRole('button', { name: '다시 시도' }).click()
  await expect(error).toHaveCount(0)
  await expect(page.locator('#schedule h2')).toBeInViewport()
  await expect(page).toHaveURL(/\/schedule$/)
})

test.describe('JavaScript가 꺼진 브라우저', () => {
  test.use({ javaScriptEnabled: false })

  test('훈련 사진과 체육관 전화, 공식 일정, 주소를 정적 HTML에서 제공한다', async ({ page }) => {
    await page.goto('./')
    const hero = page.locator('#koreanzombie')
    await expect(hero.getByRole('heading', { name: 'Korean Zombie MMA' })).toBeVisible()
    await expect(hero.getByRole('img', { name: /레프트 훅/ })).toBeVisible()
    await expect(hero.getByRole('link', { name: '입관 상담' })).toHaveAttribute(
      'href',
      'tel:+8225569924',
    )
    await expect(hero.getByRole('link', { name: 'ZFN 공식 일정' })).toHaveAttribute(
      'href',
      'https://zfnofficial.com/upcoming',
    )
    await expect(page.locator('address')).toContainText('역삼로 123')
    await expect(page.locator('#site-loader')).toBeHidden()
  })
})
