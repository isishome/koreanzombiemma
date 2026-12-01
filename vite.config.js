import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url))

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

// 상담 링크는 HTML에서 바로 작동하므로 첫 사진과 스타일을 먼저 전송한다.
const prioritizeFirstPaint = {
  name: 'prioritize-first-paint',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html.replace(
        '<script type="module" crossorigin',
        '<script type="module" fetchpriority="low" crossorigin',
      ),
  },
}

export default defineConfig(({ command, isPreview }) => ({
  root: fromRoot('./app'),
  publicDir: fromRoot('./public'),
  base: command === 'build' || isPreview ? '/koreanzombiemma/' : '/',
  plugins: [staticGymDetails, prioritizeFirstPaint, vue(), tailwindcss()],
  build: {
    outDir: fromRoot('./dist'),
    emptyOutDir: true,
  },
}))
