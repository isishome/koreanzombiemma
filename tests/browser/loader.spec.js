import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { siteDataFiles } from '../../app/site-data.ts'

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

const measurePaint = async (page, loader, expected) => {
  await expect
    .poll(() =>
      loader.evaluate((root) => {
        const level = root.querySelector('#entrance-waterline path').getPointAtLength(0).y
        return 1 - level
      }),
    )
    .toBeCloseTo(expected, 4)
  const art = loader.locator('.entrance-face')
  const screenshot = await art.screenshot()
  const reference =
    expected === 0
      ? await art.screenshot({
          style:
            '.entrance-silhouette { visibility: hidden !important; } .entrance-paint { clip-path: none !important; filter: url(#entrance-ink); }',
        })
      : undefined
  await test.info().attach(`${expected * 100}%`, { body: screenshot, contentType: 'image/png' })
  const measured = await page.evaluate(
    async ({ frame, reference }) => {
      const decode = async (source) => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + source
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0)
        return context.getImageData(0, 0, image.width, image.height)
      }
      const { data, width, height } = await decode(frame)
      const original = reference ? (await decode(reference)).data : undefined
      const dark = (pixels, i) => Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) < 10
      const paint = { face: 0, hand: 0, white: 0, gray: 0 }
      let mismatched = 0
      for (let i = 0; i < data.length; i += 4) {
        if (original && dark(original, i) !== dark(data, i)) mismatched++
        const [r, g, b] = data.subarray(i, i + 3)
        if ((r === 23 && g === 25 && b === 35) || (r === 86 && g === 91 && b === 105)) paint.gray++
        if (r === 0 && g === 210 && b === 171) paint.face++
        if (r === 5 && g === 211 && b === 173) paint.hand++
        if (r === 255 && g === 255 && b === 255) paint.white++
      }
      const pixel = (x, y) => {
        const i =
          4 * (Math.floor((y / 310.68027) * height) * width + Math.floor((x / 360.52662) * width))
        return Array.from(data.subarray(i, i + 3))
      }
      return {
        ...paint,
        difference: mismatched / (width * height),
        palm: pixel(62, 245),
        brow: pixel(180, 78),
        ear: pixel(88, 145),
      }
    },
    { frame: screenshot.toString('base64'), reference: reference?.toString('base64') },
  )
  // 기기 배율에 따라 SVG use와 g의 가장자리 보간이 달라지므로 실루엣 면적을 비교한다.
  if (reference) expect(measured.difference).toBeLessThan(0.001)
  return measured
}
const readProgress = (page) => page.evaluate(() => window.kzSiteData.progress())
const percent = (fraction) =>
  fraction === 1 ? 100 : Math.min(99.9, Math.round(1000 * fraction) / 10)

const displayedFill = (loader) =>
  loader
    .locator('#entrance-waterline path')
    .evaluate((surface) => 1 - surface.getPointAtLength(0).y)

const dispatchInternalReplay = (page) =>
  page.evaluate(() =>
    document.dispatchEvent(new CustomEvent('entrance:replay', { detail: document.activeElement })),
  )

// iPhone(WebKit)에서도 실행한다. WebKit은 SVG 요소의 CSS filter 함수를 무시해 채색이 처음부터 보인 적이 있다.
test('내부 재생 이벤트의 원본 실루엣과 손부터 이마까지의 자동 채색을 화면 픽셀로 확인한다 @webkit', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  await page.clock.install()
  await page.clock.pauseAt(new Date(Date.now() + 1000))
  await dispatchInternalReplay(page)
  const loader = page.locator('#site-loader:modal')
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  expect(await loader.boundingBox()).toEqual({ x: 0, y: 0, ...viewport })
  const emblem = await loader.locator('.entrance-art').boundingBox()
  expect(Math.abs(emblem.x + emblem.width / 2 - viewport.width / 2)).toBeLessThan(1)
  expect(Math.abs(emblem.y + emblem.height / 2 - viewport.height / 2)).toBeLessThan(1)
  await expect(loader.locator('.entrance-taegeuk svg')).toHaveCSS('transform', 'none')
  const empty = await measurePaint(page, loader, 0)
  expect([empty.face, empty.hand, empty.white, empty.gray]).toEqual([0, 0, 0, 0])
  expect(empty.palm).toEqual([0, 0, 0])
  expect(empty.brow).toEqual([0, 0, 0])
  expect(empty.ear).toEqual([0, 0, 0])
  await page.clock.runFor(600)
  const level = await displayedFill(loader)
  expect(level).toBeGreaterThan(0.3)
  expect(level).toBeLessThan(0.6)
  const partial = await measurePaint(page, loader, level)
  expect(partial.palm).toEqual([5, 211, 173])
  expect(partial.brow).toEqual(empty.brow)
  expect(partial.face).toBeGreaterThan(0)
  await page.clock.runFor(600)
  const full = await measurePaint(page, loader, 1)
  expect(full.hand).toBeGreaterThanOrEqual(partial.hand)
  expect(full.face).toBeGreaterThan(partial.face)
  expect(full.white).toBeGreaterThan(partial.white)
  expect(full.brow).toEqual([0, 210, 171])
  expect(full.ear).toEqual([0, 210, 171])
})

