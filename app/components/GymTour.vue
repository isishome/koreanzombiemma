<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { ArrowLeft, Minus, Plus } from '@lucide/vue'
import type Panzoom from '@panzoom/panzoom'
import { assetUrl } from '../shared'

defineProps<{ description: string }>()
const { t } = useI18n()
const stops = [
  { key: 'mats', file: '10', x: 17, y: 77 },
  { key: 'bag', file: '08', x: 58, y: 51 },
  { key: 'bells', file: '07', x: 79, y: 66 },
] as const
const active = ref<number | null>(null)
const spot = computed(() => (active.value === null ? undefined : stops[active.value]))
const stage = ref<HTMLElement>()
const closer = ref<HTMLButtonElement>()
const photo = ref<HTMLImageElement>()
const zoomReady = ref(false)
const scale = ref(1)
let source: HTMLButtonElement | null = null
let viewer: ReturnType<typeof Panzoom> | undefined
let revision = 0

const webp = (prefix: string) =>
  [800, 1200].map((width) => assetUrl(`${prefix}${width}.webp`) + ` ${width}w`).join(', ')
const clearZoom = () => {
  viewer?.destroy()
  viewer?.resetStyle()
  viewer = undefined
  zoomReady.value = false
  scale.value = 1
}
const choose = async (index: number, trigger: EventTarget | null) => {
  const turn = ++revision
  clearZoom()
  if (trigger instanceof HTMLButtonElement) source = trigger
  active.value = index
  await nextTick()
  if (turn !== revision) return
  closer.value?.focus({ preventScroll: true })
  try {
    const { default: panzoom } = await import('@panzoom/panzoom')
    if (turn !== revision || !photo.value) return
    viewer = panzoom(photo.value, {
      minScale: 1,
      maxScale: 3,
      contain: 'outside',
      panOnlyWhenZoomed: true,
      touchAction: 'pan-y',
      cursor: 'auto',
    })
    zoomReady.value = true
  } catch {
    // 확대 도구를 불러오지 못해도 사진은 볼 수 있다.
  }
}
const overview = async () => {
  ++revision
  clearZoom()
  active.value = null
  await nextTick()
  const target = source?.isConnected
    ? source
    : stage.value?.querySelector<HTMLButtonElement>(`[data-stop="${source?.dataset.stop}"]`)
  target?.focus({ preventScroll: true })
}
const zoomChanged = () => {
  if (!viewer) return
  const enlarged = viewer.getScale() > 1.01
  const wasEnlarged = scale.value > 1.01
  if (wasEnlarged !== enlarged)
    viewer.setOptions({
      touchAction: enlarged ? 'none' : 'pan-y',
      cursor: enlarged ? 'grab' : 'auto',
    })
  scale.value = viewer.getScale()
}
const zoom = (direction: number) => {
  if (!viewer) return
  const value = Math.min(3, Math.max(1, Math.round(viewer.getScale() * 2) / 2 + direction * 0.5))
  viewer.zoom(value, { animate: false })
}
const navigate = (event: KeyboardEvent) => {
  if (active.value === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    void overview()
    return
  }
  const directions: Record<string, [number, number]> = {
    ArrowRight: [-42, 0],
    ArrowLeft: [42, 0],
    ArrowDown: [0, -42],
    ArrowUp: [0, 42],
  }
  const delta = directions[event.key]
  if (!delta || !viewer || scale.value <= 1.01) return
  event.preventDefault()
  viewer.pan(...delta, { relative: true })
}
onBeforeUnmount(() => {
  ++revision
  clearZoom()
})
</script>

