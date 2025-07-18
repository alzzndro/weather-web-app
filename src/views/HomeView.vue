<script setup>
import axios from 'axios'
import { onMounted, ref, computed, reactive } from 'vue'
import { useToast } from 'vue-toastification'
import PulseLoader from 'vue-spinner/src/PulseLoader.vue'
import Humidity from '@/components/Humidity.vue'
import WindSpeed from '@/components/WindSpeed.vue'

// Toast
const toast = useToast()

const inputValue = ref('')
const inputValueModified = computed(() => encodeURIComponent(inputValue.value))

// Optimized Weather Details
const weather = reactive({
  condition: '',
  icon: '/src/assets/images/precipitation/cloud.png',
  icons: {
    Clouds: '/src/assets/images/precipitation/cloudy.png',
    Clear: '/src/assets/images/precipitation/sunny.png',
    Snow: '/src/assets/images/precipitation/snowy.png',
    Rain: '/src/assets/images/precipitation/rain.png',
  },
  city: 'Search City',
  temp: 0,
  humidity: 0,
  windSpeed: 0,
})

// API

// Time and Date
const date = new Date()
const longDate = date.toLocaleString('en-US', {
  weekday: 'short',
  year: 'numeric',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
})

// Computed
const isAbove30 = computed(() => weather.temp > 30)
const isBelow10 = computed(() => weather.temp < 15)

// Loading State
const state = reactive({
  isLoading: false,
})

// Weekly Forecast
const dailyForecasts = ref([])

// Function to GET the api
const fetchWeather = async () => {
  try {
    state.isLoading = true // state
    const apiURL = import.meta.env.VITE_API_URL // Accessing env files in vue
    const response = await fetch(`${apiURL}${inputValueModified.value}`)

    // response error handling
    if (!response.ok) {
      toast.error('Country not found')
      throw new Error(`Fetch failed: ${response.statusText}`)
    }

    // conversion data response to json
    const data = await response.json()

    // Values
    weather.city = data.city.name
    weather.temp = Math.round(data.list[0].main.temp)
    weather.humidity = Math.round(data.list[0].main.humidity)
    weather.windSpeed = Math.round(data.list[0].wind.speed)
    weather.condition = data.list[0].weather[0].main
    weather.icon = weather.icons[weather.condition] // weather icons

    // Weekly forecast list
    const forecastList = data.list
  } catch (error) {
    console.log(`${error}`)
  } finally {
    state.isLoading = false
  }
}
</script>

<template>
  <main
    class="w-full lg:h-screen lg:flex lg:flex-row lg:justify-center lg:items-center lg:p-2"
    :class="isAbove30 ? 'hot' : isBelow10 ? 'cold' : 'clear'"
  >
    <!-- Wrapping for the content // cell view for large devices -->
    <div class="cell-wrap no-scrollbar overflow-scroll lg:h-full">
      <!-- Show loader when loading -->
      <div v-if="state.isLoading" class="text-center text-gray-400">
        <PulseLoader />
      </div>

      <!-- Show Content when not loading -->
      <div class="" v-else>
        <!-- Header -->
        <header class="w-full h-12 flex items-center justify-between pl-4 pr-4">
          <div class="flex items-center">
            <a href="#" class="flex items-center"
              ><li class="pi pi-bars text-2xl text-white"></li
            ></a>
          </div>
          <div class="flex items-center">
            <a href="#" class="flex items-center"
              ><li class="pi pi-plus text-2xl text-white"></li
            ></a>
          </div>
        </header>

        <!-- Content -->
        <div class="content">
          <div class="w-full flex justify-center items-center flex-col pt-5">
            <!-- Search bar -->
            <div class="forSearch flex">
              <input
                type="text"
                id="searchCity"
                v-model="inputValue"
                @keydown.enter="fetchWeather"
                placeholder="Search City"
                class="w-52 rounded-sm h-10 bg-gray-300 shadow-xl"
              />
              <button
                @click="fetchWeather"
                class="btn-1 w-10 bg-blue-200 focus:bg-blue-300 shadow-lg rounded-sm h-10 ml-4 hover:bg-blue-400"
              >
                <i
                  class="pi pi-search text-white flex justify-center align-middle"
                  style="font-size: 1.5rem"
                ></i>
              </button>
            </div>

            <!-- City name and date -->
            <div>
              <h1 class="text-white text-2xl text-center pt-4 font-medium pb-1">
                {{ weather.city }}
              </h1>
              <h1 class="text-xs popp text-center font-thin text-green-300">
                {{ longDate }}
              </h1>
            </div>
          </div>

          <!-- Precipitation -->
          <div class="precipitation flex justify-center">
            <div class="cir-precipitation flex flex-col justify-evenly p-5">
              <div class="w-full flex justify-center">
                <img :src="weather.icon" alt="weather" id="preImg" />
              </div>
              <div class="">
                <p class="text-sm text-gray-200 text-center">{{ weather.condition }}</p>
              </div>
              <div class="">
                <h2 class="text-center text-5xl text-orange-100">{{ weather.temp }}°C</h2>
              </div>
            </div>
          </div>

          <!-- Other details -->
          <div class="details flex flex-row pl-14 pr-14 justify-between">
            <Humidity :humidity="weather.humidity" />
            <WindSpeed :windSpeed="weather.windSpeed" />
          </div>

          <div class="h-60 pt-1">
            <div class="">
              <h1 class="popp font-bold text-white text-center pt-3 text-xl">This Week</h1>
            </div>
            <div></div>
          </div>

          <!-- End -->
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
main {
  backdrop-filter: blur(100px);
  position: relative;
}

.cold {
  background: linear-gradient(#4c70a4, #9884a4, #c8a4a4);
}

.hot {
  background-image: linear-gradient(#881464, #b42c4c, #f44c34);
}

.clear {
  background-image: linear-gradient(#58a4dc, #78bce4);
}

.tracer {
  outline: 1px solid red;
}

.tracer-yellow {
  outline: 2px solid yellow;
}

#searchCity {
  opacity: 0.5;
  padding: 1rem;
  font-family: 'poppins';
}

.popp {
  font-family: 'Poppins', sans-serif;
}

#searchCity:focus {
  opacity: 0.8;
  outline: none;
  border: 2px solid #4a90e2;
  box-shadow: 0 0 5px rgba(74, 144, 226, 0.5);
}

#preImg {
  width: 4.5rem;
  height: 4.5rem;
}

.precipitation {
  padding: 30px;
}

.cir-precipitation {
  border: 6px dotted rgba(255, 255, 240, 0.253);
  height: 15rem;
  aspect-ratio: 1 / 1;
  border-radius: 100%;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@media screen and (min-width: 1024px) {
  .cell-wrap {
    width: 20rem;
    border-radius: 20px;
    box-shadow: rgba(0, 0, 0, 0.221) 0px 0px 5px 1px;
  }
}
</style>
