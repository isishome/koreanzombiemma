<script setup lang="ts">
import { computed } from 'vue'
import { assetSrcset, type TrainerProfile } from '../content'
import { assetUrl } from '../shared'

const props = defineProps<{ trainer: TrainerProfile; alt: string }>()

// 복수 해상도가 있는 두 원본은 최대 18rem 프레임 너비의 약 2.46배로 표시한다.
const portraitSizes = '(min-width: 29rem) 45rem, 155vw'
const cropStyle = computed(() => {
  const crop = props.trainer.framing
  if (!crop) return
  return {
    width: `${crop.width}%`,
    height: 'auto',
    left: `${crop.left}%`,
    top: `${crop.top}%`,
    maskImage: crop.mask ? `url("${assetUrl(crop.mask)}")` : undefined,
    filter: crop.saturation !== undefined ? `saturate(${crop.saturation})` : undefined,
  }
})
</script>

<template>
  <picture class="trainer-portrait">
    <source
      v-if="trainer.thumbnailSrcset"
      :srcset="assetSrcset(trainer.thumbnailSrcset)"
      :sizes="portraitSizes"
      type="image/webp"
    />
    <img
      :src="assetUrl(trainer.src)"
      :srcset="assetSrcset(trainer.srcset)"
      :alt="alt"
      :style="cropStyle"
      :sizes="portraitSizes"
      decoding="async"
      draggable="false"
    />
  </picture>
</template>

<style scoped>
.trainer-portrait {
  --backdrop-top: #242321;
  --backdrop-bottom: #302f2d;
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 2 / 3;
  background: linear-gradient(var(--backdrop-top), var(--backdrop-bottom));
}
.trainer-portrait img {
  position: absolute;
  inset: 0 auto auto 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center 22%;
  mask-size: 100% 100%;
  mask-repeat: no-repeat;
}
</style>
