import { toDays } from '../lib/forecast.mjs'
import { ApiError, callOpenWeather, jsonHandler } from '../lib/openweather.mjs'

function parseDegrees(text, max) {
  // At most 2 decimals (about 1 km), which also keeps the cache effective.
  if (!/^-?\d{1,3}(\.\d{1,2})?$/.test(text ?? '')) throw new ApiError(400, 'bad_request')
  const degrees = Number(text)
  if (Math.abs(degrees) > max) throw new ApiError(400, 'bad_request')
  return degrees
}

/**
 * OpenWeather's own day/night flag can be wrong far from UTC, because it uses the sun times of
 * another date. Those times barely change from day to day, so only the time of day is compared.
 */
function isNightAt(dt, { sunrise, sunset }, icon) {
  if (!(sunrise && sunset > sunrise)) return icon.endsWith('n') // polar day or night
  const sinceSunrise = (((dt - sunrise) % 86400) + 86400) % 86400
  return sinceSunrise >= sunset - sunrise
}

export default jsonHandler({ maxAge: 600, params: ['lat', 'lon'] }, async (query) => {
  const params = {
    lat: parseDegrees(query.get('lat'), 90),
    lon: parseDegrees(query.get('lon'), 180),
    units: 'metric',
  }
  const [now, forecast] = await Promise.all([
    callOpenWeather('/data/2.5/weather', params),
    callOpenWeather('/data/2.5/forecast', params),
  ])

  // OpenWeather's timestamp can lag by minutes, which near midnight would mean yesterday.
  const dt = Math.max(now.dt, Math.floor(Date.now() / 1000))

  return {
    name: [now.name, now.sys.country].filter(Boolean).join(', '),
    utcOffset: now.timezone,
    current: {
      temp: now.main.temp,
      feelsLike: now.main.feels_like,
      humidity: now.main.humidity,
      windSpeed: now.wind.speed, // metres per second
      condition: now.weather[0].main,
      description: now.weather[0].description,
      sunrise: now.sys.sunrise,
      sunset: now.sys.sunset,
      isNight: isNightAt(dt, now.sys, now.weather[0].icon),
    },
    days: toDays([{ ...now, dt }, ...forecast.list], now.timezone),
  }
})

export const config = {
  path: '/api/weather',
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
