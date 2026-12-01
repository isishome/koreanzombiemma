<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Play } from '@lucide/vue'
import { assetUrl } from '../shared'
import { assetSrcset, bannerSrcset } from '../content'

const { t } = useI18n()
const filmWebp = assetSrcset(
  [400, 800, 1200, 1600]
    .map((width) => `images/master/master_05_${width}.webp ${width}w`)
    .join(', '),
)
</script>

<template>
  <section id="media" class="channel" aria-labelledby="media-heading">
    <a
      class="channel-link"
      href="https://www.youtube.com/@koreanzombie"
      target="_blank"
      rel="noopener noreferrer"
    >
      <picture>
        <source type="image/webp" :srcset="filmWebp" sizes="100vw" />
        <img
          :src="assetUrl('images/master/master_05_800.jpg')"
          :srcset="bannerSrcset('images/master/master_05')"
          sizes="100vw"
          :alt="t('event.mediaAlt')"
          loading="lazy"
          decoding="async"
          width="800"
          height="533"
        />
      </picture>
      <div class="channel-caption">
        <h2 id="media-heading" class="section-title">{{ t('event.mediaTitle') }}</h2>
        <div class="channel-action">
          <span class="play-mark" aria-hidden="true"><Play /></span>
          <span>{{ t('event.watch') }}</span>
        </div>
      </div>
    </a>
  </section>
</template>

<style scoped>
.channel {
  color: var(--color-text);
  background: var(--color-bg);
}
.channel-link {
  display: grid;
  isolation: isolate;
  position: relative;
  align-items: end;
  min-height: clamp(23rem, 42vw, 42rem);
  padding: clamp(2rem, 4.4vw, 5rem)
    max(var(--site-gutter), calc((100% - var(--site-width)) / 2 + var(--site-gutter)));
}
.channel-link:focus-visible {
  outline-color: var(--color-brand);
  outline-offset: -5px;
}
.channel-link picture {
  position: absolute;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  background: var(--color-bg);
}
.channel-link img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 45%;
  opacity: 0.5;
}
.channel-caption {
  display: flex;
  justify-content: space-between;
  align-items: end;
  flex-wrap: wrap;
  gap: 1.15rem 3rem;
}
.channel-action {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: var(--control-size);
  font-weight: 650;
  font-size: clamp(0.98rem, 1.2vw, 1.15rem);
}
.play-mark {
  display: grid;
  width: clamp(2.85rem, 4.2vw, 4.5rem);
  aspect-ratio: 1;
  border: 1px solid currentColor;
  border-radius: 50%;
  place-items: center;
}
.play-mark svg {
  width: 36%;
  height: auto;
  margin-left: 4%;
  fill: currentColor;
  stroke-width: 1.2;
}
.channel-link:is(:hover, :focus-visible) .play-mark {
  color: var(--color-on-brand);
  background: var(--color-brand);
  border-color: var(--color-brand);
}
@media (prefers-reduced-motion: no-preference) {
  .play-mark {
    transition:
      background-color 180ms,
      color 180ms,
      border-color 180ms;
  }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .channel-link img {
      animation: channel-drift linear both;
      animation-timeline: view();
      animation-range: cover 0% cover 100%;
    }
    @keyframes channel-drift {
      from {
        transform: translateY(-8%) scale(1.18);
      }
      to {
        transform: translateY(8%) scale(1.06);
      }
    }
  }
}
@media (max-width: 46rem) {
  .channel-link {
    min-height: clamp(23rem, 100vw, 34rem);
  }
  .channel-caption {
    flex-direction: column;
    align-items: start;
  }
}
</style>
