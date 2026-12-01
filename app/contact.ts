import { computed, onBeforeUnmount, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { MainContent } from './content'
import { phoneLink } from './shared'

// 마우스처럼 정밀한 포인터로 조작하는 기기는 전화를 걸 수 없는 경우가 많아 이메일로 연결한다.
const desktopQuery = '(hover: hover) and (pointer: fine)'

export const useContactLink = (main: Ref<Pick<MainContent, 'phone' | 'email'>>) => {
  const { locale } = useI18n()
  const media = window.matchMedia(desktopQuery)
  const desktop = ref(media.matches)

  const update = (event: MediaQueryListEvent) => {
    desktop.value = event.matches
  }
  media.addEventListener('change', update)
  onBeforeUnmount(() => media.removeEventListener('change', update))

  const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
  const href = computed(() =>
    desktop.value ? `mailto:${main.value.email.ko}` : phoneLink(main.value.phone.ko),
  )
  const label = computed(() =>
    desktop.value ? main.value.email[language.value] : main.value.phone[language.value],
  )
  return { href, label }
}
