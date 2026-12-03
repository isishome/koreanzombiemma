import { copyFile, mkdir } from 'node:fs/promises'

// 산출 폴더를 인자로 받는다. 운영 빌드는 dist-root, 기본 빌드는 dist를 쓴다.
const outDir = process.argv[2] ?? 'dist'
const dist = new URL(`../${outDir}/`, import.meta.url)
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