for (const [asset, pattern] of [
  ['앱 스크립트', '**/assets/index-*.js'],
  ['첫 화면 스타일시트', '**/assets/index-*.css'],
  ['첫 화면 대표 사진', '**/images/main/top_*.webp'],
  ['첫 화면 서체', '**/assets/barlow-condensed-*.woff2'],
  ['본문 서체', '**/assets/PretendardVariable.subset.*.woff2'],
  ['본문 스크립트', '**/assets/SiteContent-*.js'],
  ['본문 스타일시트', '**/assets/SiteContent-*.css'],
  ['직접 진입하는 트레이너 영역의 단체 사진', '**/images/trainer/main_*.jpg'],
]) {
  test(`정보를 모두 받은 뒤에도 ${asset} 준비까지 실측 진행률과 수면이 100% 미만에 머문다`, async ({
    page,
  }) => {
    const release = await holdRequests(page, pattern)
    const requested = page.waitForRequest(pattern)
    const data = Promise.all(
      siteDataFiles.map((name) =>
        page.waitForResponse(`**/data/${name}.json`).then(async (response) => {
          expect(response.ok()).toBe(true)
          await response.json()
        }),
      ),
    )
    try {
      await page.goto('trainer', { waitUntil: 'commit' })
      await Promise.all([requested, data])
      const loader = page.locator('#site-loader:modal')
      const meter = loader.getByRole('progressbar', { name: '콘텐츠 로딩 진행률' })
      await expect(meter).toHaveCSS('clip-path', 'inset(50%)')
      await expect(loader.getByRole('status')).toHaveCSS('clip-path', 'inset(50%)')
      await expect
        .poll(async () => (await readProgress(page)).completed)
        .toBeGreaterThanOrEqual(siteDataFiles.length)
      await expect
        .poll(async () => {
          const { fraction } = await readProgress(page)
          return Math.abs((await displayedFill(loader)) - fraction)
        })
        .toBeLessThan(0.0001)
      const { completed, total, fraction } = await readProgress(page)
      expect(total).toBeGreaterThan(siteDataFiles.length)
      await expect(loader).toHaveAttribute('data-total', String(total))
      expect(completed).toBeLessThan(total)
      expect(fraction).toBeLessThan(1)
      await expect(meter).toHaveAttribute(
        'aria-valuetext',
        `${percent(fraction)}% (${completed} / ${total})`,
      )
      expect(await displayedFill(loader)).toBeLessThan(1)
      await page.keyboard.press('Escape')
      await expect(loader).toBeVisible()
      await expect(loader.getByRole('button')).toHaveCount(0)
      release()
      await expect(loader).toHaveCount(0)
      expect(await readProgress(page)).toMatchObject({ completed: total, total, fraction: 1 })
      await expect(page.locator('#trainer h2')).toBeInViewport()
    } finally {
      release()
    }
  })
}

