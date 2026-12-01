import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { assetUrl } from '../shared'
import ContentDialog from './ContentDialog.vue'

const meta = {
  title: '콘텐츠/상세 대화상자',
  component: ContentDialog,
  args: { title: '로비' },
  render: (args) => ({
    components: { ContentDialog },
    setup: () => ({ args, src: assetUrl('images/gym/gym_01_800.jpg') }),
    template: `
      <ContentDialog :title="args.title">
        <template #trigger>
          <button type="button" class="rounded border px-3 py-1">{{ args.title }}</button>
        </template>
        <img :src="src" :alt="args.title" />
      </ContentDialog>
    `,
  }),
} satisfies Meta<typeof ContentDialog>

export default meta
export const 사진상세: StoryObj<typeof meta> = {}