<template>
  <div ref="stage" class="gym-tour" @keydown="navigate">
    <div class="tour-copy" data-reveal>
      <h2 class="section-title">{{ t('gym') }}</h2>
      <p>{{ description }}</p>
      <div class="tour-index" role="group" :aria-label="t('tour.choose')">
        <button
          v-for="(item, i) in stops"
          :key="item.key"
          type="button"
          :aria-pressed="active === i"
          @click="choose(i, $event.currentTarget)"
        >
          <span class="tour-number" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          {{ t(`tour.${item.key}`) }}
        </button>
      </div>
      <RouterLink class="editorial-link" :to="{ name: 'section', params: { sec: 'contact' } }">
        {{ t('contact') }}
      </RouterLink>
    </div>
    <figure class="tour-floor">
      <div class="tour-frame">
        <picture>
          <source
            type="image/webp"
            :srcset="webp('images/editorial/tour-overview-')"
            sizes="(min-width: 64rem) 61vw, 100vw"
          />
          <img
            class="tour-overview"
            :src="assetUrl('images/gym/main_800.jpg')"
            width="800"
            height="530"
            loading="lazy"
            decoding="async"
            :alt="t('gymPhoto')"
          />
        </picture>
        <template v-if="!spot">
          <button
            v-for="(item, i) in stops"
            :key="item.key"
            type="button"
            class="tour-pin"
            :data-stop="item.key"
            :style="{ left: item.x + '%', top: item.y + '%' }"
            :aria-label="`${String(i + 1).padStart(2, '0')} ${t(`tour.${item.key}`)}`"
            @click="choose(i, $event.currentTarget)"
          >
            <span aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          </button>
        </template>
        <div
          v-else
          :key="spot.key"
          class="tour-detail"
          :style="{ transformOrigin: spot.x + '% ' + spot.y + '%' }"
        >
          <picture>
            <source
              type="image/webp"
              :srcset="webp(`images/gym/gym_${spot.file}_`)"
              sizes="(min-width: 64rem) 61vw, 100vw"
            />
            <img
              ref="photo"
              class="tour-photo"
              :src="assetUrl(`images/gym/gym_${spot.file}_800.jpg`)"
              width="800"
              height="533"
              :alt="t(`tour.${spot.key}`)"
              draggable="false"
              @panzoomchange="zoomChanged"
            />
          </picture>
        </div>
      </div>
      <figcaption class="tour-caption">
        <span aria-live="polite">{{ t(spot ? `tour.${spot.key}` : 'tour.overview') }}</span>
        <div v-if="spot" class="tour-tools">
          <button ref="closer" type="button" @click="overview">
            <ArrowLeft aria-hidden="true" />{{ t('tour.back') }}
          </button>
          <template v-if="zoomReady">
            <button
              type="button"
              :aria-label="t('tour.zoomOut')"
              :disabled="scale <= 1.01"
              @click="zoom(-1)"
            >
              <Minus aria-hidden="true" />
            </button>
            <button
              type="button"
              :aria-label="t('tour.zoomIn')"
              :disabled="scale >= 2.99"
              @click="zoom(1)"
            >
              <Plus aria-hidden="true" />
            </button>
          </template>
        </div>
      </figcaption>
    </figure>
  </div>
</template>

<style scoped>
.gym-tour {
  display: grid;
  gap: clamp(1rem, 4vw, 5rem);
  align-items: center;
}
.tour-copy p {
  max-width: 30em;
  margin-block: 1.1rem;
  font-size: clamp(1rem, 1.3vw, 1.2rem);
  line-height: 1.75;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.tour-index {
  margin-block: 1.5rem;
}
.tour-index button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 1rem;
  text-align: start;
  min-height: var(--control-size);
  padding: 0.45rem 0.25rem;
  border-bottom: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  font-size: clamp(0.95rem, 1.5vw, 1.35rem);
  font-weight: 750;
  cursor: pointer;
}
.tour-index button[aria-pressed='true'] {
  border-bottom-color: currentColor;
}
.tour-index button:is(:hover, :focus-visible, [aria-pressed='true']) {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.tour-number {
  font: 500 0.9rem/1 var(--font-sans);
  font-variant-numeric: tabular-nums;
  color: var(--color-brand);
}
.tour-frame {
  position: relative;
  isolation: isolate;
  background: var(--color-ink);
  aspect-ratio: 800/530;
}
.tour-floor picture,
.tour-floor img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.tour-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 2.8rem;
  height: 2.8rem;
  display: grid;
  place-content: center;
  cursor: zoom-in;
}
.tour-pin span {
  display: grid;
  place-content: center;
  width: 2.1rem;
  height: 2.1rem;
  background: var(--color-ink);
  color: var(--color-paper);
  border: 2px solid var(--color-paper);
  border-radius: 50%;
  font: 800 1.1rem/1 var(--font-brand);
  transition: transform 0.18s;
}
.tour-pin:is(:hover, :focus-visible) span {
  color: var(--color-ink);
  background: var(--color-brand);
  transform: scale(1.15);
}
.tour-detail {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--color-ink);
  animation: open-area 0.24s ease-out;
}
.tour-caption {
  display: flex;
  justify-content: space-between;
  gap: 0.3rem;
  align-items: center;
  min-height: var(--control-size);
}
.tour-caption > span {
  font-size: 0.84rem;
  font-weight: 750;
  line-height: 1.5;
}
.tour-tools {
  display: flex;
}
.tour-tools button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding-inline: 0.45rem;
  color: inherit;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.83rem;
}
.tour-tools button:disabled {
  opacity: 0.45;
}
.tour-tools svg {
  width: 1rem;
}
.tour-frame :focus-visible {
  outline-color: var(--color-brand);
}
@keyframes open-area {
  from {
    opacity: 0.35;
    transform: scale(0.96);
  }
}
@media (min-width: 64rem) {
  .gym-tour {
    grid-template-columns: minmax(14rem, 0.59fr) minmax(0, 1.41fr);
  }
  .tour-index button {
    min-height: 3.5rem;
  }
}
@media (max-width: 63.99rem) {
  .tour-copy {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    column-gap: 0.6rem;
  }
  .tour-copy p,
  .tour-index {
    grid-column: 1/-1;
  }
  .tour-copy > .editorial-link {
    grid-column: 2;
    grid-row: 1;
  }
  .tour-index {
    display: flex;
    margin-block: 0.2rem 0;
  }
  .tour-index button {
    gap: 0.35rem;
  }
  .tour-index button + button {
    padding-inline-start: 0.5rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .tour-detail {
    animation: none;
  }
  .tour-pin span {
    transition: none;
  }
}
</style>
