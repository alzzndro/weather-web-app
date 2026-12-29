import { ApiError, callOpenWeather, jsonHandler } from '../lib/openweather.mjs'

const round = (degrees) => Number(degrees.toFixed(2))

export default jsonHandler({ maxAge: 86400, params: ['q'] }, async (query) => {
  const q = query.get('q')?.trim() ?? ''
  if (!/[\p{L}\p{N}]/u.test(q) || q.length > 100) throw new ApiError(400, 'bad_request')

  const matches = await callOpenWeather('/geo/1.0/direct', { q, limit: 5 })

  // OpenWeather can list the same place more than once.
  const places = new Map()
  for (const { name, state, country, lat, lon } of matches) {
    const label = [name, state, country].filter(Boolean).join(', ')
    if (!places.has(label)) places.set(label, { name, label, lat: round(lat), lon: round(lon) })
  }
  return [...places.values()]
})

export const config = {
  path: '/api/geocode',
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
