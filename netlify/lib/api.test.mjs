import assert from 'node:assert/strict'
import { beforeEach, mock, test } from 'node:test'
import geocode from '../functions/geocode.mjs'
import weather from '../functions/weather.mjs'
import { toDays } from './forecast.mjs'

const KEY = 'test-key-123'
const get = (handler, path, init) => handler(new Request(`https://site.test${path}`, init))
const upstream = (reply) => mock.method(globalThis, 'fetch', reply)

const reading = (iso, temp, extra = {}) => ({
  dt: Date.parse(iso) / 1000,
  main: { temp, temp_min: temp, temp_max: temp, feels_like: temp, humidity: 60 },
  weather: [{ main: 'Clear', description: 'clear sky', icon: '01n' }],
  ...extra,
})

let logged
beforeEach(() => {
  mock.timers.reset()
  mock.restoreAll()
  process.env.OPENWEATHER_API_KEY = KEY
  logged = mock.method(console, 'error', () => {})
})

test('bad input gets a 400 and never reaches OpenWeather', async () => {
  const fetch = upstream(() => assert.fail('should not be called'))
  const bad = [
    [geocode, '/api/geocode'],
    [geocode, '/api/geocode?q=%20%20'],
    [geocode, '/api/geocode?q=,'],
    [geocode, `/api/geocode?q=${'a'.repeat(101)}`],
    [weather, '/api/weather'],
    [weather, '/api/weather?lat=&lon='],
    [weather, '/api/weather?lat=91&lon=0'],
    [weather, '/api/weather?lat=0&lon=-180.01'],
    [weather, '/api/weather?lat=14.599&lon=120.98'],
    [weather, '/api/weather?lat=1e1&lon=0'],
    [weather, '/api/weather?lat=1%26appid%3Dx&lon=0'],
  ]
  for (const [handler, path] of bad) assert.equal((await get(handler, path)).status, 400, path)
  assert.equal((await get(geocode, '/api/geocode?q=x', { method: 'POST' })).status, 405)
  assert.equal(fetch.mock.callCount(), 0)
})

test('a search cannot inject extra parameters, and duplicates are merged', async () => {
  const place = {
    name: 'Manila',
    state: 'Metro Manila',
    country: 'PH',
    lat: 14.5904,
    lon: 120.9804,
  }
  const fetch = upstream(async () => Response.json([place, { ...place, lat: 14.6 }]))
  const response = await get(geocode, '/api/geocode?q=manila%26limit%3D99')

  const url = fetch.mock.calls[0].arguments[0]
  assert.equal(url.searchParams.get('q'), 'manila&limit=99')
  assert.equal(url.searchParams.get('limit'), '5')
  assert.deepEqual(await response.json(), [
    { name: 'Manila', label: 'Manila, Metro Manila, PH', lat: 14.59, lon: 120.98 },
  ])
  assert.match(response.headers.get('Netlify-CDN-Cache-Control'), /max-age=86400/)
})

test('weather combines current conditions and the forecast', async () => {
  // 00:05 in Manila, while OpenWeather's reading is still from 23:55 the day before.
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-01-09T16:05:00Z') })
  const now = reading('2026-01-09T15:55:00Z', 31, {
    name: 'Manila',
    sys: { country: 'PH', sunrise: 1, sunset: 2 },
    timezone: 28800,
    rain: { '1h': 2 },
    wind: { speed: 3 },
  })
  upstream(async (url) =>
    Response.json(
      url.pathname.endsWith('/forecast')
        ? { list: [reading('2026-01-11T04:00:00Z', 29, { pop: 0.456 })] }
        : now,
    ),
  )
  const response = await get(weather, '/api/weather?lat=14.59&lon=120.98')
  const body = await response.json()
  assert.equal(response.status, 200)
  assert.equal(body.name, 'Manila, PH')
  assert.equal(body.current.isNight, true)
  assert.deepEqual([body.current.sunrise, body.current.sunset], [1, 2])
  assert.deepEqual(
    body.days.map((day) => [day.date, day.high, day.rainChance]),
    [
      ['2026-01-10', 31, 100],
      ['2026-01-11', 29, 46],
    ],
  )
})

test('day and night are right even when the sun times are for another date', async () => {
  // Real answer for Kiritimati (UTC+14): 17:48 local, before sunset, yet flagged as night.
  const sun = { sunrise: 1798561879, sunset: 1798605128 }
  const isNight = async (now, sys, icon) => {
    mock.timers.reset()
    mock.timers.enable({ apis: ['Date'], now: Date.parse(now) })
    const body = reading(now, 31, { sys, timezone: 50400, wind: { speed: 1 } })
    body.weather[0].icon = icon
    upstream(async (url) => Response.json(url.pathname.endsWith('/forecast') ? { list: [] } : body))
    return (await (await get(weather, '/api/weather?lat=1.87&lon=-157.43')).json()).current.isNight
  }
  assert.equal(await isNight('2026-12-29T03:48:00Z', sun, '10n'), false)
  assert.equal(await isNight('2026-12-29T05:00:00Z', sun, '10d'), true)
  assert.equal(await isNight('2026-12-29T05:00:00Z', { sunrise: 0, sunset: 0 }, '10d'), false)
})

test('failures are uncached and never reveal the key', async () => {
  const leak = `https://api.openweathermap.org/?appid=${KEY}`
  const cases = [
    [async () => Response.json({ message: leak }, { status: 401 }), 502, 'unavailable'],
    [async () => Response.json({ message: leak }, { status: 429 }), 429, 'busy'],
    [async () => Promise.reject(new TypeError(leak)), 502, 'unavailable'],
    [async () => new Response('not json'), 502, 'unavailable'],
    [async () => Response.json({ unexpected: leak }), 502, 'unavailable'],
  ]
  for (const [reply, status, error] of cases) {
    upstream(reply)
    const response = await get(weather, '/api/weather?lat=1&lon=1')
    assert.equal(response.status, status)
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    assert.deepEqual(await response.json(), { error })
  }
  assert.ok(logged.mock.callCount() > 0)
  assert.ok(!JSON.stringify(logged.mock.calls.map((call) => call.arguments)).includes(KEY))
})

test('a missing key is reported as unavailable', async () => {
  delete process.env.OPENWEATHER_API_KEY
  assert.equal((await get(geocode, '/api/geocode?q=x')).status, 502)
})

test('days follow the calendar of the city, not UTC', () => {
  // 11:00 UTC is already the next day in Kiritimati (+14) and still the same day in Honolulu (-10).
  const readings = [reading('2026-01-10T11:00:00Z', 20), reading('2026-01-11T09:00:00Z', 25)]
  assert.deepEqual(
    toDays(readings, 14 * 3600).map((day) => day.date),
    ['2026-01-11'],
  )
  assert.deepEqual(
    toDays(readings, -10 * 3600).map((day) => day.date),
    ['2026-01-10'],
  )
  assert.equal(toDays(readings, 0).length, 2)
})

test('a day uses its midday condition and its full temperature range', () => {
  const rain = [{ main: 'Rain' }]
  const [day] = toDays(
    [
      reading('2026-01-10T03:00:00Z', 18),
      reading('2026-01-10T12:00:00Z', 27, { weather: rain, pop: 0.8 }),
      reading('2026-01-10T21:00:00Z', 22),
    ],
    0,
  )
  assert.deepEqual(day, {
    date: '2026-01-10',
    high: 27,
    low: 18,
    rainChance: 80,
    condition: 'Rain',
  })
})
