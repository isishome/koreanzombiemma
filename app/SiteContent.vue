<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { Play, X } from '@lucide/vue'
import { useQuery } from '@tanstack/vue-query'
import { bannerSrcset, siteContentQuery } from './content'
import { assetUrl } from './shared'
import { useContactLink } from './contact'
import gymSnapshot from '../public/data/main.json'
import ClassSchedule from './components/ClassSchedule.vue'
import EventMedia from './components/EventMedia.vue'
import GymContact from './components/GymContact.vue'
import MediaChannel from './components/MediaChannel.vue'
import SiteGallery from './components/SiteGallery.vue'
import SiteNotices from './components/SiteNotices.vue'

const emit = defineEmits<{ ready: []; loadError: []; retry: [] }>()
const { t, locale } = useI18n()
const { data, isError } = useQuery(siteContentQuery)
const { href: contactHref } = useContactLink(computed(() => data.value?.main ?? gymSnapshot))

const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const video = ref<HTMLVideoElement | null>(null)
const showVideo = ref(false)
const activeProgram = ref(0)
const compactQuery = window.matchMedia('(max-width: 47.99rem)')
const compactScreen = ref(compactQuery.matches)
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
const gymPhotoWebp = [800, 1200]
  .map((width) => `${assetUrl(`images/editorial/tour-overview-${width}.webp`)} ${width}w`)
  .join(', ')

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
const followScreen = (event: MediaQueryListEvent) => {
  compactScreen.value = event.matches
}
const startVideo = async () => {
  showVideo.value = true
  await nextTick()
  void video.value?.play().catch(() => {
    /* 재생 정책으로 차단되면 기본 컨트롤을 사용한다. */
  })
}
// 영상을 닫거나 끝까지 보면 표지 사진으로 돌아간다.
const closeVideo = () => {
  video.value?.pause()
  showVideo.value = false
}
const toggleVideo = () => {
  if (showVideo.value) closeVideo()
  else void startVideo()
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

compactQuery.addEventListener('change', followScreen)
onBeforeUnmount(() => compactQuery.removeEventListener('change', followScreen))
</script>

<template>
  <div v-if="data" class="site-content">
    <EventMedia v-if="upcoming" :event="upcoming" />
    <section id="program" class="editorial-section">
      <div class="training-spread" :style="{ '--program-count': data.programs.length }">
        <div class="program-heading">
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
                />
              </picture>
              <figcaption>{{ trainingPhoto.caption?.[language] ?? t('trainingPhoto') }}</figcaption>
            </figure>
          </template>
        </div>
      </div>
    </section>
    <section id="schedule" class="editorial-section">
      <div class="section-heading">
        <h2 class="section-title">{{ t('schedule') }}</h2>
        <a class="editorial-link" :href="contactHref">{{ t('askClasses') }}</a>
      </div>
      <ClassSchedule :schedule="data.schedule" />
      <p class="schedule-note">{{ data.main.scheduleDesc[language] }}</p>
    </section>
    <section id="trainer" class="banded">
      <div class="photo-band">
        <img
          class="band-photo"
          :src="assetUrl('images/trainer/main_800.jpg')"
          :srcset="bannerSrcset('images/trainer/main')"
          sizes="100vw"
          :alt="t('teamPhoto')"
          loading="lazy"
          decoding="async"
        />
        <div class="band-copy">
          <h2 class="section-title">{{ t('trainer') }}</h2>
        </div>
      </div>
      <div class="editorial-section band-follow">
        <SiteGallery :images="data.trainers" :title="t('trainer')" />
      </div>
    </section>
    <section id="gym" class="banded">
      <div class="photo-band">
        <picture class="band-photo">
          <source type="image/webp" :srcset="gymPhotoWebp" sizes="100vw" />
          <img
            :src="assetUrl('images/gym/main_800.jpg')"
            :srcset="bannerSrcset('images/gym/main')"
            sizes="100vw"
            :alt="t('gymPhoto')"
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div class="band-copy">
          <h2 class="section-title">{{ t('gym') }}</h2>
          <p>{{ data.main.gymDesc[language] }}</p>
          <RouterLink class="editorial-link" :to="{ name: 'section', params: { sec: 'contact' } }">
            {{ t('contact') }}
          </RouterLink>
        </div>
      </div>
      <div class="editorial-section band-follow">
        <SiteGallery :images="data.gym" :title="t('gym')" />
      </div>
    </section>
    <section id="legacy" class="editorial-section">
      <div class="section-heading archive-heading">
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
            @ended="closeVideo"
          />
          <!-- 마우스로 표지를 눌러도 재생한다. 키보드와 화면 낭독기는 아래 버튼을 쓴다. -->
          <div v-else class="video-preview" @click="startVideo">
            <img
              :src="assetUrl('images/master/master_11_800.jpg')"
              :srcset="bannerSrcset('images/master/master_11')"
              sizes="(min-width: 48rem) 53vw, 100vw"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span class="play-mark" aria-hidden="true"><Play /></span>
          </div>
          <button type="button" class="film-toggle" @click="toggleVideo">
            <X v-if="showVideo" aria-hidden="true" />
            <Play v-else aria-hidden="true" />
            {{ showVideo ? t('closeArchiveVideo') : t('playArchiveVideo') }}
          </button>
        </div>
        <!-- 같은 경력이 첫 화면 띠에도 있어 모바일에서는 접어 두고, 넓은 화면에서는 펼친다. -->
        <details class="awards" :open="!compactScreen">
          <summary class="awards-title">{{ t('awardsTitle') }}</summary>
          <ul class="award-list">
            <li v-for="award in data.awards" :key="award.desc.ko">{{ award.desc[language] }}</li>
          </ul>
        </details>
      </div>
      <SiteGallery :images="data.master" :title="data.main.koreanzombie[language]" />
    </section>
    <EventMedia v-if="!upcoming" />
    <MediaChannel />
    <section id="contact" class="editorial-section">
      <div class="section-heading">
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
  --chapter-space: clamp(4rem, 8vw, 7.5rem);
  color: var(--color-text);
  background: var(--color-bg);
}
.editorial-section {
  padding-block: var(--chapter-space, 4rem);
  padding-inline: max(
    var(--site-gutter),
    calc((100% - var(--site-width)) / 2 + var(--site-gutter))
  );
}
#schedule,
#contact {
  background: var(--color-surface);
}
.section-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding-bottom: clamp(1.5rem, 3vw, 3rem);
}
.editorial-link {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  min-height: var(--control-size);
  color: var(--color-brand);
  font-weight: 650;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.35em;
}
.editorial-link:hover {
  text-decoration-thickness: 2px;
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
  border-bottom: 1px solid var(--color-line);
}
.program-list summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: var(--control-size);
  padding-block: clamp(0.8rem, 1.3vw, 1.2rem);
  list-style: none;
  cursor: pointer;
  font-size: clamp(1.125rem, 1.6vw, 1.55rem);
  line-height: 1.35;
  font-weight: 650;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.program-list summary::-webkit-details-marker {
  display: none;
}
.program-list details[open] summary {
  color: var(--color-brand);
}
.program-list summary:hover,
.program-list summary:focus-visible {
  text-decoration: underline;
  text-underline-offset: 0.22em;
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
.program-list details p {
  max-width: 40em;
  padding: 0 1.5rem 1.25rem 0;
  line-height: 1.8;
  color: var(--color-muted);
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.training-photo {
  margin: 0;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--color-line);
}
.training-photo picture {
  display: block;
  overflow: hidden;
  background: var(--color-surface);
}
.training-photo[data-portrait='true'] {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  align-items: end;
  gap: 1rem;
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
  margin-top: 1rem;
  color: var(--color-muted);
  font-size: 0.88rem;
  line-height: 1.5;
  word-break: keep-all;
}

.schedule-note {
  max-width: 52em;
  margin-top: 1.5rem;
  color: var(--color-muted);
  line-height: 1.7;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.banded {
  --band-bg: var(--color-bg);
  background: var(--band-bg);
}
#gym.banded {
  --band-bg: var(--color-surface);
}
/* 화면 폭 전체를 쓰는 사진 위에 제목을 올리고 아래는 구간 바탕으로 이어진다 */
.photo-band {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: end;
  min-height: clamp(24rem, 52vw, 44rem);
  overflow: hidden;
  padding: 0 max(var(--site-gutter), calc((100% - var(--site-width)) / 2 + var(--site-gutter)))
    clamp(1.5rem, 3vw, 3rem);
}
.band-photo,
.band-photo img {
  position: absolute;
  inset: 0;
  z-index: -2;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.photo-band::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  content: '';
  background:
    linear-gradient(0deg, var(--band-bg) 0%, transparent 55%),
    linear-gradient(90deg, color-mix(in srgb, var(--band-bg) 70%, transparent), transparent 60%);
}
.band-copy {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  max-width: 34rem;
}
.band-copy p {
  font-size: clamp(1rem, 1.3vw, 1.15rem);
  line-height: 1.7;
  word-break: keep-all;
}
.band-follow {
  padding-top: 0.5rem;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    /* 사진 띠는 들어올 때 양옆에서 열리고, 지나가는 동안 사진이 천천히 밀려난다 */
    .photo-band {
      animation: band-open linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 90%;
    }
    .band-photo {
      animation: band-drift linear both;
      animation-timeline: view();
      animation-range: cover 0% cover 100%;
    }
    @keyframes band-open {
      from {
        clip-path: inset(10% 8% 0 8%);
      }
    }
    @keyframes band-drift {
      from {
        transform: translateY(-6%) scale(1.16);
      }
      to {
        transform: translateY(6%) scale(1.04);
      }
    }
  }
}
.band-follow :deep(.gallery) {
  margin-top: 0;
}

