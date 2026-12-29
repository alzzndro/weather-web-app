const isPlace = (place) =>
  typeof place?.label === 'string' &&
  Math.abs(place.lat) <= 90 &&
  Math.abs(place.lon) <= 180 &&
  typeof place.lat === 'number' &&
  typeof place.lon === 'number'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null // blocked storage or damaged data: start fresh
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Blocked or full storage: the app still works, it just won't remember.
  }
}

export const loadPlaces = () => {
  const places = read('places')
  return Array.isArray(places) ? places.filter(isPlace) : []
}
export const savePlaces = (places) => write('places', places)

export const loadUnit = () => (read('unit') === 'F' ? 'F' : 'C')
export const saveUnit = (unit) => write('unit', unit)
