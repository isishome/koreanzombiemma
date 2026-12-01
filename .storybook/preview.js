import { setup } from '@storybook/vue3-vite'
import { i18n } from '../app/i18n'
import '../app/styles.css'

setup((app) => app.use(i18n))
