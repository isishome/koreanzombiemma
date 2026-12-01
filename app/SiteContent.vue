<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { ChevronDown, Play } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import { bannerSrcset, siteContentQuery } from './content'
import { assetUrl, getCookie, setCookie } from './shared'
import ClassSchedule from './components/ClassSchedule.vue'
import EventMedia from './components/EventMedia.vue'
import GymContact from './components/GymContact.vue'
import GymTour from './components/GymTour.vue'
import MediaChannel from './components/MediaChannel.vue'
import SiteGallery from './components/SiteGallery.vue'
import SiteNotices from './components/SiteNotices.vue'

const emit = defineEmits<{ ready: []; loadError: []; retry: [] }>()
const { t, locale } = useI18n()
const route = useRoute()
const { data, isError } = useQuery(siteContentQuery)

const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const contentRoot = ref<HTMLElement>()
const video = ref<HTMLVideoElement | null>(null)
const showVideo = ref(false)
const showAwards = ref(route.path === '/' && !getCookie('kz.awards'))
const activeProgram = ref(0)
const defaultTrainingPhoto = {
  prefix: 'images/master/master_04_',
  webpPrefix: 'images/editorial/training-',
  portrait: true,
  caption: undefined,
}
const trainingPhoto = computed(
  () => data.value?.programs[activeProgram.value]?.photo ?? defaultTrainingPhoto,
)
const trainingSizes = computed(() =>
  trainingPhoto.value.portrait
    ? '(min-width: 100rem) 40rem, (min-width: 48rem) 42vw, 48vw'
    : '(min-width: 100rem) 40rem, (min-width: 48rem) 42vw, 92vw',
)

const now = ref(Date.now())
// 경기일이 서울 현지에서 끝나는 순간 예매와 홈 상단 홍보를 함께 종료한다.
const eventEnd = computed(() => {
  const event = data.value?.event
  if (event?.status !== 'scheduled') return 0
  return Date.parse(`${event.day}T00:00:00+09:00`) + 86400000
})
const upcoming = computed(() => (now.value < eventEnd.value ? data.value?.event : undefined))

const trainingSources = (prefix: string, format: string) =>
  [400, 800].map((width) => `${assetUrl(`${prefix}${width}.${format}`)} ${width}w`).join(', ')
const selectTraining = (index: number, event: Event) => {
  if ((event.currentTarget as HTMLDetailsElement).open) activeProgram.value = index
}
const revealTrainingPhoto = (event: Event) => {
  const image = event.currentTarget as HTMLImageElement
  image.classList.add('photo-loaded')
}
const startVideo = async () => {
  showVideo.value = true
  await nextTick()
  void video.value?.play().catch(() => {
    /* 재생 정책으로 차단되면 기본 컨트롤을 사용한다. */
  })
}
const toggleAwards = () => {
  showAwards.value = !showAwards.value
  if (!showAwards.value) setCookie('kz.awards', 'false', 7)
}
watch(
  eventEnd,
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
watch(
  data,
  async (value, previous) => {
    if (!value || previous) return
    if (route.path !== '/') showAwards.value = false
    if (showAwards.value) setCookie('kz.awards', 'false', 7)
    await nextTick()
    emit('ready')
  },
  { immediate: true },
)
watch(
  isError,
  async (failed) => {
    if (!failed) return
    await nextTick()
    emit('loadError')
  },
  { immediate: true },
)
watch(contentRoot, (root, _previous, onCleanup) => {
  if (!root || !window.IntersectionObserver) return
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('chapter-visible')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -24px' },
  )
  root.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
  onCleanup(() => observer.disconnect())
})
</script>

