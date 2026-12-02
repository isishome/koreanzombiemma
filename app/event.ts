import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { siteContentQuery } from './content'

const dayLength = 86400000

// 경기일이 서울 현지에서 끝나는 순간을 대회 기간의 끝으로 본다.
export const eventEndsAt = (day: string): number => Date.parse(`${day}T00:00:00+09:00`) + dayLength

// 첫 화면 배너와 대회 구간이 같은 대회 기간 판단을 쓴다.
export const useUpcomingEvent = () => {
  const { data } = useQuery(siteContentQuery)
  const now = ref(Date.now())
  let timer: number | undefined

  const endsAt = computed(() => {
    const event = data.value?.event
    if (event?.status !== 'scheduled') return 0
    return eventEndsAt(event.day)
  })
  const upcoming = computed(() => (now.value < endsAt.value ? data.value?.event : undefined))

  const refresh = () => {
    now.value = Date.now()
    const remaining = endsAt.value - now.value
    if (remaining > 0) timer = window.setTimeout(refresh, Math.min(remaining, dayLength))
  }

  watch(
    endsAt,
    () => {
      window.clearTimeout(timer)
      refresh()
    },
    { immediate: true },
  )

  onBeforeUnmount(() => window.clearTimeout(timer))

  return { upcoming, endsAt }
}
