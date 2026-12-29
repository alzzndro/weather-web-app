import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import {
  conditionKind,
  formatDay,
  formatLocalTime,
  formatTemp,
  formatWind,
  skyProgress,
} from './format.js'
import {
  loadPlaces,
  loadStorageChoice,
  loadUnit,
  savePlaces,
  saveStorageChoice,
  saveUnit,
} from './storage.js'

const useStorage = (value) =>
  Object.defineProperty(globalThis, 'localStorage', { value, configurable: true })
const fakeStorage = (data = {}) => ({
  getItem: (key) => data[key] ?? null,
  setItem: (key, value) => (data[key] = value),
  removeItem: (key) => delete data[key],
})
afterEach(() => delete globalThis.localStorage)

test('units convert and never show minus zero', () => {
  assert.equal(formatTemp(31, 'C'), '31°')
  assert.equal(formatTemp(31, 'F'), '88°')
  assert.equal(formatTemp(-0.4, 'C'), '0°')
  assert.equal(formatWind(3, 'C'), '11 km/h')
  assert.equal(formatWind(3, 'F'), '7 mph')
})

test('times and days belong to the city, not the visitor', () => {
  const noonUtc = Date.parse('2026-01-10T12:00:00Z') / 1000
  assert.match(formatLocalTime(noonUtc, 8 * 3600), /^8:00\sPM$/)
  assert.match(formatLocalTime(noonUtc, 5.5 * 3600), /^5:30\sPM$/)
  assert.equal(formatDay('2026-01-10', 0), 'Today')
  assert.equal(formatDay('2026-01-11', 1), 'Sun')
})

test('every condition has an icon kind', () => {
  assert.equal(conditionKind('Drizzle'), 'rain')
  assert.equal(conditionKind('Haze'), 'fog')
})

test('the sun and moon follow the clock', () => {
  const sun = { sunrise: 6 * 3600, sunset: 18 * 3600 }
  assert.equal(skyProgress(12 * 3600, { ...sun, isNight: false }), 0.5)
  assert.equal(skyProgress(0, { ...sun, isNight: true }), 0.5) // before sunrise
  assert.equal(skyProgress(24 * 3600, { ...sun, isNight: true }), 0.5) // after sunset
  assert.equal(skyProgress(-12 * 3600, { ...sun, isNight: false }), 0.5) // sun times of the next day
  assert.equal(skyProgress(19 * 3600, { ...sun, isNight: false }), 1) // answer cached before sunset
  assert.equal(skyProgress(0, { sunrise: 0, sunset: 0, isNight: true }), 0.5) // polar night
})

test('saved data survives a round trip', () => {
  useStorage(fakeStorage())
  const manila = { label: 'Manila, PH', lat: 14.59, lon: 120.98 }
  savePlaces([manila])
  saveUnit('F')
  assert.deepEqual(loadPlaces(), [manila])
  assert.equal(loadUnit(), 'F')
})

test('refusing storage deletes saved data and keeps only the refusal', () => {
  const data = {}
  useStorage(fakeStorage(data))
  assert.equal(loadStorageChoice(), null)
  saveStorageChoice('yes')
  savePlaces([{ label: 'Manila, PH', lat: 14.59, lon: 120.98 }])
  saveUnit('F')
  assert.equal(loadStorageChoice(), 'yes')
  assert.equal(loadPlaces().length, 1)
  saveStorageChoice('no')
  assert.deepEqual(data, { 'storage-choice': '"no"' })
})

test('damaged or blocked storage falls back to defaults', () => {
  const good = { label: 'Oslo, NO', lat: 59.91, lon: 10.75 }
  for (const places of ['{oops', '"text"', 'null', '{}']) {
    useStorage(fakeStorage({ places, unit: places }))
    assert.deepEqual(loadPlaces(), [])
    assert.equal(loadUnit(), 'C')
  }
  const mixed = [null, { label: 'x' }, { ...good, lat: '1' }, { ...good, lat: 91 }, good]
  useStorage(fakeStorage({ places: JSON.stringify(mixed) }))
  assert.deepEqual(loadPlaces(), [good])

  const blocked = () => {
    throw new Error('blocked')
  }
  useStorage({ getItem: blocked, setItem: blocked, removeItem: blocked })
  assert.equal(loadStorageChoice(), null)
  saveStorageChoice('no')
  assert.deepEqual(loadPlaces(), [])
  savePlaces([good])
})
