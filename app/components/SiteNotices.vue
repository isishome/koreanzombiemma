<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { noticeIsActive, type Notice } from '../content'
import { assetUrl, getCookie, setCookie } from '../shared'

const props = defineProps<{ notices: Notice[] }>()
const { locale, t } = useI18n()

const loadDialog = () => import('./ContentDialog.vue')
const ContentDialog = defineAsyncComponent(loadDialog)
const noticePhoto = ref<HTMLImageElement>()
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const dismissed = ref(new Set<number>())
const suppressed = ref(new Set<string>())
const nextNotice = computed(() => {
  const now = Date.now()
  return props.notices
    .map((notice, index) => ({ notice, index }))
    .find(
      ({ notice, index }) =>
        !dismissed.value.has(index) &&
        !suppressed.value.has(notice.id) &&
        !getCookie(`kz.n.${notice.id}`) &&
        noticeIsActive(notice, now),
    )
})

const imageUrl = computed(() => assetUrl(nextNotice.value?.notice.img || 'images/gym/main_800.jpg'))
const prepareNotice = (event: Event) => {
  if (!nextNotice.value) return
  const pending = (event as CustomEvent<Set<Promise<void>>>).detail
  const image = noticePhoto.value ?? new Image()
  if (!noticePhoto.value) image.src = imageUrl.value
  pending.add(loadDialog().then(() => undefined))
  pending.add(image.decode())
}
const dismiss = (remember = false) => {
  const active = nextNotice.value
  if (!active) return
  if (remember) {
    setCookie(`kz.n.${active.notice.id}`, 'disable', 7)
    suppressed.value.add(active.notice.id)
  }
  dismissed.value.add(active.index)
}
onMounted(() => document.addEventListener('prepare-entry-notice', prepareNotice))
onBeforeUnmount(() => document.removeEventListener('prepare-entry-notice', prepareNotice))
</script>

<template>
  <ContentDialog
    v-if="nextNotice"
    :key="nextNotice.index"
    :open="true"
    :title="nextNotice.notice.title[language]"
    @update:open="
      (open) => {
        if (!open) dismiss()
      }
    "
  >
    <img
      ref="noticePhoto"
      :src="imageUrl"
      alt=""
      class="mb-3 max-h-[40dvh] w-full object-contain"
    />
    <p v-if="nextNotice.notice.contents">{{ nextNotice.notice.contents[language] }}</p>
    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <a
        v-if="nextNotice.notice.link"
        :href="nextNotice.notice.link"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-11 items-center underline"
        >{{ t('go') }}</a
      >
      <button type="button" class="min-h-11 border border-line px-3 py-1" @click="dismiss(true)">
        {{ t('doNotShow') }}
      </button>
    </div>
  </ContentDialog>
</template>
