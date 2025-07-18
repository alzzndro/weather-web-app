<script setup>
defineProps({
  windSpeed: {
    type: Number,
  },
})
</script>

<template>
  <div class="flex flex-col items-center">
    <img src="../assets/images/icons/wind.png" alt="humidity" class="h-16 w-16" />
    <p class="text-sm text-gray-200 popp">{{ windSpeed }} km/h</p>
    <p class="text-md text-green-300 popp">Wind Speed</p>
  </div>
</template>

<style scoped></style>
