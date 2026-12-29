<script setup>
import { ref } from 'vue'
import BaseIcon from './BaseIcon.vue'

const emit = defineEmits(['search'])
const text = ref('')

function submit() {
  const query = text.value.trim()
  if (query) emit('search', query)
}
</script>

<template>
  <form
    role="search"
    class="flex h-11 rounded-full bg-control has-[input:focus-visible]:outline-3"
    @submit.prevent="submit"
  >
    <input
      v-model="text"
      type="search"
      maxlength="100"
      autocomplete="off"
      aria-label="Search for a city"
      placeholder="Search for a city"
      class="min-w-0 flex-1 rounded-full pl-5 outline-none placeholder:text-ink/80"
    />
    <button class="grid w-12 place-items-center rounded-full" aria-label="Search">
      <BaseIcon name="search" />
    </button>
  </form>
</template>