test('HTML 본문보다 먼저 도착한 완료 이벤트를 초기 스냅샷에서 복구한다', async ({ page }) => {
  const bodyGate = Promise.withResolvers()
  const allowApp = await holdRequests(page, '**/assets/index-*.js')
  await page.route('**/hold-document.js', async (route) => {
    await bodyGate.promise
    await route.fulfill({ contentType: 'application/javascript', body: '' })
  })
  await page.route('**/koreanzombiemma/', async (route) => {
    const response = await route.fetch()
    const html = (await response.text()).replace(
      '<body>',
      '<body><script src="hold-document.js"></script>',
    )
    await route.fulfill({ response, body: html })
  })
  try {
    await page.goto('./', { waitUntil: 'commit' })
    await expect
      .poll(() => page.evaluate(() => window.kzSiteData?.progress().completed))
      .toBeGreaterThanOrEqual(siteDataFiles.length)
    const initial = await readProgress(page)
    expect(initial.fraction).toBeGreaterThan(0)
    expect(initial.fraction).toBeLessThan(1)
    await expect(page.locator('#site-loader')).toHaveCount(0)
    bodyGate.resolve()
    const loader = page.locator('#site-loader:modal')
    await expect(loader).toHaveAttribute('data-phase', 'boot')
    await expect
      .poll(async () => Number(await loader.getByRole('progressbar').getAttribute('aria-valuenow')))
      .toBeGreaterThanOrEqual(percent(initial.fraction))
  } finally {
    bodyGate.resolve()
    allowApp()
  }
})
test('빠른 첫 진입에서도 실제 완료량 안에서 물결이 올라와 완전히 채색된 다음 닫힌다', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const samples = []
    window.entranceSamples = samples
    let expected = 0
    let running = false
    let seen = false
    const sample = () => {
      const dialog = document.querySelector('#site-loader')
      const water = dialog?.querySelector('#entrance-waterline path')
      if (!water) {
        if (!seen) requestAnimationFrame(sample)
        return
      }
      seen = true

      const values = water
        .getAttribute('d')
        .match(/-?[\d.]+/g)
        .map(Number)
      const level = values[1]
      samples.push({
        visible: 1 - level,
        time: performance.now(),
        expected,
        bend: values[3] - level,
      })
      requestAnimationFrame(sample)
    }
    window.addEventListener('kz:load-progress', ({ detail }) => {
      expected = detail.fraction
      if (running) return
      running = true
      requestAnimationFrame(sample)
    })
  })
  await page.goto('./')
  await expect(page.locator('#site-loader')).toHaveCount(0)
  const samples = await page.evaluate(() => window.entranceSamples)
  expect(
    samples.some(({ visible, bend }) => visible > 0.01 && visible < 0.99 && Math.abs(bend) > 0.001),
  ).toBe(true)
  expect(samples.every(({ visible, expected }) => visible <= expected + 0.00001)).toBe(true)
  expect(samples.at(-1).visible).toBeCloseTo(1, 4)
  const firstColor = samples.find((sample) => sample.visible > 0.005)
  const fullColor = samples.find((sample) => sample.visible >= 0.999)
  expect(firstColor.visible).toBeLessThan(0.2)
  expect(fullColor.time - firstColor.time).toBeGreaterThan(750)
  expect(fullColor.time - firstColor.time).toBeLessThan(1600)
})

test('동작 줄이기와 느린 공지 응답에서도 임의로 완료되거나 회전하지 않는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  const loadNotices = await holdRequests(page, '**/data/notice.json')
  try {
    await page.goto('schedule', { waitUntil: 'domcontentloaded' })
    const loader = page.locator('#site-loader:modal')
    await expect
      .poll(async () => (await readProgress(page)).completed)
      .toBeGreaterThanOrEqual(siteDataFiles.length - 1)
    const progress = await readProgress(page)
    expect(progress.completed).toBeLessThan(progress.total)
    expect(
      await loader.evaluate((element) => element.getAnimations({ subtree: true }).length),
    ).toBe(0)

    const surface = loader.locator('#entrance-waterline path')
    const previous = await surface.getAttribute('d')
    await page.clock.fastForward(30000)
    await expect(loader).toBeVisible()
    await expect(surface).toHaveAttribute('d', previous)
    loadNotices()
    await expect(loader).toHaveCount(0)
    await expect(page.locator('#schedule h2')).toBeInViewport()
  } finally {
    loadNotices()
  }
})

test('내부 재생 이벤트가 오프라인에서 두 번 연속 채움을 마치고 포커스를 복원한다', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const menu = page.getByRole('button', { name: '메뉴', exact: true })
  await menu.focus()
  await page.context().setOffline(true)
  const requests = []
  page.on('request', (request) => requests.push(request.url()))
  for (let attempt = 0; attempt < 2; attempt++) {
    await dispatchInternalReplay(page)
    const loader = page.locator('#site-loader:modal')
    await expect(loader).toHaveAttribute('data-phase', 'replay')
    expect(await displayedFill(loader)).toBe(0)
    await page.waitForFunction(() => {
      const surface = document.querySelector('#entrance-waterline path')
      const level = surface?.getPointAtLength(0).y
      return level > 0.25 && level < 0.75
    })
    await page.waitForFunction(
      () => document.querySelector('.entrance-paint')?.style.clipPath === 'none',
    )
    expect(await displayedFill(loader)).toBe(1)
    await page.waitForFunction(
      () => document.querySelector('#site-loader')?.dataset.phase === 'leaving',
    )
    await expect(loader).toHaveCount(0)
    await expect(menu).toBeFocused()
  }
  expect(requests).toEqual([])
})

