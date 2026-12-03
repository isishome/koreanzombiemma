import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { entryAssetPlan } from './scripts/entry-assets.mjs'

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url))

const injectEntryPlan = (html, ctx, base) => {
  const plan = entryAssetPlan(html, ctx, base)
  const assets = [...plan.modules, plan.header, plan.font].filter(Boolean)
  const total = Object.keys(plan.data).length + new Set(assets.map((asset) => asset.path)).size + 2
  const metadata = JSON.stringify(plan).replaceAll('&', '&amp;').replaceAll("'", '&#39;')
  const script = readFileSync(fromRoot('./app/content-bootstrap.js'), 'utf8')
  return html
    .replaceAll('{{entrance.total}}', String(total))
    .replace(
      '<!-- site-content-bootstrap -->',
      () => `<script data-plan='${metadata}' data-base="${base}">${script}</script>`,
    )
    .replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi, (link) => {
      if (!ctx.bundle) return link
      const preload = link.replace(
        'rel="stylesheet"',
        `rel="preload" as="style" data-entry-style onload="this.onload=null;this.rel='stylesheet'"`,
      )
      return `${preload}<noscript>${link}</noscript>`
    })
}
const startSiteData = (base) => ({
  name: 'site-content-bootstrap',
  transformIndexHtml: {
    order: 'post',
    handler: (html, ctx) => (ctx.server ? injectEntryPlan(html, ctx, base) : html),
  },
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const index = bundle['index.html']
      if (index?.type === 'asset')
        index.source = injectEntryPlan(String(index.source), { bundle }, base)
    },
  },
})

const brandEntrance = {
  name: 'brand-entrance',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => {
      const read = (path) => readFileSync(fromRoot(path), 'utf8')
      const labels = Object.fromEntries(
        ['ko', 'en'].map((locale) => [
          locale,
          JSON.parse(read(`./app/locales/${locale}.json`)).entrance,
        ]),
      )
      return html
        .replace('{{entrance.labels}}', () =>
          JSON.stringify(labels)
            .replaceAll('&', '&amp;')
            .replaceAll('"', '&quot;')
            .replaceAll('<', '&lt;'),
        )
        .replace('<!-- entrance-style -->', () => `<style>${read('./app/entrance.css')}</style>`)
        .replace('<!-- entrance-taegeuk -->', () => read('./app/assets/entrance-taegeuk.svg'))
        .replace('<!-- entrance-zombie -->', () => read('./app/assets/entrance-zombie.svg'))
        .replace('<!-- entrance-boot -->', () => `<script>${read('./app/entrance.js')}</script>`)
    },
  },
}

const staticGymDetails = {
  name: 'static-gym-details',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => {
      const gym = JSON.parse(readFileSync(fromRoot('./public/data/main.json'), 'utf8'))
      const values = {
        title: gym.title.ko,
        name: gym.name.ko,
        phone: gym.phone.ko,
        tel: `tel:+82${gym.phone.ko.replace(/\D/g, '').replace(/^0/, '')}`,
        address: gym.address.ko,
      }
      return html.replace(/\{\{gym\.(title|name|phone|tel|address)\}\}/g, (_match, field) =>
        values[field]
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('"', '&quot;'),
      )
    },
  },
}

// 시험 배포(GitHub Pages)는 /koreanzombiemma/ 아래, 운영 배포는 도메인 루트에서 열린다.
// 운영 빌드는 `--mode root`로 만들고, 브라우저 테스트가 쓰는 dist/와 섞이지 않게 따로 둔다.
export default defineConfig(({ command, mode, isPreview }) => {
  const isDevServer = command === 'serve' && !isPreview
  const isRootDeploy = mode === 'root'
  const base = isDevServer || isRootDeploy ? '/' : '/koreanzombiemma/'
  const outDir = isRootDeploy ? './dist-root' : './dist'
  return {
    root: fromRoot('./app'),
    publicDir: fromRoot('./public'),
    base,
    plugins: [startSiteData(base), staticGymDetails, brandEntrance, vue(), tailwindcss()],
    build: {
      outDir: fromRoot(outDir),
      emptyOutDir: true,
    },
  }
})
