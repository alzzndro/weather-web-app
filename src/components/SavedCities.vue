<script setup>
import { ref } from 'vue'
import BaseIcon from './BaseIcon.vue'

defineProps({
  places: { type: Array, required: true },
  remembered: { type: Boolean, required: true },
})
const emit = defineEmits(['open', 'remove'])
const dialog = ref(null)
const closeButton = ref(null)

defineExpose({ show: () => dialog.value.showModal() })

function open(place) {
  dialog.value.close()
  emit('open', place)
}

function remove(place) {
  closeButton.value.focus() // the pressed button is about to disappear
  emit('remove', place)
}
</script>

<template>
  <dialog
    ref="dialog"
    closedby="any"
    aria-labelledby="saved-title"
    class="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-[#12324a] backdrop:bg-black/40"
  >
    <div class="flex items-center justify-between">
      <h2 id="saved-title" class="text-2xl font-semibold">Saved cities</h2>
      <button
        ref="closeButton"
        class="grid size-11 place-items-center rounded-full hover:bg-black/5"
        aria-label="Close"
        @click="dialog.close()"
      >
        <BaseIcon name="close" />
      </button>
    </div>

    <p v-if="!places.length" class="mt-2">
      No saved cities yet. Search for a city, then use the plus button to keep it here.
    </p>
    <ul v-else class="mt-2">
      <li v-for="place in places" :key="`${place.lat},${place.lon}`" class="flex items-center">
        <button
          class="min-h-11 flex-1 rounded-lg px-3 text-left text-lg hover:bg-black/5"
          @click="open(place)"
        >
          {{ place.label }}
        </button>
        <button
          class="grid size-11 place-items-center rounded-full hover:bg-black/5"
          :aria-label="`Remove ${place.label}`"
          @click="remove(place)"
        >
          <BaseIcon name="close" />
        </button>
      </li>
    </ul>
    <p v-if="places.length && !remembered" class="mt-3">
      This list is lost when you close the page. To keep it, allow storage under “Storage settings”
      at the bottom of the page.
    </p>
  </dialog>
</template>
