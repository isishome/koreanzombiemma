<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type ObjectDirective,
} from 'vue'
import { useI18n } from 'vue-i18n'
import type { EmblaCarouselVueType } from 'embla-carousel-vue'
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import { assetSrcset, type GalleryImage, type TrainerProfile } from '../content'
import { assetUrl } from '../shared'
import TrainerPortrait from './TrainerPortrait.vue'

type Photo = GalleryImage | TrainerProfile
type Carousel = NonNullable<EmblaCarouselVueType[1]['value']>
const props = defineProps<{ images: Photo[]; title: string }>()
const { t, locale } = useI18n()

const ContentDialog = defineAsyncComponent(() => import('./ContentDialog.vue'))
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const viewport = ref<HTMLElement | null>(null)
const carousel = shallowRef<Carousel>()
const dragComponent = shallowRef<typeof import('./GalleryDrag.vue').default>()
const reducedMotion = ref(false)
const activeIndex = ref(0)
const photoNumber = computed(() => String(activeIndex.value + 1).padStart(2, '0'))
const photoTotal = computed(() => String(props.images.length).padStart(2, '0'))
const selected = shallowRef<Photo>()
const trigger = shallowRef<HTMLElement>()
const open = ref(false)
const available = ref(new Set<string>())
let motionPreference: MediaQueryList | undefined
let observer: IntersectionObserver | undefined
let dragLoading: Promise<void> | undefined
const observerOptions = { rootMargin: '200px', scrollMargin: '0px 200px' }
const portraits = computed(() => props.images.length > 0 && 'name' in props.images[0])
const thumbnailSizes = 'auto, (min-width: 64rem) 49rem, 78vw'
const profileFields = ['height', 'weight', 'style', 'job'] as const
const socialPlatforms = ['youtube', 'instagram', 'facebook', 'twitter'] as const
const vNearPhoto: ObjectDirective<HTMLButtonElement> = {
  mounted: (button) => {
    if (!window.IntersectionObserver) {
      available.value.add(button.dataset.photo!)
      return
    }
    observer ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        available.value.add((entry.target as HTMLButtonElement).dataset.photo!)
        observer?.unobserve(entry.target)
      }
    }, observerOptions)
    observer.observe(button)
  },
  unmounted: (button) => observer?.unobserve(button),
}

const imageLabel = (image: Photo): string =>
  ('name' in image ? image.name : image.desc)[language.value]
const syncCarousel = (instance: Carousel) => {
  activeIndex.value = instance.selectedScrollSnap()
}
const enableDrag = (instance: Carousel) => {
  carousel.value = instance
  if (viewport.value) viewport.value.scrollLeft = 0
  instance.on('select', syncCarousel).on('reInit', syncCarousel)
  syncCarousel(instance)
}
const syncNativeScroll = () => {
  const element = viewport.value
  if (!element || carousel.value) return
  const photos = Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
  const center = element.scrollLeft + element.clientWidth / 2
  let distance = Infinity
  let nearest = 0
  for (const [index, photo] of photos.entries()) {
    const offset = Math.abs(center - photo.offsetLeft - photo.offsetWidth / 2)
    if (offset < distance) {
      distance = offset
      nearest = index
    }
  }
  activeIndex.value = nearest
}
const goTo = (index: number, immediate = false) => {
  if (carousel.value) {
    carousel.value.scrollTo(index, immediate)
    return
  }
  const element = viewport.value
  if (!element) return
  const photo = element.querySelectorAll<HTMLButtonElement>('button')[index]
  if (!photo) return
  activeIndex.value = index
  element.scrollTo({
    left: photo.offsetLeft + (photo.offsetWidth - element.clientWidth) / 2,
    behavior: immediate || reducedMotion.value ? 'instant' : 'smooth',
  })
}
const slide = (direction: number) => {
  // 끌기 모드에서는 끝과 처음이 이어져 있어 다음 칸으로만 움직인다.
  if (carousel.value) {
    if (direction > 0) carousel.value.scrollNext()
    else carousel.value.scrollPrev()
    return
  }
  const count = props.images.length
  goTo((activeIndex.value + direction + count) % count)
}
const showPhoto = (index: number, event: MouseEvent) => {
  goTo(index, true)
  trigger.value = event.currentTarget as HTMLButtonElement
  selected.value = props.images[index]
  open.value = true
}
const moveFocus = (event: KeyboardEvent) => {
  if (event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return
  const element = viewport.value
  if (!element || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  const photos = Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
  if (!photos.length) return
  event.preventDefault()
  const focusedIndex = photos.findIndex((photo) => photo === event.target)
  const step = event.key === 'ArrowRight' ? 1 : -1
  let target = focusedIndex + step
  if (focusedIndex === -1) target = step === 1 ? activeIndex.value : activeIndex.value - 1
  const next = (target + photos.length) % photos.length
  photos[next].focus({ preventScroll: true })
  goTo(next, true)
}
const syncMotionPreference = () => {
  reducedMotion.value = motionPreference?.matches ?? false
  if (reducedMotion.value && carousel.value) {
    const resumeAt = activeIndex.value
    carousel.value = undefined
    void nextTick(() => goTo(resumeAt, true))
  }
}

const prepareDrag = (): Promise<void> => {
  if (
    dragComponent.value ||
    reducedMotion.value ||
    props.images.length < 2 ||
    !window.IntersectionObserver
  )
    return Promise.resolve()
  dragLoading ??= import('./GalleryDrag.vue')
    .then((module) => {
      dragComponent.value = module.default
    })
    .catch(() => {
      // 청크를 받을 수 없으면 이미 표시된 기본 가로 스크롤을 사용한다.
    })
    .finally(() => {
      dragLoading = undefined
    })
  return dragLoading
}
const prepareEntryPhoto = (image: Photo, event: Event) => {
  available.value.add(image.src)
  const request = event as CustomEvent<Set<Promise<void>>>
  request.detail?.add(prepareDrag())
}

watch(
  () => available.value.size > 0 && !reducedMotion.value,
  (nearby) => {
    if (nearby) void prepareDrag()
  },
)
onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  syncMotionPreference()
  motionPreference.addEventListener('change', syncMotionPreference)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  motionPreference?.removeEventListener('change', syncMotionPreference)
})
</script>