test('내부 이벤트로 열린 오프닝을 키보드로 닫으면 원래 위치에서 계속 탐색할 수 있다', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const menu = page.getByRole('button', { name: '메뉴', exact: true })
  await menu.focus()
  await dispatchInternalReplay(page)
  const loader = page.locator('#site-loader:modal')
  await expect(loader.getByRole('button', { name: '닫기' })).toBeFocused()
  const audit = await new AxeBuilder({ page })
    .include('#site-loader')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(audit.violations.map(({ id }) => id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(loader).toHaveCount(0)
  await expect(menu).toBeFocused()
})

test('한·영 푸터에는 오프닝 다시 보기 컨트롤이 없고 마지막 링크 뒤에서 탭 탐색이 이어진다', async ({
  page,
  context,
  baseURL,
}) => {
  for (const language of ['ko', 'en']) {
    await context.addCookies([{ name: 'kz.lang', value: language, url: baseURL }])
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await expect(page.locator('#site-loader')).toHaveCount(0)
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByText('Copyright © 2026', { exact: true })).toBeVisible()
    const replay = /오프닝 다시 보기|Replay the intro/i
    await expect(footer.getByText(replay)).toHaveCount(0)
    await expect(footer.getByRole('button', { name: replay, includeHidden: true })).toHaveCount(0)
    await expect(footer.getByRole('link', { name: replay, includeHidden: true })).toHaveCount(0)

    const links = footer.getByRole('link')
    await links.first().focus()
    for (const link of await links.all()) {
      await expect(link).toBeFocused()
      await page.keyboard.press('Tab')
    }
    expect(await footer.evaluate((element) => element.contains(document.activeElement))).toBe(false)
  }
})

test('실패한 요청만 전면에서 재시도하고 직접 열었던 섹션에 도착한다', async ({ page }) => {
  let failure = true
  let gymRequests = 0
  await page.route('**/data/gym.json', (route) => {
    gymRequests++
    return route.continue()
  })
  await page.route('**/data/schedule.json', (route) =>
    failure ? route.fulfill({ status: 503, body: '' }) : route.continue(),
  )
  await page.goto('schedule', { waitUntil: 'domcontentloaded' })
  const loader = page.locator('#site-loader:modal')
  await expect(loader).toHaveAttribute('data-phase', 'failed', { timeout: 16000 })
  await expect(loader.getByRole('status')).toContainText('정보를 불러오지 못했습니다.')
  const progress = await readProgress(page)
  expect(progress.completed).toBeLessThan(progress.total)
  await page.keyboard.press('Escape')
  await expect(loader).toBeVisible()
  failure = false
  await loader.getByRole('button', { name: '다시 시도' }).click()
  await expect(loader).toHaveCount(0)
  await expect(page.locator('#schedule h2')).toBeInViewport()
  expect(gymRequests).toBe(1)
})

for (const [name, pattern] of [
  ['진입 스크립트', '**/assets/index-*.js'],
  ['첫 화면 스타일시트', '**/assets/index-*.css'],
  ['대표 사진', '**/images/main/top_*.webp'],
  ['첫 화면 서체', '**/assets/barlow-condensed-*.woff*'],
  ['직접 진입한 영역의 단체 사진', '**/images/trainer/main_*.jpg'],
]) {
  test(`${name} 응답이 실패하면 미완료 상태에서 재시도할 수 있다`, async ({ page }) => {
    let fail = true
    await page.route(pattern, (route) =>
      fail ? route.fulfill({ status: 503, body: '' }) : route.continue(),
    )
    await page.goto('trainer', { waitUntil: 'domcontentloaded' })
    const loader = page.locator('#site-loader:modal')
    await expect(loader).toHaveAttribute('data-phase', 'failed')
    const progress = await readProgress(page)
    expect(progress.completed).toBeLessThan(progress.total)
    expect(progress.fraction).toBeLessThan(1)
    await expect(loader.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow', '100')
    fail = false
    await loader.getByRole('button', { name: '다시 시도' }).click()
    await expect(loader).toHaveCount(0)
    expect((await readProgress(page)).fraction).toBe(1)
    await expect(page.locator('#trainer h2')).toBeInViewport()
  })
}
test.describe('JavaScript가 꺼진 브라우저', () => {
  test.use({ javaScriptEnabled: false })

  test('대표 사진과 체육관 전화, 시간표, 주소를 정적 HTML에서 제공한다', async ({ page }) => {
    await page.goto('./')
    const hero = page.locator('#koreanzombie')
    await expect(hero.getByRole('heading', { name: /코리안좀비 MMA/ })).toBeVisible()
    await expect(hero.getByRole('img', { name: /정찬성/ })).toBeVisible()
    await expect(hero.getByRole('link', { name: '입관 상담' })).toHaveAttribute(
      'href',
      'tel:+8225569924',
    )
    await expect(hero.getByRole('link', { name: '시간표 보기' })).toHaveAttribute(
      'href',
      '/koreanzombiemma/schedule',
    )
    await expect(page.locator('address')).toContainText('역삼로 123')
    await expect(page.locator('#site-loader')).toBeHidden()
  })
})
