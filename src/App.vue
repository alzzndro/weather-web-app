<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import BaseIcon from './components/BaseIcon.vue'
import CurrentWeather from './components/CurrentWeather.vue'
import ForecastList from './components/ForecastList.vue'
import HillRange from './components/HillRange.vue'
import SavedCities from './components/SavedCities.vue'
import SearchBar from './components/SearchBar.vue'
import StorageChoice from './components/StorageChoice.vue'
import { findPlaces, getPosition, getWeather } from './lib/api.js'
import { conditionKind } from './lib/format.js'
import {
  loadPlaces,
  loadStorageChoice,
  loadUnit,
  savePlaces,
  saveStorageChoice,
  saveUnit,
} from './lib/storage.js'

const saved = ref(loadPlaces())
const unit = ref(loadUnit())
const storageChoice = ref(loadStorageChoice())
const askStorage = ref(!storageChoice.value)

// Nothing is written until the visitor allows it. Read again each time: another tab may have changed it.
watch([saved, unit, storageChoice], () => {
  if (loadStorageChoice() !== 'yes') return
  savePlaces(saved.value)
  saveUnit(unit.value)
})

function chooseStorage(choice) {
  main.value.focus() // the prompt is about to disappear, and keyboard focus with it
  saveStorageChoice(choice)
  storageChoice.value = choice
  askStorage.value = false
}

const shown = ref(null) // { place, weather, fetchedAt }
const matches = ref([])
const error = ref('')
const loading = ref(false)
const savedCities = ref(null)
const main = ref(null)

const sky = computed(() => {
  if (!shown.value) return 'clear'
  const { condition, isNight } = shown.value.weather.current
  return isNight ? 'night' : conditionKind(condition)
})
const samePlace = (a, b) => a.lat === b.lat && a.lon === b.lon
const isSaved = computed(
  () => !!shown.value && saved.value.some((place) => samePlace(place, shown.value.place)),
)

// Starting a new request cancels the one before, so a slow old answer can't replace a newer one.
let request
async function run(task) {
  request?.abort()
  request = new AbortController()
  const { signal } = request
  loading.value = true
  error.value = ''
  matches.value = []
  try {
    await task(signal)
  } catch (failure) {
    if (!signal.aborted) error.value = failure.message
  } finally {
    if (!signal.aborted) loading.value = false
  }
}

async function show(place, signal) {
  const weather = await getWeather(place, signal)
  const label = place.label ?? (weather.name || 'Your location')
  shown.value = {
    place: { ...place, label },
    weather,
    fetchedAt: Math.floor(Date.now() / 1000),
  }
}

const open = ({ label, lat, lon }) => run((signal) => show({ label, lat, lon }, signal))

function choose(place) {
  main.value.focus() // the list is about to disappear, and keyboard focus with it
  open(place)
}

const search = (query) =>
  run(async (signal) => {
    const places = await findPlaces(query, signal)
    if (!places.length) {
      throw new Error(
        `No place called “${query}” was found. Check the spelling, or add a country, like “Paris, FR”.`,
      )
    }
    if (places.length === 1) await show(places[0], signal)
    else matches.value = places
  })

const locate = () =>
  run(async (signal) => {
    const position = await getPosition()
    signal.throwIfAborted()
    await show(position, signal)
  })

const remove = (place) => (saved.value = saved.value.filter((other) => !samePlace(other, place)))

function toggleSaved() {
  const { label, lat, lon } = shown.value.place
  if (isSaved.value) remove(shown.value.place)
  else saved.value = [...saved.value, { label, lat, lon }]
}

onMounted(() => {
  if (saved.value.length) open(saved.value[0])
})
</script>

<template>
  <div class="sky flex min-h-dvh flex-col bg-sky font-sans text-ink" :data-sky="sky">
    <header class="flex flex-wrap items-center gap-2 p-4 md:flex-nowrap">
      <button
        class="grid size-11 place-items-center rounded-full bg-control"
        aria-label="Saved cities"
        @click="savedCities.show()"
      >
        <BaseIcon name="menu" />
      </button>
      <SearchBar class="order-last w-full md:order-none md:w-auto md:flex-1" @search="search" />
      <button
        class="ml-auto grid size-11 place-items-center rounded-full bg-control md:ml-0"
        aria-label="Use my location"
        @click="locate"
      >
        <BaseIcon name="pin" />
      </button>
      <button
        v-if="shown"
        class="grid size-11 place-items-center rounded-full bg-control"
        :aria-label="isSaved ? 'Remove from saved cities' : 'Save this city'"
        @click="toggleSaved"
      >
        <BaseIcon :name="isSaved ? 'check' : 'plus'" />
      </button>
      <button
        class="size-11 rounded-full bg-control font-semibold"
        :aria-label="unit === 'C' ? 'Switch to Fahrenheit' : 'Switch to Celsius'"
        @click="unit = unit === 'C' ? 'F' : 'C'"
      >
        °{{ unit }}
      </button>
    </header>

    <main ref="main" tabindex="-1" class="flex flex-1 flex-col outline-none">
      <div class="px-5 md:px-10">
        <p role="status">
          <template v-if="loading">Loading weather…</template>
          <span v-else-if="matches.length" class="sr-only">
            {{ matches.length }} places found. Which place do you mean?
          </span>
          <span v-else-if="shown && !error" class="sr-only">
            Showing weather for {{ shown.place.label }}
          </span>
        </p>
        <p role="alert" :class="{ 'rounded-xl bg-control px-4 py-3': error }">{{ error }}</p>
        <div v-if="matches.length" class="rounded-xl bg-control p-3">
          <h2 class="px-3 font-semibold">Which place do you mean?</h2>
          <ul>
            <li v-for="place in matches" :key="place.label">
              <button
                class="min-h-11 w-full rounded-lg px-3 text-left text-lg hover:bg-control"
                @click="choose(place)"
              >
                {{ place.label }}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <template v-if="shown">
        <CurrentWeather
          :label="shown.place.label"
          :weather="shown.weather"
          :fetched-at="shown.fetchedAt"
          :unit="unit"
        />
        <ForecastList :days="shown.weather.days" :unit="unit" />
      </template>
      <template v-else>
        <section class="flex-1 px-5 pt-6 md:px-10 md:pt-10">
          <h1 class="max-w-xl text-4xl leading-tight font-bold md:text-6xl">
            What’s the weather like out there?
          </h1>
          <p class="mt-3 text-lg">Search for a city, or use your location.</p>
        </section>
        <HillRange :highs="[30, 28, 26, 29, 31]" />
      </template>
    </main>

    <footer
      class="-mt-px flex flex-wrap items-center justify-center gap-x-6 bg-ground px-5 py-1 text-sm text-white"
    >
      <p class="py-2">
        Weather data by <a href="https://openweathermap.org/" class="underline">OpenWeather</a>
      </p>
      <a href="/terms.html" class="py-2 underline">Terms and privacy</a>
      <button class="py-2 underline" @click="askStorage = true">Storage settings</button>
    </footer>

    <StorageChoice v-if="askStorage" :choice="storageChoice" @choose="chooseStorage" />

    <SavedCities
      ref="savedCities"
      :places="saved"
      :remembered="storageChoice === 'yes'"
      @open="open"
      @remove="remove"
    />
  </div>
</template>