<template>
  <div class="gallery" :data-portraits="portraits">
    <div class="gallery-bar">
      <h3>{{ t('gallery') }}</h3>
      <div v-if="images.length > 1" class="gallery-controls">
        <span class="sr-only" aria-live="polite">{{ imageLabel(images[activeIndex]) }}</span>
        <span class="gallery-count" aria-hidden="true">
          <b>{{ photoNumber }}</b><span>{{ photoTotal }}</span>
        </span>
        <button type="button" :aria-label="t('galleryPrevious')" @click="slide(-1)">
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" :aria-label="t('galleryNext')" @click="slide(1)">
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
    <div
      ref="viewport"
      :aria-label="title"
      role="region"
      tabindex="0"
      class="gallery-viewport"
      :data-draggable="!!carousel"
      @keydown="moveFocus"
      @scrollend="syncNativeScroll"
    >
      <div class="gallery-track">
        <button
          v-for="(image, index) in images"
          :key="image.src"
          v-near-photo
          :data-photo="image.src"
          type="button"
          class="gallery-item"
          :aria-label="imageLabel(image)"
          :aria-current="index === activeIndex ? 'true' : undefined"
          @prepare-entry-photo="prepareEntryPhoto(image, $event)"
          @click="showPhoto(index, $event)"
        >
          <span class="gallery-photo">
            <template v-if="available.has(image.src)">
              <TrainerPortrait v-if="'name' in image" :trainer="image" :alt="imageLabel(image)" />
              <picture v-else>
                <source
                  v-if="image.thumbnailSrcset"
                  type="image/webp"
                  :srcset="assetSrcset(image.thumbnailSrcset)"
                  :sizes="thumbnailSizes"
                />
                <img
                  :src="assetUrl(image.src)"
                  :srcset="assetSrcset(image.srcset)"
                  :sizes="thumbnailSizes"
                  :alt="imageLabel(image)"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </picture>
            </template>
          </span>
          <span class="gallery-caption">
            <strong>{{ imageLabel(image) }}</strong>
            <span v-if="'name' in image" class="profile-caption">
              <span>{{ image.job[language] }}</span>
              <span>{{ image.style[language] }}</span>
            </span>
          </span>
        </button>
      </div>
    </div>
    <component
      :is="dragComponent"
      v-if="dragComponent && viewport && !reducedMotion"
      :viewport="viewport"
      :initial-index="activeIndex"
      @ready="enableDrag"
    />
    <ContentDialog
      v-if="selected"
      v-model:open="open"
      :title="imageLabel(selected)"
      :return-focus="trigger"
    >
      <TrainerPortrait
        v-if="'name' in selected"
        class="profile-portrait"
        :trainer="selected"
        :alt="imageLabel(selected)"
      />
      <img
        v-else
        :src="assetUrl(selected.src)"
        :srcset="assetSrcset(selected.srcset)"
        sizes="(min-width: 44rem) 40rem, 90vw"
        :alt="imageLabel(selected)"
        class="max-h-[57dvh] w-full object-contain"
      />
      <template v-if="'name' in selected">
        <dl class="profile-details">
          <template v-for="field in profileFields" :key="field"
            ><dt>{{ t(field) }}</dt>
            <dd>{{ selected[field][language] }}</dd></template
          >
        </dl>
        <div class="profile-links">
          <template v-for="platform in socialPlatforms" :key="platform">
            <a
              v-if="selected[platform]"
              :href="selected[platform]"
              target="_blank"
              rel="noopener noreferrer"
              >{{ t(`socialNames.${platform}`) }}</a
            >
          </template>
        </div>
      </template>
    </ContentDialog>
  </div>
</template>

