<script setup>
import BaseIcon from './BaseIcon.vue'
import HillRange from './HillRange.vue'
import { conditionKind, formatDay, formatTemp } from '../lib/format.js'

defineProps({
  days: { type: Array, required: true },
  unit: { type: String, required: true },
})
</script>

<template>
  <section class="text-white">
    <HillRange :highs="days.map((day) => day.high)" />

    <div class="bg-ground pb-3">
      <h2 class="sr-only">Next {{ days.length }} days</h2>
      <ol class="flex text-center text-sm sm:text-base">
        <li v-for="(day, index) in days" :key="day.date" class="min-w-0 flex-1">
          <p>{{ formatDay(day.date, index) }}</p>
          <BaseIcon :name="conditionKind(day.condition)" class="mx-auto my-1" />
          <span class="sr-only">{{ day.condition }}, high</span>
          <p class="text-2xl leading-tight font-bold">{{ formatTemp(day.high, unit) }}</p>
          <p><span class="sr-only">Low </span>{{ formatTemp(day.low, unit) }}</p>
          <p>{{ day.rainChance }}% rain</p>
        </li>
      </ol>
    </div>
  </section>
</template>
