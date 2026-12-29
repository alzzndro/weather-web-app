<script setup>
import { onMounted, ref } from 'vue'

const props = defineProps({ choice: { type: String, default: null } })
const emit = defineEmits(['choose'])
const prompt = ref(null)

// Reopened from the footer: take the visitor to it. On a first visit, don't pull focus away.
onMounted(() => {
  if (props.choice) prompt.value.focus()
})
</script>

<template>
  <section
    ref="prompt"
    tabindex="-1"
    aria-labelledby="storage-title"
    class="sticky bottom-0 bg-white px-5 py-4 text-[#12324a] md:flex md:items-center md:gap-8 md:px-10"
  >
    <div class="flex-1">
      <h2 id="storage-title" class="text-lg font-semibold">Remember your cities on this device?</h2>
      <p>
        If you allow it, your saved cities and °C or °F choice stay in this browser. No cookies, no
        tracking. <a href="/terms.html#storage" class="underline">How storage works</a>
      </p>
      <p v-if="choice">Now: {{ choice === 'yes' ? 'allowed' : 'not allowed' }}</p>
    </div>
    <div class="mt-3 flex gap-2 md:mt-0">
      <button
        class="min-h-11 flex-1 rounded-full bg-[#12324a] px-5 font-semibold whitespace-nowrap text-white"
        @click="emit('choose', 'no')"
      >
        Don’t allow
      </button>
      <button
        class="min-h-11 flex-1 rounded-full bg-[#12324a] px-5 font-semibold whitespace-nowrap text-white"
        @click="emit('choose', 'yes')"
      >
        Allow
      </button>
    </div>
  </section>
</template>
