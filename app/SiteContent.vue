<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { ArrowDownRight, ArrowRight, ChevronDown, Play } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import { bannerSrcset, siteContentQuery } from './content'
import { assetUrl, getCookie, setCookie } from './shared'
import ClassSchedule from './components/ClassSchedule.vue'
import EventMedia from './components/EventMedia.vue'
import GymContact from './components/GymContact.vue'
import SiteGallery from './components/SiteGallery.vue'
import SiteNotices from './components/SiteNotices.vue'

const emit = defineEmits<{ ready: []; loadError: [] }>()
const { t, locale } = useI18n()
const route = useRoute()
const { data, isError, refetch } = useQuery(siteContentQuery)

const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const video = ref<HTMLVideoElement | null>(null)
const showVideo = ref(false)
const showAwards = ref(route.path === '/' && !getCookie('kz.awards'))
const trainingSizes = '(min-width: 100rem) 40rem, (min-width: 48rem) 39vw, calc(100vw - 2.25rem)'
const trainingWebp = [400, 800]
  .map((width) => `${assetUrl(`images/editorial/training-${width}.webp`)} ${width}w`)
  .join(', ')
const trainingJpeg = [400, 800]
  .map((width) => `${assetUrl(`images/master/master_04_${width}.jpg`)} ${width}w`)
  .join(', ')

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
</script>

<template>
  <div v-if="data" class="site-content">
    <section id="program" class="editorial-section">
      <div class="section-heading">
        <h2>{{ t('program') }}</h2>
        <RouterLink class="editorial-link" :to="{ name: 'section', params: { sec: 'schedule' } }"
          >{{ t('viewSchedule') }}<ArrowDownRight aria-hidden="true"
        /></RouterLink>
      </div>
      <div class="training-spread">
        <figure class="training-photo">
          <picture>
            <source type="image/webp" :srcset="trainingWebp" :sizes="trainingSizes" />
            <img
              :src="assetUrl('images/master/master_04_400.jpg')"
              :srcset="trainingJpeg"
              :sizes="trainingSizes"
              :alt="t('trainingPhoto')"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
        <div class="program-list">
          <p v-if="data.main.programDesc[language]">{{ data.main.programDesc[language] }}</p>
          <details
            v-for="(program, index) in data.programs"
            :key="program.name.ko"
            name="training-program"
            :open="index === 0"
          >
            <summary>
              <span>{{ program.name[language] }}</span><ChevronDown aria-hidden="true" />
            </summary>
            <p>{{ program.desc[language] }}</p>
          </details>
        </div>
      </div>
    </section>
    <section id="schedule" class="editorial-section schedule-section">
      <div class="section-heading">
        <h2>{{ t('schedule') }}</h2>
        <a class="editorial-link" :href="`tel:${data.main.phone.ko}`"
          >{{ t('askClasses') }}<ArrowRight aria-hidden="true"
        /></a>
      </div>
      <ClassSchedule :schedule="data.schedule" />
      <p class="schedule-note">{{ data.main.scheduleDesc[language] }}</p>
    </section>
    <section id="gym" class="editorial-section">
      <div class="facility-spread">
        <div class="facility-copy">
          <h2>{{ t('gym') }}</h2>
          <p>{{ data.main.gymDesc[language] }}</p>
          <RouterLink class="editorial-link" :to="{ name: 'section', params: { sec: 'contact' } }"
            >{{ t('contact') }}<ArrowDownRight aria-hidden="true"
          /></RouterLink>
        </div>
        <img
          :src="assetUrl('images/gym/main_800.jpg')"
          :srcset="bannerSrcset('images/gym/main')"
          sizes="(min-width: 48rem) 60vw, 100vw"
          :alt="t('gymPhoto')"
          loading="lazy"
          decoding="async"
        />
      </div>
      <SiteGallery :images="data.gym" :title="t('gym')" />
    </section>
    <section id="trainer" class="team-band">
      <div class="editorial-section">
        <div class="team-intro">
          <h2>{{ t('trainer') }}</h2>
          <img
            :src="assetUrl('images/trainer/main_800.jpg')"
            :srcset="bannerSrcset('images/trainer/main')"
            sizes="(min-width: 48rem) 43vw, 100vw"
            :alt="t('teamPhoto')"
            loading="lazy"
            decoding="async"
          />
        </div>
        <SiteGallery :images="data.trainers" :title="t('trainer')" />
      </div>
    </section>
    <section id="legacy" class="editorial-section">
      <div class="section-heading">
        <h2>{{ data.main.koreanzombie[language] }}</h2>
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
              sizes="(min-width: 48rem) 42vw, 100vw"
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
              <img :src="assetUrl(award.src || 'images/tg.svg')" alt="" loading="lazy" />
              <span>{{ award.desc[language] }}</span>
            </li>
          </ul>
        </div>
      </div>
      <SiteGallery :images="data.master" :title="data.main.koreanzombie[language]" />
    </section>
    <EventMedia />
    <section id="contact" class="editorial-section">
      <div class="section-heading">
        <h2>{{ t('contact') }}</h2>
      </div>
      <GymContact :main="data.main" />
    </section>
    <SiteNotices />
  </div>
  <div v-else-if="isError" role="alert" class="editorial-section">
    <p>{{ t('contentFailed') }}</p>
    <button type="button" class="editorial-link" @click="refetch()">{{ t('contentRetry') }}</button>
  </div>
  <p v-else role="status" class="editorial-section">{{ t('contentLoading') }}</p>