.archive-heading {
  justify-content: start;
  gap: 0.4rem clamp(0.75rem, 2.5vw, 2.5rem);
}
.archive-heading p {
  color: var(--color-muted);
  font-size: clamp(1rem, 1.6vw, 1.45rem);
  font-weight: 500;
}
.legacy-spread {
  display: grid;
  gap: clamp(1.4rem, 4vw, 4rem);
  align-items: start;
}
.legacy-film video {
  display: block;
  width: 100%;
  aspect-ratio: 16/9;
  background: var(--color-surface);
}
/* 표지 가운데의 큰 재생 표시로 영상임을 바로 알 수 있게 한다 */
.video-preview {
  position: relative;
  cursor: pointer;
}
.video-preview img {
  display: block;
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: 50% 35%;
}
.play-mark {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: color-mix(in srgb, var(--color-bg) 35%, transparent);
}
.play-mark svg {
  width: clamp(4rem, 7vw, 5.5rem);
  height: clamp(4rem, 7vw, 5.5rem);
  padding: 1.35rem 1.2rem 1.35rem 1.5rem;
  border-radius: 50%;
  background: var(--color-brand);
  color: var(--color-on-brand);
  fill: currentColor;
}
/* 재생과 사진으로 돌아가기는 영상 아래 같은 자리의 한 버튼이 맡는다 */
.film-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-height: var(--control-size);
  margin-top: 0.8rem;
  font-weight: 650;
  cursor: pointer;
}
.film-toggle svg {
  width: 2.4rem;
  height: 2.4rem;
  padding: 0.67rem;
  border-radius: 50%;
  background: var(--color-brand);
  color: var(--color-on-brand);
}
.film-toggle:is(:hover, :focus-visible) {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
@media (prefers-reduced-motion: no-preference) {
  .play-mark {
    transition: background-color 200ms ease-out;
  }
  .play-mark svg {
    transition: transform 200ms ease-out;
  }
  .video-preview:hover .play-mark {
    background: color-mix(in srgb, var(--color-bg) 15%, transparent);
  }
  .video-preview:hover .play-mark svg {
    transform: scale(1.08);
  }
}
.awards-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: var(--control-size);
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--color-text);
  list-style: none;
  cursor: pointer;
  font: 750 clamp(1.3rem, 2.2vw, 1.9rem)/1.3 var(--font-sans);
  letter-spacing: -0.03em;
}
.awards-title::-webkit-details-marker {
  display: none;
}
.awards-title::after {
  content: '+';
  font-weight: 500;
}
.awards[open] .awards-title::after {
  content: '−';
}
.award-list li {
  padding-block: 0.65rem;
  border-bottom: 1px solid var(--color-line);
  line-height: 1.6;
  word-break: keep-all;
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
}
@media (max-width: 47.99rem) {
  /* 모바일에서는 구간마다 내용이 한 화면 안에 들어오도록 여백과 크기를 줄인다 */
  .site-content {
    --chapter-space: 2.75rem;
  }
  .section-heading,
  .program-heading {
    padding-bottom: 1rem;
    margin-block-end: 0;
  }
  .program-list summary {
    padding-block: 0.55rem;
    font-size: 1.05rem;
  }
  .program-list details p {
    padding-bottom: 0.75rem;
    line-height: 1.65;
  }
  .training-photo[data-portrait='true'] img {
    aspect-ratio: 1;
  }
  .schedule-note {
    margin-top: 1rem;
    font-size: 0.85rem;
  }
  .photo-band {
    min-height: 15rem;
  }
  .award-list li {
    padding-block: 0.45rem;
    font-size: 0.92rem;
  }
  .program-list details[open] {
    border-bottom: 0;
  }
  .program-list details:not([open]) + .training-photo {
    display: none;
  }
}
</style>
