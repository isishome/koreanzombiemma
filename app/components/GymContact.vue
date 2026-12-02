<script setup lang="ts">
import { computed } from 'vue'
import { Mail, Phone } from '@lucide/vue'
import { useI18n } from 'vue-i18n'
import { phoneLink } from '../shared'
import type { MainContent } from '../content'

const props = defineProps<{ main: MainContent }>()
const { locale, t } = useI18n()

const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const directionsUrl = computed(() => {
  const url = new URL('https://www.google.com/maps/dir/')
  url.searchParams.set('api', '1')
  url.searchParams.set('destination', props.main.address[language.value])
  return url.href
})
const maps = {
  ko: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d395.6973531449791!2d127.03294891508646!3d37.494264178520616!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x357ca15113df2565%3A0xc2d9bd4ac0e8b2f4!2z7L2U66as7JWI7KKA67mEIE1NQQ!5e0!3m2!1sko!2skr!4v1656569256577!5m2!1sko!2skr',
  en: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d395.69665810239184!2d127.03229111102684!3d37.494395362199235!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xc2d9bd4ac0e8b2f4!2sKorean%20Zombie%20MMA!5e0!3m2!1sen!2skr!4v1657278468419!5m2!1sen!2skr',
}
</script>

<template>
  <div class="visit-grid">
    <address>
      <p class="visit-address">{{ main.address[language] }}</p>
      <a class="map-link" :href="directionsUrl" target="_blank" rel="noopener noreferrer">
        {{ t('directions') }}
      </a>
      <a class="visit-contact" :href="phoneLink(main.phone.ko)"
        ><Phone aria-hidden="true" /><span
          >{{ t('phoneInquiry') }}<strong>{{ main.phone[language] }}</strong></span
        ></a
      >
      <a class="visit-contact" :href="`mailto:${main.email[language]}`"
        ><Mail aria-hidden="true" /><span
          >{{ t('emailInquiry') }}<strong>{{ main.email[language] }}</strong></span
        ></a
      >
    </address>
    <iframe
      :title="t('mapTitle')"
      :src="maps[language]"
      loading="lazy"
      allowfullscreen
      referrerpolicy="no-referrer-when-downgrade"
    ></iframe>
  </div>
</template>
<style scoped>
.visit-grid {
  display: grid;
  align-items: start;
  gap: clamp(1.5rem, 4vw, 4.5rem);
}
.visit-grid address {
  font-style: normal;
}
.visit-address {
  max-width: 14em;
  font: 600 clamp(1.55rem, 2.7vw, 2.8rem)/1.4 var(--font-sans);
  letter-spacing: -0.035em;
  word-break: keep-all;
  text-wrap: balance;
}
.map-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--control-size);
  margin-block: 0.65rem 1.5rem;
  text-decoration: underline;
  text-underline-offset: 0.3em;
  color: var(--color-brand);
  font-weight: 650;
}
.visit-contact {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: var(--control-size);
  padding-block: 0.85rem;
}
.visit-contact svg {
  width: 2.6rem;
  height: 2.6rem;
  padding: 0.65rem;
  border-radius: 50%;
  background: var(--color-brand);
  color: var(--color-on-brand);
  flex: none;
}
.visit-contact span {
  font-size: 0.9rem;
}
.visit-contact strong {
  display: block;
  margin-top: 0.12rem;
  font-size: clamp(1.1rem, 1.75vw, 1.5rem);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.visit-grid iframe {
  display: block;
  width: 100%;
  aspect-ratio: 1.55;
  min-height: 16rem;
  border: 0;
}
@media (min-width: 48rem) {
  .visit-grid {
    grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
  }
}
@media (max-width: 47.99rem) {
  /* 주소·연락처·지도가 한 화면에 들어오도록 줄인다 */
  .visit-grid {
    gap: 1.25rem;
  }
  .visit-address {
    font-size: 1.3rem;
  }
  .map-link {
    margin-block: 0.25rem 0.5rem;
  }
  .visit-contact {
    padding-block: 0.35rem;
  }
  .visit-grid iframe {
    aspect-ratio: 16 / 10;
    min-height: 12rem;
  }
}
</style>