<style scoped>
.gallery {
  margin-top: clamp(1.75rem, 4vw, 4rem);
  min-width: 0;
  --gallery-frame: min(78%, 49rem);
  --gallery-gap: clamp(0.65rem, 1.8vw, 1.6rem);
}
.gallery-bar,
.gallery-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.gallery-bar {
  gap: 1rem;
  padding-block: 0 0.85rem;
}
.gallery-bar h3 {
  /* 구간 제목과 헷갈리지 않도록 작고 흐린 소제목으로 둔다 */
  color: var(--color-muted);
  font-size: 0.95rem;
  font-weight: 600;
}
.gallery-count {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  margin-inline-end: 0.8rem;
  font: 500 0.9rem/1 var(--font-sans);
  font-variant-numeric: tabular-nums;
}
.gallery-count b {
  font-size: 1.15rem;
}
.gallery-count span {
  color: var(--color-muted);
}
.gallery-count span::before {
  content: '/ ';
}
.gallery-controls button {
  display: grid;
  place-content: center;
  width: var(--control-size);
  height: var(--control-size);
  background: color-mix(in srgb, currentColor 10%, transparent);
  cursor: pointer;
}
.gallery-controls button + button {
  margin-inline-start: 0.35rem;
}
.gallery-controls button:hover {
  color: var(--color-bg);
  background: var(--color-text);
}
.gallery-controls svg {
  width: 1.1rem;
}
.gallery-viewport {
  position: relative;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}
.gallery-viewport[data-draggable='true'] {
  overflow: clip;
  scroll-snap-type: none;
  touch-action: pan-y pinch-zoom;
}
.gallery-track {
  display: flex;
  align-items: center;
  gap: var(--gallery-gap);
}
.gallery-item {
  flex: 0 0 var(--gallery-frame);
  min-width: 0;
  display: flex;
  flex-direction: column;
  text-align: start;
  cursor: pointer;
  scroll-snap-align: center;
  user-select: none;
}
.gallery-viewport[data-draggable='true'] .gallery-item {
  cursor: grab;
}
.gallery-viewport[data-draggable='true']:active .gallery-item {
  cursor: grabbing;
}
.gallery-item:focus-visible {
  outline-offset: -3px;
}
.gallery-photo {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.gallery-photo picture,
.gallery-photo img {
  display: block;
  width: 100%;
  height: 100%;
}
.gallery-photo img {
  object-fit: cover;
}
.gallery[data-portraits='true'] {
  --gallery-frame: min(68%, 18rem);
}
.gallery[data-portraits='true'] .gallery-track {
  align-items: flex-start;
}
/* 순환 너비를 계산할 때 Embla는 마지막 카드의 끝 여백을 읽는다. */
.gallery[data-portraits='true'] .gallery-item:last-child {
  margin-inline-end: var(--gallery-gap);
}
.gallery[data-portraits='true'] .gallery-photo {
  aspect-ratio: 2 / 3;
  background: var(--color-surface);
}
.gallery-caption {
  display: block;
  width: 100%;
  padding-block: 0.7rem;
  line-height: 1.3;
  font-size: clamp(1rem, 2vw, 1.4rem);
}
.gallery-caption strong {
  font-weight: 700;
}
.gallery[data-portraits='true'] .gallery-caption strong {
  font-size: clamp(1.45rem, 2.25vw, 2.25rem);
  line-height: 1.18;
  letter-spacing: -0.035em;
}
@media (max-width: 47.99rem) {
  .gallery[data-portraits='true'] {
    --gallery-frame: min(46%, 13rem);
  }
  .gallery[data-portraits='true'] .gallery-caption strong {
    font-size: 1.2rem;
  }
  .gallery-caption {
    padding-block: 0.5rem;
  }
}
.profile-caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.75rem;
  margin-top: 0.45rem;
  font-size: 0.92rem;
}
.profile-caption span + span {
  border-inline-start: 1px solid currentColor;
  padding-inline-start: 0.75rem;
}
.gallery[data-portraits='false'] .gallery-item:not([aria-current]) .gallery-photo img {
  filter: brightness(0.45) saturate(0.7);
}
.gallery-item:is(:hover, :focus-visible) .gallery-caption strong {
  text-decoration: underline;
  text-underline-offset: 0.16em;
}
.profile-details {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 1rem;
  margin-top: 1.25rem;
}
.profile-portrait {
  width: min(100%, 38dvh, 18rem);
  margin-inline: auto;
}
.profile-details dt,
.profile-details dd {
  border-top: 1px solid var(--color-line);
  padding-block: 0.5rem;
}
.profile-details dt {
  font-weight: 700;
}
.profile-links {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.profile-links a {
  min-height: var(--control-size);
  display: inline-flex;
  align-items: center;
  text-decoration: underline;
}
@media (min-width: 48rem) {
  .gallery-photo {
    aspect-ratio: 1.85;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .gallery-photo img {
    transition: filter 320ms ease-out;
  }
}
</style>
