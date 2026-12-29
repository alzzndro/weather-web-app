<script setup>
defineProps({ name: { type: String, required: true } })

const CLOUD = 'M7 17a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.5 1.6 3.3 3.3 0 0 1-.4 6.4z'
const HIGH_CLOUD = 'M7 14a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.5 1.6 3.3 3.3 0 0 1-.4 6.4z'
const PATHS = {
  clear:
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v1M12 20v1M3 12h1M20 12h1M5.6 5.6l.8.8M17.6 17.6l.8.8M18.4 5.6l-.8.8M6.4 17.6l-.8.8',
  cloud: CLOUD,
  rain: `${HIGH_CLOUD}M8 18l-1 3M12.5 18l-1 3M17 18l-1 3`,
  storm: `${HIGH_CLOUD}M13 13l-3 4h4l-3 4`,
  snow: `${HIGH_CLOUD}M8 18v.01M12 18v.01M16 18v.01M10 21v.01M14 21v.01`,
  fog: 'M5 7h14M3 12h12M19 12h2M5 17h14',
  wind: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7',
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.5 15.5L20 20',
  pin: 'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
}
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    class="size-6 fill-none stroke-current stroke-2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="PATHS[name]" />
  </svg>
</template>
