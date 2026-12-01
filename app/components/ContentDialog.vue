<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ title: string; returnFocus?: HTMLElement }>()
const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

const restoreFocus = (event: Event) => {
  if (!props.returnFocus?.isConnected) return
  event.preventDefault()
  props.returnFocus.focus({ preventScroll: true })
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/70" />
      <DialogContent
        :aria-describedby="undefined"
        class="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[min(92vw,42rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-line bg-surface p-5 text-text sm:p-7"
        @close-auto-focus="restoreFocus"
      >
        <div class="mb-4 flex items-center justify-between gap-4 border-b border-line pb-3">
          <DialogTitle class="text-xl font-bold">{{ title }}</DialogTitle>
          <DialogClose class="min-h-11 shrink-0 border border-line px-4 py-1 font-semibold">{{
            t('contentClose')
          }}</DialogClose>
        </div>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
