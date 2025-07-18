<script setup>
import { ref } from 'vue'

const dailyForecasts = ref([])
const dataV = ref()

const fetchWeather = async () => {
  const response = await fetch(import.meta.env.VITE_API_URL + 'tanjay')
  const data = await response.json()

  const forecastList = data.list
  const dailyMap = {}

  forecastList.forEach((entry) => {
    const [dateStr, timeStr] = entry.dt_txt.split(' ')
    const hour = parseInt(timeStr.split(':')[0])

    if (
      !dailyMap[dateStr] ||
      Math.abs(hour - 12) < Math.abs(new Date(dailyMap[dateStr].dt_txt).getHours() - 12)
    ) {
      dailyMap[dateStr] = entry
    }
  })

  // Convert to array and add formatted day name
  dailyForecasts.value = Object.entries(dailyMap).map(([date, forecast]) => {
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' })
    return { ...forecast, dayName }
  })

  dataV.value = data
}

fetchWeather()
</script>

<template>
  <p>{{ dailyForecasts }}</p>
</template>

<style scoped></style>
