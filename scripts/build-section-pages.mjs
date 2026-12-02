import { copyFile, mkdir } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const entry = new URL('index.html', dist)
const sections = [
  'koreanzombie',
  'legacy',
  'gym',
  'trainer',
  'program',
  'schedule',
  'contact',
  'zfn',
  'media',
]

// 디렉터리 인덱스를 지원하는 정적 호스트에서도 공유된 섹션 주소가 바로 열린다.
for (const section of sections) {
  const directory = new URL(section + '/', dist)
  await mkdir(directory, { recursive: true })
  await copyFile(entry, new URL('index.html', directory))
}
