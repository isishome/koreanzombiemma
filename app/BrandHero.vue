<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { assetUrl } from './shared'
import type { LocalizedText } from './content'
import type { AnimationPlaybackControls } from 'motion'

defineProps<{
  title: LocalizedText
  name: LocalizedText
  address: LocalizedText
  telephone: string
}>()
const { t, locale } = useI18n()
const frames = [
  { key: 'pads', file: '10' },
  { key: 'wraps', file: '02' },
  { key: 'rest', file: '01' },
] as const
const widths = [400, 800, 1200, 1600]
const photoSizes = '(min-width: 100rem) 92rem, (min-width: 54rem) 92vw, 100vw'
const active = ref(0)
const scene = computed(() => frames[active.value]!)
const picture = ref<HTMLImageElement>()
const previous = ref<{ src: string; key: string }>()
const buttons = ref<HTMLButtonElement[]>([])
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
let animation: AnimationPlaybackControls | undefined
let request = 0
let intent = 0
let panFrame = 0
let pointer: { x: number; y: number; id: number } | undefined

const sources = (file: string, format: 'webp' | 'jpg') => {
  const prefix = file === '10' && format === 'webp' ? 'editorial/hero-' : `master/master_${file}_`
  return widths
    .map((width) => `${assetUrl(`images/${prefix}${width}.${format}`)} ${width}w`)
    .join(', ')
}
const selectScene = async (index: number) => {
  const turn = ++request
  intent = index
  if (active.value === index) return
  const next = frames[index]!
  const upcoming = new Image()
  upcoming.sizes = photoSizes
  upcoming.srcset = sources(next.file, 'webp')
  upcoming.src = assetUrl(`images/master/master_${next.file}_800.jpg`)
  const motion = reduced.matches ? undefined : import('motion/mini').catch(() => undefined)
  try {
    await upcoming.decode()
  } catch {
    upcoming.srcset = sources(next.file, 'jpg')
    try {
      await upcoming.decode()
    } catch {
      return
    }
  }
  const controller = await motion
  if (turn !== request) return
  animation?.complete()
  const direction = (index - active.value + frames.length) % frames.length === 1 ? 1 : -1
  previous.value =
    controller && !reduced.matches && picture.value?.currentSrc
      ? { src: picture.value.currentSrc, key: scene.value.key }
      : undefined
  active.value = index
  await nextTick()
  const sheet = picture.value?.parentElement
  if (controller && sheet && previous.value && turn === request) {
    const incoming = controller.animate(
      sheet,
      {
        opacity: [0, 1],
        transform: [`translateX(${direction * 3}%) scale(1.035)`, 'translateX(0%) scale(1)'],
      },
      { duration: 0.55, ease: 'easeOut' },
    )
    animation = incoming
    await incoming
    if (animation === incoming) previous.value = undefined
  }
}
const step = (direction: number, focus = false) => {
  const index = (intent + direction + frames.length) % frames.length
  if (focus) buttons.value[index]?.focus()
  void selectScene(index)
}
const startSwipe = (event: PointerEvent) => {
  if (!event.isPrimary || event.button !== 0) return
  pointer = { x: event.clientX, y: event.clientY, id: event.pointerId }
  const surface = event.currentTarget as HTMLElement
  surface.setPointerCapture(event.pointerId)
}
const movePhoto = (event: PointerEvent) => {
  if (reduced.matches) return
  const surface = event.currentTarget as HTMLElement
  cancelAnimationFrame(panFrame)
  panFrame = requestAnimationFrame(() => {
    if (pointer?.id === event.pointerId) {
      const shift = Math.max(-22, Math.min(22, (event.clientX - pointer.x) / 5))
      surface.style.setProperty('--drag', `${shift}px`)
    } else if (event.pointerType === 'mouse' && finePointer.matches) {
      const bounds = surface.getBoundingClientRect()
      const x = (0.5 - (event.clientX - bounds.left) / bounds.width) * 12
      const y = (0.5 - (event.clientY - bounds.top) / bounds.height) * 12
      surface.style.setProperty('--pan-x', `${x}px`)
      surface.style.setProperty('--pan-y', `${y}px`)
    }
  })
}
const clearPan = (event: PointerEvent) => {
  cancelAnimationFrame(panFrame)
  const surface = event.currentTarget as HTMLElement
  surface.style.removeProperty('--pan-x')
  surface.style.removeProperty('--pan-y')
}
const resetSwipe = (event: PointerEvent) => {
  clearPan(event)
  pointer = undefined
  const surface = event.currentTarget as HTMLElement
  surface.style.removeProperty('--drag')
}
const endSwipe = (event: PointerEvent) => {
  if (!pointer || pointer.id !== event.pointerId) return
  const distance = event.clientX - pointer.x
  const vertical = event.clientY - pointer.y
  resetSwipe(event)
  if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(vertical))
    step(distance < 0 ? 1 : -1)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(panFrame)
  request++
  animation?.stop()
})
</script>

<template>
  <section id="koreanzombie" class="brand-hero">
    <div class="cover-spread">
      <div class="cover-copy">
        <h1 class="hero-title" :aria-label="t('brand.title')">
          <span>{{ t('hero.gym') }}</span><i lang="en">{{ t('brand.lines[2]') }}</i>
        </h1>
        <figure class="hero-voice">
          <blockquote>{{ title[locale === 'ko' ? 'ko' : 'en'] }}</blockquote>
          <figcaption>{{ name[locale === 'ko' ? 'ko' : 'en'] }}</figcaption>
        </figure>
        <div class="cover-contact">
          <a :href="telephone" class="call-action">{{ t('hero.call') }}</a>
          <a
            href="https://zfnofficial.com/upcoming"
            class="event-action"
            target="_blank"
            rel="noopener noreferrer"
            >{{ t('hero.events') }}</a
          >
          <p class="cover-address">{{ address[locale === 'ko' ? 'ko' : 'en'] }}</p>
        </div>
      </div>
      <figure class="hero-figure" :data-scene="scene.key">
        <div
          class="scene-selector"
          role="group"
          :aria-label="t('hero.select')"
          @keydown.left.prevent="step(-1, true)"
          @keydown.right.prevent="step(1, true)"
        >
          <div
            class="hero-frame"
            @pointerdown="startSwipe"
            @pointermove="movePhoto"
            @pointerleave="clearPan"
            @pointerup="endSwipe"
            @pointercancel="resetSwipe"
          >
            <span
              v-if="previous"
              class="previous-scene"
              :data-previous="previous.key"
              :style="{ backgroundImage: `url(${previous.src})` }"
              aria-hidden="true"
            />
            <picture>
              <source type="image/webp" :srcset="sources(scene.file, 'webp')" :sizes="photoSizes" />
              <img
                ref="picture"
                :src="assetUrl(`images/master/master_${scene.file}_800.jpg`)"
                :srcset="sources(scene.file, 'jpg')"
                :sizes="photoSizes"
                width="1600"
                height="1067"
                :alt="t(`hero.${scene.key}.alt`)"
                fetchpriority="high"
                draggable="false"
              />
            </picture>
          </div>
          <div class="scene-choices">
            <button
              v-for="(frame, index) in frames"
              :key="frame.key"
              ref="buttons"
              type="button"
              class="scene-tab"
              :data-print="frame.key"
              :aria-pressed="active === index"
              @click="selectScene(index)"
            >
              <span class="scene-proof" aria-hidden="true" />
              <span class="scene-caption">{{ t(`hero.${frame.key}.label`) }}</span>
            </button>
          </div>
        </div>
      </figure>
    </div>
  </section>
</template>
