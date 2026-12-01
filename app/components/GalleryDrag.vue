<script setup lang="ts">
import { onMounted } from 'vue'
import useEmblaCarousel, { type EmblaCarouselVueType } from 'embla-carousel-vue'

type Carousel = NonNullable<EmblaCarouselVueType[1]['value']>
const props = defineProps<{ viewport: HTMLElement; initialIndex: number }>()
const emit = defineEmits<{ ready: [carousel: Carousel] }>()
const [root, carousel] = useEmblaCarousel({
  align: 'center',
  startIndex: props.initialIndex,
  slidesToScroll: 1,
  containScroll: 'keepSnaps',
  duration: 23,
})

// 지연 로딩 중에도 기존 사진 버튼과 포커스를 유지한다.
root.value = props.viewport
onMounted(() => {
  if (carousel.value) emit('ready', carousel.value)
})
</script>

<template>
  <slot />
</template>
