import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const { gallery: trainers } = JSON.parse(
  readFileSync(new URL('../../public/data/trainer.json', import.meta.url), 'utf8'),
)

// 허벅지까지 나온 홍준영과 상반신만 나온 김민우 원본에서 측정한 눈의 세로 위치다.
const eyeHeights = {
  'images/trainer/hjy.jpg': 0.273,
  'images/trainer/kmw.png': 0.314,
}

const measurePortrait = async (container, trainer) => {
  const image = container.locator('.trainer-portrait').getByRole('img', { name: trainer.name.ko })
  const geometry = await image.evaluate(async (element) => {
    await element.decode()
    const frame = element.closest('.trainer-portrait').getBoundingClientRect()
    const photo = element.getBoundingClientRect()
    return {
      ratio: frame.width / frame.height,
      left: (photo.left - frame.left) / frame.width,
      top: (photo.top - frame.top) / frame.height,
      width: photo.width / frame.width,
      height: photo.height / frame.height,
      source: new URL(element.src).pathname,
      mask: getComputedStyle(element).maskImage,
    }
  })
  expect(geometry.ratio).toBeCloseTo(2 / 3, 3)
  expect(geometry.source).toMatch(`/${trainer.src}`)
  expect(geometry.mask).toContain(trainer.framing.mask)
  const eyeHeight = eyeHeights[trainer.src]
  if (eyeHeight !== undefined) {
    expect(geometry.top + geometry.height * eyeHeight).toBeCloseTo(0.35, 1)
  }
  return geometry
}

test('모든 트레이너의 카드와 상세 사진이 같은 2:3 구도를 유지한다', async ({ page, isMobile }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
  await page.goto('trainer')
  await expect(page.locator('#site-loader')).toBeHidden()
  const gallery = page.locator('#trainer').getByRole('region')
  await expect(gallery.getByRole('button')).toHaveCount(trainers.length)
  await gallery.scrollIntoViewIfNeeded()
  await gallery.focus()

  for (const trainer of trainers) {
    await page.keyboard.press('ArrowRight')
    const card = gallery.getByRole('button', { name: trainer.name.ko, exact: true })
    await expect(card).toBeFocused()
    const thumbnail = await measurePortrait(card, trainer)
    if (isMobile) await card.tap()
    else await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: trainer.name.ko, exact: true })
    const detail = await measurePortrait(dialog, trainer)
    for (const dimension of ['left', 'top', 'width', 'height']) {
      expect(detail[dimension]).toBeCloseTo(thumbnail[dimension], 2)
    }
    await page.keyboard.press('Escape')
    await expect(card).toBeFocused()
  }
  await expect(page.locator('#gym .trainer-portrait')).toHaveCount(0)
})

test('정찬성 원본의 양쪽 볼을 보존하고 귓바퀴 위 배경을 분리한다', async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
  await page.goto('trainer')
  await expect(page.locator('#site-loader')).toBeHidden()
  const card = page.locator('#trainer').getByRole('button', { name: '정찬성', exact: true })
  await card.scrollIntoViewIfNeeded()
  const photo = card.getByRole('img', { name: '정찬성', exact: true })
  const coverage = await photo.evaluate(async (element) => {
    const maskUrl = getComputedStyle(element).maskImage.match(/^url\("(.+)"\)$/)[1]
    const mask = new Image()
    mask.src = maskUrl
    await mask.decode()
    // 원본 683×683에서 확인한 양쪽 볼과 귀 주변의 좌표다.
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 683
    const context = canvas.getContext('2d')
    context.drawImage(mask, 0, 0, canvas.width, canvas.height)
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    const alpha = (x, y) => pixels[(y * canvas.width + x) * 4 + 3]
    return { cheeks: [alpha(285, 230), alpha(391, 205), alpha(391, 220)], earGap: alpha(406, 148) }
  })
  expect(Math.min(...coverage.cheeks)).toBeGreaterThan(235)
  expect(coverage.earGap).toBeLessThan(20)
})

test('마지막과 첫 트레이너 사이도 양방향으로 넘기는 동안 같은 사진 간격을 유지한다', async ({
  page,
}) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
  await page.goto('trainer')
  await expect(page.locator('#site-loader')).toBeHidden()
  const section = page.locator('#trainer')
  const gallery = section.getByRole('region')
  await gallery.scrollIntoViewIfNeeded()
  await expect(gallery).toHaveAttribute('data-draggable', 'true')
  const photos = gallery.locator('.gallery-photo')
  const normalGap = await photos.evaluateAll(([first, second]) => {
    return second.getBoundingClientRect().left - first.getBoundingClientRect().right
  })
  expect(normalGap).toBeGreaterThan(1)

  for (const direction of ['이전 사진', '다음 사진']) {
    const targetIndex = direction === '이전 사진' ? trainers.length - 1 : 0
    const [frames] = await Promise.all([
      gallery.evaluate(async (viewport, targetIndex) => {
        const photos = viewport.querySelectorAll('.gallery-photo')
        const first = photos[0]
        const last = photos[photos.length - 1]
        const target = photos[targetIndex]
        const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2
        const frames = []
        for (let frame = 0; frame < 150; frame++) {
          await new Promise(requestAnimationFrame)
          const bounds = target.getBoundingClientRect()
          const distance = Math.abs(bounds.left + bounds.width / 2 - center)
          const gap = first.getBoundingClientRect().left - last.getBoundingClientRect().right
          frames.push({ gap, distance })
          if (distance < 1) break
        }
        return frames
      }, targetIndex),
      section.getByRole('button', { name: direction, exact: true }).click(),
    ])
    expect(frames.at(-1).distance).toBeLessThan(1)
    expect(frames.some(({ distance }) => distance > 2 && distance < frames[0].distance - 2)).toBe(
      true,
    )
    expect(Math.max(...frames.map(({ gap }) => Math.abs(gap - normalGap)))).toBeLessThan(1)
    await expect(gallery.getByRole('button').nth(targetIndex)).toHaveAttribute(
      'aria-current',
      'true',
    )
  }
})
