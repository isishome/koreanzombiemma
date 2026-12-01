import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const data = (name) =>
  JSON.parse(readFileSync(new URL(`../../public/data/${name}.json`, import.meta.url), 'utf8'))

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.fulfill({ body: '', status: 200 }))
})

test('종목을 열면 설명과 함께 실린 현장 사진이 키보드와 터치 조작을 따라간다', async ({
  page,
  isMobile,
}) => {
  const { program: programs } = data('program')
  const requested = []
  page.on('request', (request) => {
    if (request.resourceType() === 'image') requested.push(new URL(request.url()).pathname)
  })
  await page.goto('program')
  await expect(page.locator('#site-loader')).toBeHidden()
  const section = page.locator('#program')
  const open = section.locator('details[open]')
  const firstPhoto = section.locator('figure:visible img')
  await expect(firstPhoto).toBeVisible()
  await firstPhoto.evaluate((image) => image.decode())
  await expect(open.locator('p')).toHaveText(programs[0].desc.ko)
  await expect(section.locator('figcaption:visible')).toHaveText(programs[0].photo.caption.ko)
  expect(requested.some((path) => /\/gym_(07|10)_/.test(path))).toBe(false)

  const jiuJitsu = programs[1]
  const summary = section.locator('summary').filter({ hasText: jiuJitsu.name.ko })
  if (isMobile) {
    await summary.tap()
  } else {
    await summary.focus()
    await page.keyboard.press('Space')
    await expect(summary).toBeFocused()
  }
  await expect(open.locator('p')).toHaveText(jiuJitsu.desc.ko)
  const photo = section.locator('figure:visible img')
  await expect(section.locator('figcaption:visible')).toHaveText(jiuJitsu.photo.caption.ko)
  await photo.evaluate((image) => image.decode())
  expect(await photo.evaluate((image) => image.currentSrc)).toContain(
    jiuJitsu.photo.webpPrefix || jiuJitsu.photo.prefix,
  )
  if (isMobile) {
    const selection = await open.locator('summary').boundingBox()
    const frame = await photo.boundingBox()
    expect(frame.y).toBeGreaterThanOrEqual(selection.y + selection.height - 1)
    expect(frame.y).toBeLessThan(selection.y + page.viewportSize().height / 2)
    await expect(photo).toBeInViewport()
  }
})

test('먼저 선택한 사진이 늦게 도착해도 마지막 종목의 영문 사진과 설명이 표시되고 저감 모션이 적용된다', async ({
  page,
  context,
  baseURL,
}) => {
  const { program: programs } = data('program')
  const crossfit = programs.at(-1)
  const boxing = programs[2]
  const latePhoto = `**/${crossfit.photo.webpPrefix || crossfit.photo.prefix}*`
  const hold = Promise.withResolvers()
  await context.addCookies([{ name: 'kz.lang', value: 'en', url: baseURL }])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(latePhoto, async (route) => {
    await hold.promise
    await route.continue()
  })
  await page.goto('program')
  await expect(page.locator('#site-loader')).toBeHidden()
  const section = page.locator('#program')
  const crossfitSummary = section.locator('summary').filter({ hasText: crossfit.name.en })
  const boxingSummary = section.locator('summary').filter({ hasText: boxing.name.en })
  const delivered = page.waitForRequest(latePhoto)
  try {
    await crossfitSummary.click()
    await delivered
    await boxingSummary.focus()
    await page.keyboard.press('Enter')
    await expect(section.locator('details[open] p')).toHaveText(boxing.desc.en)
    await expect(section.locator('figcaption:visible')).toHaveText(boxing.photo.caption.en)
  } finally {
    hold.resolve()
  }
  const response = await (await delivered).response()
  if (response) await response.finished()
  const photo = section.locator('figure:visible img')
  await photo.evaluate((image) => image.decode())
  expect(await photo.evaluate((image) => image.currentSrc)).toContain(
    boxing.photo.webpPrefix || boxing.photo.prefix,
  )
  await expect(photo).toHaveCSS('animation-name', 'none')
  await expect(boxingSummary).toBeFocused()
})

test('일정표는 데스크톱에서 주간 수업을, 모바일에서 선택한 하루의 수업을 시간순으로 보여 준다', async ({
  page,
  isMobile,
}) => {
  const { schedule } = data('schedule')
  await page.goto('schedule')
  await expect(page.locator('#site-loader')).toBeHidden()
  const section = page.locator('#schedule')
  const chooseDay = section.getByRole('group', { name: '수업 요일' })
  if (!isMobile) {
    const table = section.getByRole('table', { name: '일정표' })
    await expect(table).toBeVisible()
    await expect(table.getByRole('columnheader')).toHaveCount(Object.keys(schedule).length + 1)
    await expect(table.getByRole('button')).toHaveCount(Object.values(schedule).flat().length)
    await expect(chooseDay).toBeHidden()
    return
  }

  await expect(section.getByRole('table')).toBeHidden()
  const dayNames = { mon: '월요일', sat: '토요일' }
  const buttons = section.locator('.agenda-classes').getByRole('button')
  for (const day of ['mon', 'sat']) {
    const dayButton = chooseDay.getByRole('button', { name: dayNames[day] })
    await dayButton.click()
    await expect(dayButton).toHaveAttribute('aria-pressed', 'true')
    const classes = schedule[day]
    await expect(section.getByRole('listitem')).toHaveCount(classes.length)
    await expect(buttons).toHaveCount(classes.length)
    for (const [index, item] of classes.entries()) {
      const row = section.getByRole('listitem').nth(index)
      await expect(row.locator(`time[datetime="${item.start}"]`)).toHaveText(item.start)
      await expect(row).toContainText(item.program.ko)
      await expect(row).toContainText(item.fixed || item.end)
    }
  }
  const saturdayClass = buttons.first()
  await saturdayClass.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: schedule.sat[0].program.ko })
  await expect(dialog).toContainText('토요일')
  await expect(dialog).toContainText(schedule.sat[0].end)
  await page.keyboard.press('Escape')
  await expect(saturdayClass).toBeFocused()
})
