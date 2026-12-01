<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { ArrowUpRight } from '@lucide/vue'
import { assetUrl } from '../shared'
import type { LocalizedText } from '../content'

interface FightNight {
  title: LocalizedText
  edition: string
  day: string
  venue: LocalizedText
  status: string
  officialUrl: string
  ticketLinks: { name: LocalizedText; url: string }[]
}

const { t, locale } = useI18n()
const { data } = useQuery({
  queryKey: ['zfn-event'],
  queryFn: async ({ signal }): Promise<FightNight> => {
    const response = await fetch(assetUrl('data/zfn.json'), { signal })
    if (!response.ok) throw new Error(`ZFN: HTTP ${response.status}`)
    return response.json()
  },
})
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const now = ref(Date.now())
// 한국에서 열리는 대회는 현지 경기일이 끝나면 예매처 노출을 종료한다.
const expiresAt = computed(() =>
  data.value ? Date.parse(data.value.day + 'T00:00:00+09:00') + 86400000 : 0,
)
const upcoming = computed(() =>
  data.value?.status === 'scheduled' && now.value < expiresAt.value ? data.value : undefined,
)
const eventDate = computed(() => {
  if (!upcoming.value) return ''
  return new Intl.DateTimeFormat(language.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(upcoming.value.day + 'T00:00:00Z'))
})
watch(
  expiresAt,
  (end, _previous, onCleanup) => {
    let timer: number | undefined
    const refresh = () => {
      now.value = Date.now()
      const remaining = end - now.value
      if (remaining > 0) timer = window.setTimeout(refresh, Math.min(remaining, 86400000))
    }
    refresh()
    onCleanup(() => window.clearTimeout(timer))
  },
  { immediate: true },
)
</script>

<template>
  <section id="zfn" class="fight-night" aria-labelledby="event-heading">
    <div class="fight-inner">
      <div>
        <h2 id="event-heading">{{ t('event.title') }}</h2>
        <p>{{ t('event.copy') }}</p>
        <a
          class="event-link"
          :href="upcoming?.officialUrl || 'https://zfnofficial.com/upcoming'"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('event.calendar') }} <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
      <div v-if="upcoming" class="event-sheet">
        <div class="edition">{{ upcoming.edition }}</div>
        <h3>{{ upcoming.title[language] }}</h3>
        <time :datetime="upcoming.day">{{ eventDate }}</time>
        <div>{{ upcoming.venue[language] }}</div>
        <nav :aria-label="t('event.tickets')" class="tickets">
          <span>{{ t('event.tickets') }}</span>
          <a
            v-for="link in upcoming.ticketLinks"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ link.name[language] }} <ArrowUpRight :size="16" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </div>
  </section>
  <section id="media" class="channel" aria-labelledby="media-heading">
    <img
      :src="assetUrl('images/master/master_05_800.jpg')"
      :alt="t('event.mediaAlt')"
      loading="lazy"
      width="800"
      height="533"
    />
    <div>
      <h2 id="media-heading">{{ t('event.mediaTitle') }}</h2>
      <p>{{ t('event.mediaCopy') }}</p>
      <a
        class="event-link"
        href="https://www.youtube.com/@koreanzombie"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t('event.watch') }} <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.fight-night {
  background: var(--arena-ink, #16201e);
  color: var(--arena-paper, #f4f4ed);
}
.fight-inner,
.channel {
  width: min(100% - var(--site-gutter) * 2, var(--site-width));
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: clamp(2rem, 7vw, 8rem);
  padding-block: clamp(3.5rem, 8vw, 8rem);
  align-items: center;
}
.fight-night h2 {
  font:
    800 clamp(3.25rem, 8vw, 8rem)/0.89 'Barlow Condensed',
    Impact,
    sans-serif;
  letter-spacing: -0.035em;
  max-width: 8ch;
}
.fight-night p,
.channel p {
  margin-block: 1.3rem 1rem;
  max-width: 41ch;
  line-height: 1.65;
}
.event-sheet {
  padding: 1.25rem 0;
  border-block: 1px solid currentColor;
}
.edition {
  font:
    800 1.4rem/1 'Barlow Condensed',
    sans-serif;
  color: var(--arena-mint, #67dabe);
}
.event-sheet h3,
.channel h2 {
  margin-block: 1rem;
  font-size: clamp(1.75rem, 3.4vw, 3.25rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.045em;
}
.tickets {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 0.75rem;
}
.tickets span {
  font-size: 0.85rem;
}
.event-link,
.tickets a {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 0.4rem;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.3em;
}
.event-link svg {
  width: 1.15em;
  transition: transform var(--motion-micro, 160ms) ease;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .event-link:hover svg {
    transform: translate(2px, -2px);
  }
}
.channel {
  grid-template-columns: 1fr 1fr;
}
.channel img {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
}
@media (max-width: 46rem) {
  .fight-inner,
  .channel {
    grid-template-columns: 1fr;
  }
  .fight-night h2 {
    max-width: unset;
  }
}
</style>