<template>
  <div v-if="data" ref="contentRoot" class="site-content">
    <EventMedia v-if="upcoming" :event="upcoming" />
    <section id="program" class="editorial-section">
      <div class="training-spread" :style="{ '--program-count': data.programs.length }">
        <div class="program-heading" data-reveal>
          <h2 class="section-title">{{ t('program') }}</h2>
          <RouterLink
            class="editorial-link"
            :to="{ name: 'section', params: { sec: 'schedule' } }"
            >{{ t('viewSchedule') }}</RouterLink
          >
        </div>
        <div class="program-list">
          <p v-if="data.main.programDesc[language]" class="program-intro">
            {{ data.main.programDesc[language] }}
          </p>
          <template v-for="(program, index) in data.programs" :key="program.name.ko">
            <details
              name="training-program"
              :open="index === 0"
              @toggle="selectTraining(index, $event)"
            >
              <summary>
                {{ program.name[language] }}<span class="program-toggle" aria-hidden="true"></span>
              </summary>
              <p>{{ program.desc[language] }}</p>
            </details>
            <figure
              v-if="index === activeProgram"
              class="training-photo"
              :data-portrait="!!trainingPhoto.portrait"
            >
              <picture>
                <source
                  type="image/webp"
                  :srcset="
                    trainingSources(trainingPhoto.webpPrefix ?? trainingPhoto.prefix, 'webp')
                  "
                  :sizes="trainingSizes"
                />
                <img
                  :src="assetUrl(`${trainingPhoto.prefix}400.jpg`)"
                  :srcset="trainingSources(trainingPhoto.prefix, 'jpg')"
                  :sizes="trainingSizes"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  @load="revealTrainingPhoto"
                />
              </picture>
              <figcaption>{{ trainingPhoto.caption?.[language] ?? t('trainingPhoto') }}</figcaption>
            </figure>
          </template>
        </div>
      </div>
    </section>
    <section id="schedule" class="editorial-section schedule-section">
      <div class="section-heading" data-reveal>
        <h2 class="section-title">{{ t('schedule') }}</h2>
        <a class="editorial-link" :href="`tel:${data.main.phone.ko}`">{{ t('askClasses') }}</a>
      </div>
      <ClassSchedule :schedule="data.schedule" />
      <p class="schedule-note">{{ data.main.scheduleDesc[language] }}</p>
    </section>
    <section id="gym" class="editorial-section">
      <GymTour :description="data.main.gymDesc[language]" />
      <SiteGallery :images="data.gym" :title="t('gym')" />
    </section>
    <section id="trainer" class="editorial-section team-band">
      <div class="team-intro">
        <div class="team-heading" data-reveal>
          <h2 class="section-title">{{ t('trainer') }}</h2>
          <ul class="roster-names">
            <li v-for="trainer in data.trainers" :key="trainer.src">
              {{ trainer.name[language] }}
            </li>
          </ul>
        </div>
        <img
          data-reveal="photo"
          :src="assetUrl('images/trainer/main_800.jpg')"
          :srcset="bannerSrcset('images/trainer/main')"
          sizes="(min-width: 48rem) 56vw, 100vw"
          :alt="t('teamPhoto')"
          loading="lazy"
          decoding="async"
        />
      </div>
      <SiteGallery :images="data.trainers" :title="t('trainer')" />
    </section>
    <section id="legacy" class="editorial-section">
      <div class="section-heading archive-heading" data-reveal>
        <h2 class="section-title">{{ data.main.koreanzombie[language] }}</h2>
        <p>{{ data.main.name[language] }}</p>
      </div>
      <div class="legacy-spread">
        <div class="legacy-film">
          <video
            v-if="showVideo"
            ref="video"
            :src="assetUrl('video/kz.mp4')"
            :poster="assetUrl('images/master/master_11_800.jpg')"
            controls
            playsinline
            :aria-label="t('archiveVideo')"
          />
          <button v-else type="button" class="video-preview" @click="startVideo">
            <img
              :src="assetUrl('images/master/master_11_800.jpg')"
              :srcset="bannerSrcset('images/master/master_11')"
              sizes="(min-width: 48rem) 53vw, 100vw"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span><Play aria-hidden="true" />{{ t('playArchiveVideo') }}</span>
          </button>
        </div>
        <div>
          <h3>
            <button
              class="awards-toggle"
              type="button"
              :aria-expanded="showAwards"
              aria-controls="career-list"
              @click="toggleAwards"
            >
              {{ t('awardsTitle') }}<ChevronDown aria-hidden="true" />
            </button>
          </h3>
          <ul v-show="showAwards" id="career-list" class="award-list">
            <li v-for="award in data.awards" :key="award.desc.ko">
              <span>{{ award.desc[language] }}</span>
            </li>
          </ul>
        </div>
      </div>
      <SiteGallery :images="data.master" :title="data.main.koreanzombie[language]" />
    </section>
    <EventMedia v-if="!upcoming" />
    <MediaChannel />
    <section id="contact" class="editorial-section">
      <div class="section-heading" data-reveal>
        <h2 class="section-title">{{ t('contact') }}</h2>
      </div>
      <GymContact :main="data.main" />
    </section>
    <SiteNotices :notices="data.notices" />
  </div>
  <div v-else-if="isError" role="alert" class="editorial-section">
    <p>{{ t('contentFailed') }}</p>
    <button type="button" class="editorial-link" @click="emit('retry')">
      {{ t('contentRetry') }}
    </button>
  </div>
  <p v-else role="status" class="editorial-section">{{ t('contentLoading') }}</p>
