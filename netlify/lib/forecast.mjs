/**
 * Groups readings into the city's own calendar days.
 * The first reading must be the current weather, so today is always present.
 */
export function toDays(readings, utcOffset, count = 5) {
  const days = new Map()

  // Current weather has no rain chance (pop), so falling rain or snow counts as certain.
  for (const { dt, main, weather, rain, snow, pop = rain || snow ? 1 : 0 } of readings) {
    // Shift by the city's offset, then read as UTC: this gives the city's wall clock.
    const local = new Date((dt + utcOffset) * 1000)
    const date = local.toISOString().slice(0, 10)
    const fromNoon = Math.abs(local.getUTCHours() + local.getUTCMinutes() / 60 - 12)
    const day = days.get(date) ?? { high: -Infinity, low: Infinity, rain: 0, fromNoon: Infinity }

    day.high = Math.max(day.high, main.temp_max)
    day.low = Math.min(day.low, main.temp_min)
    day.rain = Math.max(day.rain, pop)
    if (fromNoon < day.fromNoon) {
      day.fromNoon = fromNoon
      day.condition = weather[0].main
    }
    days.set(date, day)
  }

  return [...days].slice(0, count).map(([date, { high, low, rain, condition }]) => ({
    date,
    high,
    low,
    rainChance: Math.round(rain * 100),
    condition,
  }))
}
