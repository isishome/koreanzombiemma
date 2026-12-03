import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('체육관 사진은 갤러리가 가까워지고 가로 화면에 들어올 때 읽는다', async ({ page }) => {
  const thumbnails = []
  const interaction = []
  page.on('request', (request) => {
    if (request.url().includes('/images/gym/gym_')) thumbnails.push(request.url())
    if (request.url().includes('/GalleryDrag-')) interaction.push(request.url())
  })
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const photos = page.locator('#gym .gallery-track button')
  await expect(photos).toHaveCount(12)
  await expect(photos.locator('img')).toHaveCount(0)
  expect(thumbnails).toEqual([])
  expect(interaction).toEqual([])
  await photos.first().scrollIntoViewIfNeeded()
  await expect(photos.first().locator('img')).toBeVisible()
  await expect
    .poll(() =>
      photos
        .first()
        .locator('img')
        .evaluate((image) => image.currentSrc),
    )
    .toMatch(/\.webp$/)
  // 끝과 처음이 이어져 마지막 사진은 첫 사진 왼쪽에 보이므로, 가운데 사진으로 지연 로딩을 확인한다.
  await expect(photos.nth(6).locator('img')).toHaveCount(0)
  const gallery = page.locator('#gym').getByRole('region', { name: '체육관' })
  await expect(gallery).toHaveAttribute('data-draggable', 'true')
  expect(interaction).toHaveLength(1)
  await gallery.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(photos.last().locator('img')).toBeVisible()
  await expect(photos.last()).toBeInViewport()
})

test('사진을 직접 끌면 다음 컷에 정렬되고 드래그로는 대화상자가 열리지 않는다', async ({
  page,
  isMobile,
}) => {
  await page.goto('gym')
  await expect(page.locator('#site-loader')).toBeHidden()
  const gallery = page.locator('#gym').getByRole('region', { name: '체육관' })
  await gallery.scrollIntoViewIfNeeded()
  await expect(gallery).toHaveAttribute('data-draggable', 'true')
  const first = gallery.getByRole('button').first()
  await expect(first).toHaveAttribute('aria-current', 'true')
  const box = await first.boundingBox()
  const y = Math.round(box.y + Math.min(100, box.height / 2))
  const from = Math.round(box.x + box.width * 0.85)
  const to = Math.round(box.x + box.width * 0.12)
  if (isMobile) {
    const touch = await page.context().newCDPSession(page)
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: from, y }],
    })
    for (let step = 1; step <= 8; step++) {
      const x = Math.round(from + ((to - from) * step) / 8)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await touch.detach()
  } else {
    await page.mouse.move(from, y)
    await page.mouse.down()
    await page.mouse.move(to, y, { steps: 18 })
    await page.mouse.up()
  }
  await expect(first).not.toHaveAttribute('aria-current', 'true')
  const active = gallery.locator('[aria-current="true"]')
  await expect(active).toBeInViewport({ ratio: 0.9 })
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await active.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(active).toBeFocused()
})

for (const mode of ['모션 감소', '청크 수신 실패']) {
  test(`${mode} 상태에서도 다음 사진을 보고 열 수 있다`, async ({ page }) => {
    if (mode === '모션 감소') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.route('**/GalleryDrag-*.js', (route) => route.abort())
    await page.goto('gym')
    await expect(page.locator('#site-loader')).toBeHidden()
    const section = page.locator('#gym')
    const gallery = section.getByRole('region', { name: '체육관' })
    await gallery.scrollIntoViewIfNeeded()
    await section.getByRole('button', { name: '다음 사진' }).click()
    const second = gallery.getByRole('button').nth(1)
    await expect(gallery).toHaveAttribute('data-draggable', 'false')
    await expect(second).toHaveAttribute('aria-current', 'true')
    await expect(second).toBeInViewport({ ratio: 0.9 })
    await second.click()
    await expect(page.getByRole('dialog', { name: '체육관 전경' })).toBeVisible()
  })
}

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
  await expect(page.locator('#site-loader')).toBeHidden()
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

  // 재생 중에는 같은 자리의 버튼으로 표지 사진에 돌아갈 수 있다.
  const back = legacy.getByRole('button', { name: '사진으로 돌아가기' })
  await back.click()
  await expect(legacy.locator('video')).toHaveCount(0)
  await expect(legacy.locator('.video-preview img')).toBeVisible()
  await expect(play).toBeFocused()

  // 끝까지 재생하면 표지 사진으로 돌아간다.
  await play.click()
  await legacy.locator('video').dispatchEvent('ended')
  await expect(legacy.locator('video')).toHaveCount(0)
  await expect(legacy.locator('.video-preview img')).toBeVisible()
})
