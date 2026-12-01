<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, Phone } from '@lucide/vue'
import { assetUrl } from './shared'
import type { LocalizedText } from './content'

defineProps<{ title: LocalizedText; name: LocalizedText; telephone: string }>()
const { t, locale } = useI18n()
const photo = ref<HTMLElement>()
const motion = window.matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
)
const widths = [400, 800, 1200, 1600]
const webp = widths
  .map((width) => `${assetUrl(`images/editorial/hero-${width}.webp`)} ${width}w`)
  .join(', ')
const jpeg = widths
  .map((width) => `${assetUrl(`images/master/master_10_${width}.jpg`)} ${width}w`)
  .join(', ')
const imageSizes = '(min-width: 1600px) 820px, (min-width: 768px) 54vw, 100vw'
let frame = 0
let bounds: DOMRect | undefined
let offsetX = 0
let offsetY = 0

const movePhoto = (event: PointerEvent) => {
  if (!motion.matches || event.pointerType !== 'mouse' || !photo.value) return
  bounds ??= photo.value.getBoundingClientRect()
  offsetX = Math.max(-6, Math.min(6, ((event.clientX - bounds.left) / bounds.width - 0.5) * 12))
  offsetY = Math.max(-6, Math.min(6, ((event.clientY - bounds.top) / bounds.height - 0.5) * 12))
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    photo.value?.style.setProperty('--photo-x', `${offsetX.toFixed(1)}px`)
    photo.value?.style.setProperty('--photo-y', `${offsetY.toFixed(1)}px`)
  })
}
const resetPhoto = () => {
  cancelAnimationFrame(frame)
  frame = 0
  bounds = undefined
  photo.value?.style.removeProperty('--photo-x')
  photo.value?.style.removeProperty('--photo-y')
}

onBeforeUnmount(resetPhoto)
</script>

<template>
  <section id="koreanzombie" class="brand-hero">
    <div class="hero-copy">
      <p class="hero-location">{{ t('hero.location') }}</p>
      <h1 :aria-label="t('brand.title')" class="hero-title" lang="en">
        <span v-for="index in 3" :key="index">{{ t(`brand.lines[${index - 1}]`) }}</span>
      </h1>
      <figure class="hero-quote">
        <blockquote>{{ title[locale === 'ko' ? 'ko' : 'en'] }}</blockquote>
        <figcaption>{{ name[locale === 'ko' ? 'ko' : 'en'] }}</figcaption>
      </figure>
      <div class="hero-actions">
        <a :href="telephone" class="call-action">
          <Phone aria-hidden="true" />{{ t('hero.call') }}
        </a>
        <a
          href="https://zfnofficial.com/upcoming"
          class="event-action"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('hero.events') }}<ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </div>
    <figure class="hero-figure">
      <div
        ref="photo"
        class="hero-frame"
        @pointermove="movePhoto"
        @pointerleave="resetPhoto"
        @pointercancel="resetPhoto"
      >
        <picture>
          <source type="image/webp" :srcset="webp" :sizes="imageSizes" />
          <img
            :src="assetUrl('images/master/master_10_800.jpg')"
            :srcset="jpeg"
            :sizes="imageSizes"
            width="1600"
            height="1067"
            :alt="t('hero.photo')"
            fetchpriority="high"
          />
        </picture>
      </div>
      <figcaption>{{ t('hero.training') }}</figcaption>
    </figure>
  </section>
</template>
