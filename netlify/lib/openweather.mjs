const BASE = 'https://api.openweathermap.org'

export class ApiError extends Error {
  constructor(status, code) {
    super(code)
    this.status = status
    this.code = code
  }
}

export async function callOpenWeather(path, params) {
  const key = process.env.OPENWEATHER_API_KEY
  if (!key) {
    console.error('OPENWEATHER_API_KEY is not set')
    throw new ApiError(502, 'unavailable')
  }

  const url = new URL(path, BASE)
  url.search = new URLSearchParams({ ...params, appid: key })

  let status
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
    status = response.status
    if (response.ok) return await response.json()
  } catch (error) {
    // Only the name: a fetch error can carry the URL, and the URL holds the key.
    console.error('OpenWeather request failed:', path, error.name)
    throw new ApiError(502, 'unavailable')
  }

  console.error('OpenWeather answered with an error:', path, status)
  throw status === 429 ? new ApiError(429, 'busy') : new ApiError(502, 'unavailable')
}

/** Wraps a function so every answer is JSON, and only successful ones are cached. */
export function jsonHandler({ maxAge, params }, getData) {
  return async (req) => {
    try {
      if (req.method !== 'GET') throw new ApiError(405, 'method_not_allowed')
      const data = await getData(new URL(req.url).searchParams)
      return Response.json(data, {
        headers: {
          'Cache-Control': 'no-cache',
          'Netlify-CDN-Cache-Control': `public, durable, max-age=${maxAge}`,
          // Ignore unknown parameters, so they can't be used to skip the cache.
          'Netlify-Vary': `query=${params.join('|')}`,
          'X-Content-Type-Options': 'nosniff',
        },
      })
    } catch (error) {
      if (!(error instanceof ApiError)) console.error('Unexpected failure:', error.name)
      const { status, code } = error instanceof ApiError ? error : new ApiError(502, 'unavailable')
      return Response.json(
        { error: code },
        { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } },
      )
    }
  }
}
