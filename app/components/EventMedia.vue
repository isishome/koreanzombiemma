<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { assetUrl } from '../shared'
import { assetSrcset, type FightNight } from '../content'

const props = defineProps<{ event?: FightNight }>()
const { t, locale } = useI18n()
const zfnOfficialSite = 'https://zfnofficial.com/'
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const eventDate = computed(() => {
  if (!props.event) return ''
  return new Intl.DateTimeFormat(language.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(props.event.day + 'T00:00:00Z'))
})
</script>

<template>
  <section id="zfn" class="fight-night" aria-labelledby="event-heading">
    <div class="fight-inner" :class="{ 'has-key-visual': event?.keyVisual }">
      <header class="fight-mast">
        <p v-if="event" class="bill-edition" lang="en">{{ event.edition }}</p>
        <h2 id="event-heading" class="section-title">
          {{ event?.title[language] || t('event.title') }}
        </h2>
        <p v-if="event" class="bill-date">
          <time :datetime="event.day">{{ eventDate }}</time>
          <span>{{ event.venue[language] }}</span>
        </p>
      </header>
      <nav v-if="event?.ticketLinks.length" class="box-office" :aria-label="t('event.tickets')">
        <span>{{ t('event.tickets') }}</span>
        <div>
          <a
            v-for="link in event.ticketLinks"
            :key="link.url"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            >{{ link.name[language] }}</a
          >
        </div>
      </nav>
      <picture v-if="event?.keyVisual" class="bill-print">
        <source
          media="(max-width: 46rem)"
          :srcset="assetUrl(event.keyVisual.portrait)"
          width="720"
          height="1280"
        />
        <img
          :src="assetUrl(event.keyVisual.landscape)"
          :srcset="assetSrcset(event.keyVisual.landscapeSrcset)"
          sizes="(min-width: 100rem) 62rem, 65vw"
          width="1440"
          height="810"
          loading="lazy"
          decoding="async"
          :alt="t('event.posterAlt', { title: event.title[language] })"
        />
      </picture>
      <div v-if="event" class="bill-details">
        <div v-if="event.mainBout" class="headliner">
          <p>{{ event.mainBout.division[language] }}</p>
          <div class="fighters">
            <span lang="en">{{ event.mainBout.fighters[0] }}</span>
            <span class="versus">{{ t('event.versus') }}</span>
            <span lang="en">{{ event.mainBout.fighters[1] }}</span>
          </div>
        </div>
        <a
          v-if="event.artwork"
          class="lineup-link"
          :href="event.artwork.source"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            :src="assetUrl(event.artwork.thumbnail || event.artwork.src)"
            loading="lazy"
            decoding="async"
            width="48"
            height="64"
            alt=""
          />
          <span>{{ t('event.fullCard') }}</span>
        </a>
        <a class="official-link" :href="zfnOfficialSite" target="_blank" rel="noopener noreferrer">
          {{ t('event.officialSite') }}
        </a>
      </div>
      <div v-if="!event?.keyVisual" class="event-calendar">
        <p v-if="!event">{{ t('event.copy') }}</p>
        <a
          :href="event?.officialUrl || 'https://zfnofficial.com/upcoming'"
          target="_blank"
          rel="noopener noreferrer"
          >{{ t('event.calendar') }}</a
        >
      </div>
    </div>
  </section>
</template>

<style scoped>
.fight-night {
  --event-metal: var(--color-brand);
  --event-secondary: var(--color-muted);
  color: var(--color-text);
  background: var(--color-bg);
}
.fight-inner {
  max-width: var(--site-width);
  margin-inline: auto;
  padding: clamp(3rem, 6vw, 6rem) var(--site-gutter);
  display: grid;
  gap: 1.75rem;
}
.fight-mast {
  grid-area: mast;
  align-self: end;
}
.bill-edition {
  margin-bottom: 0.55rem;
  font: 700 clamp(0.92rem, 1.3vw, 1.125rem)/1.4 var(--font-sans);
  color: var(--event-metal);
  letter-spacing: 0.14em;
}
.bill-date {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem 0.85rem;
  margin-top: 1.1rem;
  font: 540 clamp(1rem, 1.2vw, 1.125rem)/1.6 var(--font-sans);
  word-break: keep-all;
}
.bill-date span {
  color: var(--event-secondary);
}
.box-office {
  grid-area: tickets;
}
.headliner p,
.box-office > span {
  color: var(--event-secondary);
  font-size: 0.9375rem;
}
.box-office > div,
.fighters {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
}
.box-office > div {
  gap: 0.1rem 1.6rem;
}
.box-office a {
  display: inline-flex;
  align-items: center;
  min-height: var(--control-size);
  font-size: 1.125rem;
  font-weight: 650;
}
.fight-night a {
  text-decoration-color: var(--event-metal);
  text-decoration-line: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.29em;
}
.fight-night a:hover {
  color: var(--event-metal);
}
.fight-night a:focus-visible {
  outline-color: var(--event-metal);
}
.bill-print {
  grid-area: art;
  display: block;
  align-self: center;
  min-width: 0;
}
.bill-print img {
  display: block;
  width: 100%;
  height: auto;
}
.bill-details {
  grid-area: details;
  display: grid;
  align-content: start;
  gap: 0.9rem;
}
.fighters {
  margin-top: 0.25rem;
  gap: 0.1rem 0.45rem;
  font: 600 clamp(1.18rem, 1.65vw, 1.65rem)/1.4 var(--font-sans);
}
.versus {
  color: var(--event-secondary);
  font: 500 0.88rem/1.3 var(--font-sans);
}
.lineup-link,
.official-link {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  width: fit-content;
  min-height: var(--control-size);
  font-size: 0.95rem;
}
.lineup-link img {
  width: 2.5rem;
  height: auto;
}
.event-calendar {
  grid-area: calendar;
  max-width: 42ch;
  line-height: 1.75;
}
.event-calendar a {
  display: inline-flex;
  align-items: center;
  min-height: var(--control-size);
}
.fight-inner:not(.has-key-visual) {
  display: flex;
  flex-direction: column;
}
.fight-inner:not(.has-key-visual) .fight-mast {
  align-self: stretch;
}
.fight-inner.has-key-visual {
  grid-template-areas: 'mast' 'tickets' 'art' 'details';
}
@media (min-width: 46.01rem) {
  .fight-inner.has-key-visual {
    grid-template-columns: minmax(0, 0.74fr) minmax(0, 1.65fr);
    grid-template-areas: 'mast art' 'tickets art' 'details art';
    column-gap: clamp(1.75rem, 4vw, 4.5rem);
  }
}
@media (max-width: 46rem) {
  .fight-inner.has-key-visual {
    row-gap: 1.45rem;
  }
  .bill-print {
    margin-inline: calc(-1 * var(--site-gutter));
  }
  .fight-inner {
    padding-block: 2.75rem;
  }
  /* 세로로 긴 공식 포스터는 자르지 않고 원래 비율 그대로 높이만 묶어 가운데에 둔다 */
  .bill-print img {
    width: auto;
    max-width: 100%;
    height: 46svh;
    margin-inline: auto;
  }
}
</style>
