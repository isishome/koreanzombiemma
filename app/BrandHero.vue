<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Pause, Play } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import { siteContentQuery, type LocalizedText } from './content'
import { assetUrl } from './shared'

defineProps<{
  title: LocalizedText
  name: LocalizedText
  contactHref: string
  contactLabel: string
}>()

const { t, locale } = useI18n()
const { data } = useQuery(siteContentQuery)

const widths = [400, 800, 1200, 1600]
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const awards = computed(() => data.value?.awards ?? [])
// WCAG 2.2.2: 자동으로 계속 움직이는 띠는 누구나 멈출 수 있어야 한다.
const flowPaused = ref(false)
const statKeys = ['record', 'knockout', 'rank'] as const

const photoSrcset = (format: 'webp' | 'jpg') =>
  widths.map((width) => `${assetUrl(`images/main/top_${width}.${format}`)} ${width}w`).join(', ')
</script>

<template>
  <section id="koreanzombie" class="brand-hero">
    <picture class="hero-photo">
      <source
        type="image/webp"
        :srcset="photoSrcset('webp')"
        sizes="(min-width: 64rem) 64vw, 100vw"
      />
      <img
        :src="assetUrl('images/main/top_800.jpg')"
        :srcset="photoSrcset('jpg')"
        sizes="(min-width: 64rem) 64vw, 100vw"
        width="1600"
        height="1123"
        :alt="t('hero.photo')"
        fetchpriority="high"
      />
    </picture>
    <div class="hero-inner">
      <div class="hero-copy">
        <h1 class="hero-eyebrow">{{ t('hero.heading') }}</h1>
        <figure class="hero-voice">
          <blockquote>{{ title[language] }}</blockquote>
          <figcaption>{{ t('hero.speaker', { name: name[language] }) }}</figcaption>
        </figure>
        <div class="hero-actions">
          <a :href="contactHref" class="call-action">
            {{ t('hero.call') }} <span>{{ contactLabel }}</span>
          </a>
          <RouterLink class="ghost-action" :to="{ name: 'section', params: { sec: 'schedule' } }">
            {{ t('viewSchedule') }}
          </RouterLink>
        </div>
        <dl class="hero-stats">
          <div v-for="key in statKeys" :key="key">
            <dt>{{ t(`hero.stats.${key}Label`) }}</dt>
            <dd>{{ t(`hero.stats.${key}`) }}</dd>
          </div>
        </dl>
      </div>
    </div>
    <div class="award-strip" :data-paused="flowPaused">
      <button
        v-if="awards.length"
        type="button"
        class="flow-toggle"
        :aria-label="flowPaused ? t('hero.playAwards') : t('hero.pauseAwards')"
        @click="flowPaused = !flowPaused"
      >
        <Play v-if="flowPaused" aria-hidden="true" />
        <Pause v-else aria-hidden="true" />
      </button>
      <div class="award-viewport">
        <ul class="award-track" :aria-label="t('awardsTitle')">
          <li v-for="award in awards" :key="award.desc.ko">{{ award.desc[language] }}</li>
        </ul>
        <!-- 띠가 끊김 없이 이어지도록 같은 목록을 한 번 더 붙인다 -->
        <ul class="award-track" aria-hidden="true">
          <li v-for="award in awards" :key="award.desc.ko">{{ award.desc[language] }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>
