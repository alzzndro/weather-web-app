<script setup>
import { computed } from 'vue'

const props = defineProps({ highs: { type: Array, required: true } })

const WIDTH = 100

// One hill per day: the hotter the day, the taller the hill. Shorter hills are drawn last, in front.
const hills = computed(() => {
  const hottest = Math.max(...props.highs)
  const range = Math.max(hottest - Math.min(...props.highs), 4) // so tiny differences stay small
  return props.highs
    .map((high, index) => {
      const peak = 8 + (68 * (hottest - high)) / range
      const bend = (peak - 32.5) / 0.75 // where the curve must aim for its top to touch the peak
      const x = index * WIDTH
      return {
        index,
        peak,
        path: `M${x - 70} 130C${x - 10} ${bend} ${x + 110} ${bend} ${x + 170} 130z`,
      }
    })
    .sort((a, b) => a.peak - b.peak)
})
</script>

<template>
  <svg
    :viewBox="`0 0 ${highs.length * WIDTH} 100`"
    preserveAspectRatio="none"
    class="-mb-0.5 block h-32 w-full md:h-48"
    aria-hidden="true"
  >
    <path
      v-for="hill in hills"
      :key="hill.index"
      :d="hill.path"
      :class="hill.index % 2 ? 'fill-hill-far' : 'fill-hill'"
    />
    <path
      :d="`M0 96Q${(highs.length * WIDTH) / 2} 84 ${highs.length * WIDTH} 96V100H0z`"
      class="fill-ground"
    />
  </svg>
</template>
