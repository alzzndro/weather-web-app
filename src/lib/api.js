const MESSAGES = {
  400: 'That search didn’t work. Type the name of a city.',
  429: 'Too many requests right now. Wait a minute, then try again.',
}

async function getJson(path, params, signal) {
  let response
  try {
    response = await fetch(`${path}?${new URLSearchParams(params)}`, { signal })
    if (response.ok) return await response.json()
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error('Can’t reach the weather service. Check your connection and try again.', {
      cause: error,
    })
  }
  throw new Error(
    MESSAGES[response.status] ?? 'The weather service isn’t answering. Try again in a few minutes.',
  )
}

export const findPlaces = (q, signal) => getJson('/api/geocode', { q }, signal)

export const getWeather = ({ lat, lon }, signal) => getJson('/api/weather', { lat, lon }, signal)

/** Asks the browser for the position, rounded to about 1 km before it goes anywhere. */
export const getPosition = () =>
  new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          lat: Number(coords.latitude.toFixed(2)),
          lon: Number(coords.longitude.toFixed(2)),
        }),
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? 'Location is turned off for this site. Allow it in your browser, or search for a city.'
              : 'Your location couldn’t be found. Search for a city instead.',
          ),
        ),
      { timeout: 10000, maximumAge: 600000 },
    )
  })
