import { statSync } from 'node:fs'
import { siteDataFiles } from '../app/site-data.ts'

const publicRoot = new URL('../public/', import.meta.url)
const publicAsset = (path) => ({ path, bytes: statSync(new URL(path, publicRoot)).size })
const bundleAsset = (file) => ({
  path: file.fileName,
  bytes: Buffer.byteLength(file.type === 'chunk' ? file.code : file.source),
})

export function entryAssetPlan(html, ctx, base) {
  const relative = (url) => {
    const path = url.replace('%BASE_URL%', base)
    return path.startsWith(base) ? path.slice(base.length) : path
  }
  const picture = html.match(/<picture\b[^>]*>[\s\S]*?<\/picture>/i)?.[0]
  if (!picture) throw new Error('첫 장면의 사진을 찾을 수 없습니다.')
  const hero = new Map()
  for (const [, srcset] of picture.matchAll(/\bsrcset="([^"]+)"/gi)) {
    for (const candidate of srcset.split(',')) {
      const [url, descriptor] = candidate.trim().split(/\s+/)
      const width = /^(\d+)w$/.exec(descriptor)?.[1]
      if (!width) throw new Error(`첫 장면 사진의 너비를 확인할 수 없습니다. ${candidate}`)
      const path = relative(url)
      hero.set(path, { ...publicAsset(path), width: Number(width) })
    }
  }
  if (!hero.size) throw new Error('첫 장면의 반응형 사진 후보가 없습니다.')
  const plan = {
    modules: [],
    font: null,
    header: publicAsset('images/main/logosss.png'),
    scenes: publicAsset('images/editorial/training-scenes.jpg'),
    hero: [...hero.values()],
    data: Object.fromEntries(
      siteDataFiles.map((name) => [name, publicAsset(`data/${name}.json`).bytes]),
    ),
  }
  if (!ctx.bundle) return plan

  const files = Object.values(ctx.bundle)
  const chunks = files.filter((file) => file.type === 'chunk')
  const endsWith = (id, suffix) => id?.replaceAll('\\', '/').endsWith(suffix)
  const entry =
    ctx.chunk ?? chunks.find((file) => file.isEntry && endsWith(file.facadeModuleId, '/index.html'))
  const route = chunks.find((file) =>
    file.moduleIds.some((id) => endsWith(id, '/app/SiteContent.vue')),
  )
  if (!entry || !route) throw new Error('첫 화면에 필요한 진입 청크를 찾을 수 없습니다.')

  const included = new Set()
  const include = (path) => {
    if (included.has(path)) return
    const file = ctx.bundle[path]
    if (!file) throw new Error(`진입 파일을 찾을 수 없습니다. ${path}`)
    included.add(path)
    plan.modules.push(bundleAsset(file))
    if (file.type === 'chunk') {
      file.imports.forEach(include)
      file.viteMetadata?.importedCss.forEach(include)
    }
  }
  include(entry.fileName)
  include(route.fileName)

  const fontLink = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .find((tag) => /\bas="font"/i.test(tag) && /\brel="preload"/i.test(tag))
  const fontHref = fontLink?.match(/\bhref="([^"]+)"/i)?.[1]
  // Vite의 HTML 변환 훅에서는 글꼴 href가 아직 내부 에셋 토큰일 수 있다.
  const font =
    fontHref &&
    (ctx.bundle[relative(fontHref)] ??
      files.find(
        (file) =>
          file.type === 'asset' && file.names.includes('barlow-condensed-latin-800-normal.woff2'),
      ))
  if (!font) throw new Error('미리 불러올 첫 화면 글꼴을 찾을 수 없습니다.')
  plan.font = bundleAsset(font)
  return plan
}
