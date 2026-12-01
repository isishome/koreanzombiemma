<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Mail, Phone } from '@lucide/vue'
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
      <a class="map-link" :href="directionsUrl" target="_blank" rel="noopener noreferrer"
        >{{ t('directions') }}<ArrowUpRight aria-hidden="true"
      /></a>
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
  max-width: 18em;
  font-size: clamp(1.3rem, 2.4vw, 2.2rem);
  line-height: 1.45;
  letter-spacing: -0.035em;
  font-weight: 700;
  word-break: keep-all;
}
.map-link {
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
  min-height: var(--control-size);
  margin-block: 0.55rem 1.5rem;
  border-bottom: 1px solid currentColor;
  font-weight: 650;
}
.map-link svg {
  width: 1rem;
}
.visit-contact {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: var(--control-size);
  padding-block: 0.85rem;
  border-top: 1px solid var(--color-border);
}
.visit-contact svg {
  width: 1.15rem;
  height: 1.15rem;
}
.visit-contact span {
  font-size: 0.9rem;
}
.visit-contact strong {
  display: block;
  font-size: 1.12rem;
}
.visit-grid iframe {
  display: block;
  width: 100%;
  aspect-ratio: 1.55;
  min-height: 16rem;
  border: 1px solid var(--color-border);
}
@media (min-width: 48rem) {
  .visit-grid {
    grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
  }
}
</style>
