<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { X } from '@lucide/vue'
import type { FightNight } from '../content'
import { getCookie, setCookie } from '../shared'

const props = defineProps<{ event: FightNight; endsAt: number }>()

const { t, locale } = useI18n()

const dayLength = 86400000
// 대회마다 따로 기억해 다음 대회는 다시 알린다.
const cookieName = `kz.zfn.${props.event.day}`
const dismissed = ref(getCookie(cookieName) === 'closed')
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const eventDate = computed(() =>
  new Intl.DateTimeFormat(language.value, {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${props.event.day}T00:00:00Z`)),
)
const daysLeft = computed(() => {
  const start = Date.parse(`${props.event.day}T00:00:00+09:00`)
  return Math.ceil((start - Date.now()) / dayLength)
})

const close = () => {
  dismissed.value = true
  const days = Math.max(1, Math.ceil((props.endsAt - Date.now()) / dayLength))
  setCookie(cookieName, 'closed', days)
}
</script>

<template>
  <aside v-if="!dismissed" class="event-banner" :aria-label="t('event.navigation')">
    <div class="banner-inner">
      <RouterLink class="banner-link" :to="{ name: 'section', params: { sec: 'zfn' } }">
        <strong class="banner-countdown">
          {{ daysLeft > 0 ? t('event.daysLeft', { days: daysLeft }) : t('event.today') }}
        </strong>
        <span class="banner-title">{{ event.edition }}</span>
        <span class="banner-name">{{ event.title[language] }}</span>
        <span class="banner-meta">{{ eventDate }}</span>
        <span class="banner-meta">{{ event.venue[language] }}</span>
        <span class="banner-more">{{ t('event.bannerMore') }}</span>
      </RouterLink>
      <button
        type="button"
        class="banner-close"
        :aria-label="t('event.bannerClose')"
        @click="close"
      >
        <X aria-hidden="true" />
      </button>
    </div>
  </aside>
</template>

<style scoped>
/* 대회 전까지 상단 메뉴 위에 두는 알림 띠 */
.event-banner {
  background: var(--color-brand);
  color: var(--color-on-brand);
}
.banner-inner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: var(--site-width);
  height: var(--event-banner-height);
  margin-inline: auto;
  padding-inline: var(--site-gutter);
}
.banner-link {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.4rem 1rem;
  min-width: 0;
  min-height: var(--control-size);
  overflow: hidden;
  font-size: 0.92rem;
  font-weight: 600;
  white-space: nowrap;
}
.banner-countdown {
  font: 800 1.15rem/1 var(--font-brand);
  letter-spacing: 0.03em;
}
.banner-title {
  font: 800 1.05rem/1 var(--font-brand);
  letter-spacing: 0.06em;
}
.banner-name {
  font-weight: 800;
}
.banner-meta::before {
  content: '·';
  margin-inline-end: 1rem;
}
.banner-more {
  margin-inline-start: auto;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
.banner-link:hover .banner-more {
  text-decoration-thickness: 2px;
}
.banner-close {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--control-size);
  height: var(--control-size);
  cursor: pointer;
}
.banner-close svg {
  width: 1.15rem;
  height: 1.15rem;
}
.event-banner :focus-visible {
  outline-color: var(--color-on-brand);
}
@media (max-width: 47.99rem) {
  /* 좁은 화면에서는 남은 일수와 대회명만 남긴다 */
  .banner-title,
  .banner-meta {
    display: none;
  }
  .banner-name {
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
