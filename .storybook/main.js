import { fileURLToPath } from 'node:url'

export default {
  framework: '@storybook/vue3-vite',
  stories: ['../app/**/*.stories.ts'],
  staticDirs: ['../public'],
  viteFinal: async (config) => ({
    ...config,
    root: fileURLToPath(new URL('../', import.meta.url)),
    base: './',
    publicDir: false,
  }),
}
