import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

const data = (name) =>
  JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url), 'utf8'))

test('두 언어로 체육관을 찾고 수업 시간을 확인할 수 있다', () => {
  const main = data('main')
  const { schedule } = data('schedule')
  for (const language of ['ko', 'en']) {
    for (const key of ['address', 'phone', 'email']) assert.ok(main[key][language])
    for (const [day, classes] of Object.entries(schedule)) {
      assert.ok(classes.length, day)
      for (const entry of classes) {
        assert.ok(entry.program[language])
        assert.match(entry.start, /^\d{1,2}:\d{2}$/)
        assert.ok(entry.end || entry.fixed)
      }
    }
  }
})

test('갤러리와 연혁에 연결된 로컬 사진 및 화면 크기별 사진이 존재한다', () => {
  const images = [
    ...data('master').gallery,
    ...data('gym').gallery,
    ...data('trainer').gallery,
    ...data('awards').awards,
  ]
  for (const image of images) {
    const sources = [image.srcset, image.thumbnailSrcset]
      .filter(Boolean)
      .flatMap((srcset) => srcset.split(',').map((item) => item.trim().split(/\s+/)[0]))
    for (const path of [image.src, image.framing?.mask, ...sources].filter(Boolean)) {
      assert.ok(existsSync(new URL(`../public/${path}`, import.meta.url)), path)
    }
  }
})
