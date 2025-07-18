<script setup>
defineProps({
  humidity: {
    type: Number,
  },
})
</script>

<template>
  <div class="flex flex-col items-center">
    <img src="../assets/images/icons/humid.png" alt="humidity" class="h-16 w-16" />
    <p class="text-sm text-gray-200 popp">{{ humidity }}%</p>
    <p class="text-md text-green-300 popp">Humidity</p>
  </div>
</template>

<style scoped></style>