</template>

<style scoped>
.site-content {
  background: var(--color-paper);
  color: var(--color-ink);
}
.editorial-section {
  width: min(100%, var(--site-width));
  margin-inline: auto;
  padding: clamp(2.8rem, 6.5vw, 6.75rem) var(--site-gutter);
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
  border-top: 2px solid currentColor;
  padding-block: clamp(1rem, 2vw, 1.75rem) clamp(1.25rem, 3vw, 2.4rem);
}
h2 {
  font:
    800 clamp(2.5rem, 5.8vw, 5.6rem)/1 var(--font-brand),
    var(--font-sans),
    sans-serif;
  letter-spacing: -0.055em;
  word-break: keep-all;
}
.editorial-link {
  width: fit-content;
  flex-shrink: 0;
  min-height: var(--control-size);
  font-weight: 750;
  border-bottom: 1px solid currentColor;
}
.editorial-link svg,
summary svg,
.awards-toggle svg {
  width: 1.2rem;
  height: 1.2rem;
  flex: none;
}
.training-spread,
.facility-spread,
.legacy-spread,
.team-intro {
  display: grid;
  gap: clamp(1.4rem, 4.5vw, 4.75rem);
  align-items: start;
}
.training-photo {
  background: var(--color-site-bg);
}
.training-photo img {
  width: 100%;
  aspect-ratio: 1.1;
  object-fit: cover;
  object-position: center 35%;
}
.program-list details {
  border-block-start: 1px solid var(--color-border);
}
.program-list details:last-of-type {
  border-block-end: 1px solid var(--color-border);
}
.program-list summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: var(--control-size);
  padding-block: clamp(0.8rem, 1.6vw, 1.4rem);
  list-style: none;
  cursor: pointer;
  font-size: clamp(1.125rem, 2vw, 1.65rem);
  font-weight: 750;
  letter-spacing: -0.035em;
}
.program-list summary::-webkit-details-marker {
  display: none;
}
.program-list details[open] svg,
.awards-toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}
.program-list details p {
  padding-block: 0 1.25rem;
  line-height: 1.8;
  max-width: 52ch;
}
.schedule-section {
  padding-top: 0;
}
.schedule-note {
  margin-top: 1rem;
  max-width: 70ch;
  font-size: 0.94rem;
  line-height: 1.7;
}
.facility-spread {
  align-items: center;
  border-top: 2px solid currentColor;
  padding-top: clamp(1rem, 2vw, 1.75rem);
}
.facility-copy p {
  margin-block: 1.5rem;
  line-height: 1.7;
  max-width: 32ch;
}
.facility-spread > img,
.team-intro > img {
  width: 100%;
  aspect-ratio: 1.85;
  object-fit: cover;
}
.team-band {
  background: var(--color-ink);
  color: var(--color-paper);
}
.team-intro {
  align-items: center;
}
.team-intro h2 {
  color: var(--color-brand);
}
.team-intro > img {
  object-position: center 42%;
}
.legacy-film video,
.video-preview {
  width: 100%;
  aspect-ratio: 3/2;
  background: var(--color-ink);
}
.video-preview {
  position: relative;
  cursor: pointer;
  display: block;
  color: var(--color-paper);
}
.video-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.video-preview span {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: var(--control-size);
  padding-inline: 1rem;
  background: var(--color-ink);
  font-weight: 700;
}
.awards-toggle {
  width: 100%;
  min-height: var(--control-size);
  border-block: 1px solid currentColor;
  padding-block: 0.6rem;
  font-size: clamp(1.15rem, 2vw, 1.6rem);
  font-weight: 750;
}
.award-list li {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  align-items: center;
  gap: 1rem;
  padding-block: 0.75rem;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.95rem;
  line-height: 1.45;
}
.award-list img {
  width: 100%;
  height: 1.3rem;
  object-fit: contain;
}
@media (min-width: 48rem) {
  .training-spread,
  .legacy-spread {
    grid-template-columns: minmax(0, 0.83fr) minmax(0, 1fr);
  }
  .training-photo img {
    aspect-ratio: 0.86;
    max-height: 38rem;
  }
  .facility-spread {
    grid-template-columns: minmax(0, 0.66fr) minmax(0, 1.34fr);
  }
  .team-intro {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}
@media (max-width: 32rem) {
  .section-heading {
    align-items: baseline;
    flex-wrap: wrap;
    row-gap: 0.45rem;
  }
}
</style>
