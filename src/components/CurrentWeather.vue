<script setup>
import { computed } from 'vue'
import { formatLocalTime, formatTemp, formatWind, skyProgress } from '../lib/format.js'

const props = defineProps({
  label: { type: String, required: true },
  weather: { type: Object, required: true },
  fetchedAt: { type: Number, required: true },
  unit: { type: String, required: true },
})

const current = computed(() => props.weather.current)
const description = computed(
  () => current.value.description.charAt(0).toUpperCase() + current.value.description.slice(1),
)

// A point on the dotted path below: a quadratic curve through (6,96) (50,-60) (94,96), in percent.
const sunPosition = computed(() => {
  const t = skyProgress(props.fetchedAt, current.value)
  const along = (from, bend, to) => (1 - t) ** 2 * from + 2 * t * (1 - t) * bend + t ** 2 * to
  return { left: `${along(6, 50, 94)}%`, top: `${along(96, -60, 96)}%` }
})
</script>

<template>
  <section class="flex flex-1 flex-col gap-4 px-5 pt-4 md:flex-row md:gap-8 md:px-10 md:pt-8">
    <div class="md:w-80 lg:w-96">
      <h1 class="text-3xl leading-tight font-semibold wrap-break-word">{{ label }}</h1>
      <p class="text-9xl leading-none font-extrabold tracking-tighter">
        {{ formatTemp(current.temp, unit) }}
      </p>
      <p class="mt-2 text-lg">
        {{ description }}, feels like {{ formatTemp(current.feelsLike, unit) }}<br />
        Humidity {{ current.humidity }}%, wind {{ formatWind(current.windSpeed, unit) }}<br />
        Updated {{ formatLocalTime(fetchedAt, weather.utcOffset) }}, local time
      </p>
    </div>

    <div class="relative min-h-28 flex-1 md:my-6" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute size-full">
        <path
          d="M6 96Q50 -60 94 96"
          fill="none"
          stroke="#fff"
          stroke-width="5"
          stroke-linecap="round"
          stroke-dasharray="0 16"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <div
        class="sun absolute size-14 -translate-1/2 rounded-full md:size-20"
        :class="current.isNight ? 'bg-[#f4ecc8]' : 'bg-[#ffd34d]'"
        :style="sunPosition"
      ></div>
    </div>
  </section>
</template>
