import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const { awards } = JSON.parse(readFileSync('public/data/awards.json', 'utf8'))

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('첫 화면은 정찬성 사진과 인사말, 수상 이력 띠, 상담과 시간표 경로를 보여 준다', async ({
  page,
  isMobile,
}) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  const hero = page.locator('#koreanzombie')
  const photo = hero.getByRole('img', { name: '경기장에서 위를 올려다보는 정찬성' })
  await expect.poll(() => photo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true)
  await expect(hero.getByRole('blockquote')).toHaveText(
    '힘든 걸 즐길 수 있는 체육관을 만들겠습니다',
  )

  const strip = hero.getByRole('list', { name: '주요 경력' })
  await expect(strip.getByRole('listitem')).toHaveCount(awards.length)
  await expect(strip.getByRole('listitem').first()).toHaveText(awards[0].desc.ko)

  const bar = page.getByRole('navigation', { name: '빠른 연락' })
  const heroCall = hero.getByRole('link', { name: /입관 상담/ })
  if (isMobile) {
    await expect(heroCall).toBeHidden()
    await expect(bar.getByRole('link', { name: '입관 상담' })).toHaveAttribute(
      'href',
      'tel:+8225569924',
    )
    await bar.getByRole('link', { name: '시간표 보기' }).click()
    await expect(page.locator('#schedule h2')).toBeInViewport()
    // 페이지 끝까지 내려도 저작권 줄이 하단 고정 바에 가려지지 않아야 한다.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect
      .poll(async () => {
        const credit = await page.locator('.site-credit').boundingBox()
        const barBox = await bar.boundingBox()
        return credit.y + credit.height <= barBox.y + 1
      })
      .toBe(true)
    return
  }
  await expect(bar).toBeHidden()
  // 데스크톱은 상담 버튼이 이메일로 연결되고 주소를 함께 보여 준다.
  await expect(heroCall).toHaveAttribute('href', 'mailto:sy8900@hanmail.net')
  await expect(heroCall).toContainText('sy8900@hanmail.net')
  await expect(page.locator('.header-call')).toHaveAttribute('href', 'mailto:sy8900@hanmail.net')
  await hero.getByRole('link', { name: '시간표 보기' }).click()
  await expect(page.locator('#schedule h2')).toBeInViewport()
})

test('영문으로 바꾸면 첫 화면 문구와 수상 이력이 영문으로 바뀐다', async ({ page }) => {
  await page.goto('./')
  await expect(page.locator('#site-loader')).toBeHidden()
  await page.getByRole('button', { name: '메뉴' }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: 'English' }).click()
  const hero = page.locator('#koreanzombie')
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
    'Korean Zombie MMA · Yeoksam, Seoul',
  )
  await expect(hero.getByRole('list', { name: 'Career highlights' })).toContainText(
    awards[1].desc.en,
  )
})
