<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  ref,
  shallowRef,
  type ObjectDirective,
} from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowRight, ArrowUpRight } from '@lucide/vue'
import { assetSrcset, type GalleryImage, type TrainerProfile } from '../content'
import { assetUrl } from '../shared'

type Photo = GalleryImage | TrainerProfile
const props = defineProps<{ images: Photo[]; title: string }>()
const { t, locale } = useI18n()

const ContentDialog = defineAsyncComponent(() => import('./ContentDialog.vue'))
const language = computed(() => (locale.value === 'ko' ? 'ko' : 'en'))
const track = ref<HTMLElement | null>(null)
const selected = shallowRef<Photo>()
const trigger = shallowRef<HTMLElement>()
const open = ref(false)
const available = ref(new Set<string>())
let observer: IntersectionObserver | undefined
const observerOptions = { rootMargin: '200px', scrollMargin: '0px 200px' }
const portraits = computed(() => props.images.length > 0 && 'name' in props.images[0])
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
const showPhoto = (image: Photo, event: MouseEvent) => {
  trigger.value = event.currentTarget as HTMLButtonElement
  selected.value = image
  open.value = true
}
const slide = (direction: number) => {
  const element = track.value
  if (!element) return
  const edge = element.scrollWidth - element.clientWidth
  let left = element.scrollLeft + direction * element.clientWidth
  if (direction > 0 && element.scrollLeft >= edge - 2) left = 0
  if (direction < 0 && element.scrollLeft <= 2) left = edge
  element.scrollTo({
    left,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
const moveFocus = (event: KeyboardEvent) => {
  if (event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return
  const element = track.value
  if (!element || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  const photos = Array.from(element.querySelectorAll<HTMLButtonElement>('button'))
  if (!photos.length) return
  event.preventDefault()
  const focusedIndex = photos.findIndex((photo) => photo === event.target)
  const step = event.key === 'ArrowRight' ? 1 : -1
  const trackStart = step === 1 ? -1 : photos.length
  const index = focusedIndex === -1 ? trackStart : focusedIndex
  const next = (index + step + photos.length) % photos.length
  photos[next].focus({ preventScroll: true })
  photos[next].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
}
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="gallery" :data-portraits="portraits">
    <div class="gallery-bar">
      <h3>{{ t('gallery') }}</h3>
      <div v-if="images.length > 1" class="gallery-controls">
        <button type="button" :aria-label="t('galleryPrevious')" @click="slide(-1)">
          <ArrowLeft aria-hidden="true" />
        </button>
        <button type="button" :aria-label="t('galleryNext')" @click="slide(1)">
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
    <div
      ref="track"
      :aria-label="title"
      role="region"
      tabindex="0"
      class="gallery-track"
      @keydown="moveFocus"
    >
      <button
        v-for="image in images"
        :key="image.src"
        v-near-photo
        :data-photo="image.src"
        type="button"
        class="gallery-item"
        :aria-label="imageLabel(image)"
        @click="showPhoto(image, $event)"
      >
        <span class="gallery-photo">
          <img
            v-if="available.has(image.src)"
            :src="assetUrl(image.src)"
            :srcset="assetSrcset(image.srcset)"
            sizes="(min-width: 64rem) 26vw, (min-width: 48rem) 36vw, 75vw"
            :alt="imageLabel(image)"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span class="gallery-caption"
          >{{ imageLabel(image) }}<ArrowUpRight aria-hidden="true"
        /></span>
      </button>
    </div>
    <ContentDialog
      v-if="selected"
      v-model:open="open"
      :title="imageLabel(selected)"
      :return-focus="trigger"
    >
      <img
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
}
.gallery-bar,
.gallery-caption,
.gallery-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.gallery-bar {
  border-top: 1px solid currentColor;
  padding-block: 0.6rem;
}
.gallery-bar h3 {
  font-size: 1.05rem;
  font-weight: 750;
}
.gallery-controls button {
  display: grid;
  place-content: center;
  width: var(--control-size);
  height: var(--control-size);
  border: 1px solid currentColor;
}
.gallery-controls button + button {
  border-inline-start: 0;
}
.gallery-controls svg {
  width: 1.1rem;
}
.gallery-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: clamp(14rem, 72vw, 24rem);
  gap: var(--site-gutter);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
  padding: 3px 3px 1rem;
}
.gallery-item {
  display: flex;
  flex-direction: column;
  align-self: start;
  text-align: start;
  cursor: pointer;
  scroll-snap-align: start;
}
.gallery-photo {
  display: block;
  width: 100%;
  aspect-ratio: 1.35;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.gallery-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gallery[data-portraits='true'] .gallery-photo {
  aspect-ratio: 4/5;
}
.gallery[data-portraits='true'] .gallery-photo img {
  object-position: 50% 25%;
}
.gallery-caption {
  width: 100%;
  padding-block: 0.7rem;
  line-height: 1.3;
  font-weight: 650;
}
.gallery-caption svg {
  width: 1rem;
}
.profile-details {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 1rem;
  margin-top: 1.25rem;
}
.profile-details dt,
.profile-details dd {
  border-top: 1px solid var(--color-border);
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
  .gallery-track {
    grid-auto-columns: calc((100% - 2 * var(--site-gutter)) / 3);
  }
  .gallery[data-portraits='true'] .gallery-track {
    grid-auto-columns: calc((100% - 3 * var(--site-gutter)) / 4);
  }
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .gallery-photo img {
    transition: transform 0.18s ease-out;
  }
  .gallery-item:hover img {
    transform: scale(1.025);
  }
}
</style>
