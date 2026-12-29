const KINDS = {
  Clear: 'clear',
  Clouds: 'cloud',
  Rain: 'rain',
  Drizzle: 'rain',
  Thunderstorm: 'storm',
  Snow: 'snow',
  Squall: 'wind',
  Tornado: 'wind',
}

/** Everything OpenWeather can send that is not listed is some form of haze (mist, smoke, dust...). */
export const conditionKind = (condition) => KINDS[condition] ?? 'fog'

export const formatTemp = (celsius, unit) => {
  const degrees = Math.round(unit === 'F' ? celsius * 1.8 + 32 : celsius)
  return `${degrees === 0 ? 0 : degrees}°` // avoids "-0°"
}

export const formatWind = (metresPerSecond, unit) =>
  unit === 'F'
    ? `${Math.round(metresPerSecond * 2.23694)} mph`
    : `${Math.round(metresPerSecond * 3.6)} km/h`

export const formatLocalTime = (epochSeconds, utcOffset) =>
  new Date((epochSeconds + utcOffset) * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  })

export const formatDay = (isoDate, index) =>
  index === 0
    ? 'Today'
    : new Date(isoDate).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })

/**
 * How far the sun (or at night the moon) is along its path, from 0 (rising) to 1 (setting).
 * Near the poles there may be no sunrise at all, so it stays in the middle.
 */
export function skyProgress(now, { sunrise, sunset, isNight }) {
  if (!(sunrise && sunset > sunrise)) return 0.5
  const day = 86400
  const daylight = sunset - sunrise
  // The sun times can belong to the day before or after, so only the time of day counts.
  const since = (start) => (((now - start) % day) + day) % day
  return Math.min(1, isNight ? since(sunset) / (day - daylight) : since(sunrise) / daylight)
}