</template>

<style scoped>
.site-content {
  --chapter-space: clamp(3.5rem, 7.5vw, 8rem);
  --floor-green: #103c35;
  --chapter-neutral: color-mix(in srgb, var(--color-paper) 92%, var(--color-ink));
  --archive-ink: #222524;
  color: var(--color-ink);
  background: var(--color-paper);
}
.editorial-section {
  padding-block: var(--chapter-space, 4rem);
  padding-inline: max(
    var(--site-gutter),
    calc((100% - var(--site-width)) / 2 + var(--site-gutter))
  );
}
.section-heading,
.editorial-link,
.awards-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.section-heading {
  align-items: baseline;
  padding-bottom: clamp(1.5rem, 3.5vw, 3.5rem);
}
.editorial-link,
:deep(.tour-copy .editorial-link) {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  min-height: var(--control-size);
  font-weight: 650;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.35em;
}
.editorial-link:hover,
:deep(.tour-copy .editorial-link:hover) {
  text-decoration-thickness: 2px;
}
.legacy-spread,
.team-intro {
  display: grid;
  gap: clamp(1.4rem, 5vw, 5.5rem);
  align-items: start;
}
.training-spread {
  --photo-gap: clamp(0.6rem, 1.2vw, 1rem);
}
.training-photo {
  margin: 0;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-border);
}
.training-photo picture {
  display: block;
  overflow: hidden;
  background: var(--chapter-neutral);
}
.training-photo[data-portrait='true'] {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: end;
  gap: var(--photo-gap);
}
.training-photo[data-portrait='true'] picture {
  border-start-end-radius: min(16%, 4rem);
}
.training-photo img {
  display: block;
  width: 100%;
  aspect-ratio: 3/2;
  object-fit: cover;
}
.training-photo[data-portrait='true'] img {
  aspect-ratio: 4/5;
  object-position: 50% 35%;
}
.training-photo figcaption {
  margin-top: var(--photo-gap);
  color: var(--color-muted-ink);
  font-size: 0.86rem;
  line-height: 1.5;
  word-break: keep-all;
}
.program-heading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-block-end: clamp(1rem, 2vw, 2rem);
}
.program-list {
  min-width: 0;
}
.program-intro {
  margin-block-end: 1rem;
}
.program-list details {
  border-bottom: 1px solid var(--color-border);
}
.program-list summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: var(--control-size);
  padding-block: clamp(0.8rem, 1.35vw, 1.25rem);
  list-style: none;
  cursor: pointer;
  font-size: clamp(1.125rem, 1.65vw, 1.65rem);
  line-height: 1.35;
  font-weight: 600;
  letter-spacing: -0.025em;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.program-list details[open] summary {
  color: var(--floor-green);
}
.program-list summary:hover,
.program-list summary:focus-visible {
  text-decoration: underline;
  text-underline-offset: 0.22em;
}
.program-list summary::-webkit-details-marker {
  display: none;
}
.program-toggle {
  position: relative;
  width: 1rem;
  height: 1rem;
  flex: none;
}
.program-toggle::before,
.program-toggle::after {
  position: absolute;
  inset: 50% 0 auto;
  content: '';
  height: 2px;
  background: currentColor;
}
.program-toggle::after {
  transform: rotate(90deg);
}
.program-list details[open] .program-toggle::after {
  transform: rotate(0);
}
.awards-toggle svg {
  width: 1.1rem;
  height: 1.1rem;
  flex: none;
}
.awards-toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.program-list details p {
  max-width: 40em;
  padding: 0 1.5rem 1.25rem 0;
  line-height: 1.8;
  color: var(--color-muted-ink);
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.schedule-section,
#contact {
  background: var(--chapter-neutral);
}
.schedule-note {
  max-width: 52em;
  margin-top: 1.5rem;
  font-size: clamp(0.98rem, 1.2vw, 1.1rem);
  line-height: 1.7;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
#gym {
  background: var(--floor-green);
  color: var(--color-paper);
}
#gym :deep(:focus-visible),
#legacy :deep(:focus-visible) {
  outline-color: var(--color-brand);
}
.team-intro {
  align-items: center;
}
.roster-names {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem 1.5rem;
  max-width: 28rem;
  margin-block-start: clamp(1.2rem, 3vw, 3.25rem);
  font-size: clamp(1rem, 1.5vw, 1.35rem);
  line-height: 1.4;
  word-break: keep-all;
}
.team-intro > img {
  display: block;
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
}
#legacy {
  background: var(--archive-ink);
  color: var(--color-paper);
}
.archive-heading {
  justify-content: start;
  flex-wrap: wrap;
  gap: 0.4rem clamp(0.75rem, 2.5vw, 2.5rem);
}
.archive-heading p {
  font-size: clamp(1rem, 1.65vw, 1.55rem);
  font-weight: 500;
}
.legacy-film video {
  display: block;
  width: 100%;
  aspect-ratio: 16/9;
  background: var(--color-ink);
}
.video-preview {
  display: grid;
  cursor: pointer;
  width: 100%;
  text-align: start;
}
.video-preview img {
  display: block;
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: 50% 35%;
}
.video-preview span {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 0.65rem;
  padding-top: 0.8rem;
  min-height: var(--control-size);
  font-weight: 650;
}
.video-preview svg {
  width: 2.4rem;
  height: 2.4rem;
  padding: 0.67rem;
  border-radius: 50%;
  background: var(--color-paper);
  color: var(--color-ink);
  fill: currentColor;
}
.video-preview:hover span,
.video-preview:focus-visible span {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
.awards-toggle {
  width: 100%;
  min-height: var(--control-size);
  padding-bottom: 0.6rem;
  border-bottom: 1px solid currentColor;
  font-size: clamp(1.25rem, 2.2vw, 2rem);
  font-weight: 650;
  cursor: pointer;
}
.award-list {
  margin-block-start: 1rem;
  border-inline-start: 1px solid color-mix(in srgb, currentColor 38%, transparent);
  padding-inline-start: clamp(1rem, 2vw, 1.75rem);
}
.award-list li {
  padding-block: 0.5rem;
  font-size: clamp(1rem, 1.25vw, 1.14rem);
  line-height: 1.6;
}
@media (min-width: 48rem) {
  .training-spread {
    display: grid;
    grid-template-rows: auto repeat(var(--program-count), auto) auto;
    grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
    align-items: start;
    column-gap: clamp(2rem, 7.5vw, 8rem);
  }
  .program-list {
    display: contents;
  }
  .program-heading,
  .program-intro,
  .program-list details {
    grid-column: 2;
  }
  .training-photo {
    position: sticky;
    top: calc(var(--site-header-height) + 1rem);
    grid-column: 1;
    grid-row: 1 / -1;
    border: 0;
    padding: 0;
  }
  .training-photo[data-portrait='true'] {
    display: block;
  }
  .training-photo[data-portrait='false'] {
    align-self: center;
  }
  .legacy-spread {
    grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.68fr);
  }
  .team-intro {
    grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  }
}
@media (max-width: 47.99rem) {
  .program-list details[open] {
    border-bottom: 0;
  }
  .program-list details:not([open]) + .training-photo {
    display: none;
  }
}
@media (min-width: 64rem) {
  .team-band {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas: 'heading heading' 'group portraits';
    align-items: start;
    gap: clamp(2rem, 4.5vw, 4.5rem) clamp(1.75rem, 3.5vw, 3.5rem);
  }
  .team-intro {
    display: contents;
  }
  .team-heading {
    grid-area: heading;
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    align-items: center;
    gap: 1.5rem;
  }
  .roster-names {
    max-width: none;
    margin: 0;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .team-intro > img {
    grid-area: group;
  }
  .team-band :deep(.gallery) {
    grid-area: portraits;
    margin-top: 0;
  }
}
@media (max-width: 32rem) {
  .section-heading {
    flex-wrap: wrap;
    row-gap: 0.5rem;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .program-toggle::after,
  .awards-toggle svg {
    transition: transform 180ms ease;
  }
  .program-list details[open] p {
    animation: show-description 220ms ease-out;
  }
  .training-photo img.photo-loaded {
    animation: program-photo-in 360ms cubic-bezier(0.2, 0.7, 0.3, 1);
  }
  @keyframes program-photo-in {
    from {
      opacity: 0.25;
      transform: scale(1.025);
    }
  }
  @keyframes show-description {
    from {
      opacity: 0.3;
      transform: translateY(-0.25rem);
    }
  }
}
</style>
