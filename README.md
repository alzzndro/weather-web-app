# Weather

Search for any city and see its current weather and the next 5 days. The forecast is drawn as a landscape: each hill is a day, and hotter days stand taller. The sun or moon shows the time of day in that city.

Made by Jose Lesandro with Vue. Live at https://lesandro-weather.netlify.app

<img src="docs/screenshot.jpg" alt="The app on a phone, showing Manila with five hills for the forecast" width="300">

## Features

- City search that asks which place you mean when several share a name
- Weather for your location, asked for only when you press the button
- Saved cities, kept in your browser if you allow it (the first one opens when you start the app)
- °C with km/h, or °F with mph

## Run it on your computer

You need Node 24 or later and a free [OpenWeather API key](https://home.openweathermap.org/api_keys).

1. Run `npm install`.
2. Copy `.env.example` to `.env` and put your key in it. Git ignores `.env`.
3. Run `npm run dev` and open the address it prints. This runs the server functions too, without Netlify's rate limits and caching.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code for mistakes |
| `npm run build` | Builds the site into `dist/` |

## How it works

The browser never sees the API key. It calls two Netlify Functions, and they call OpenWeather:

- `/api/geocode?q=manila` finds matching places
- `/api/weather?lat=14.59&lon=120.98` returns the current weather and the forecast

Both check their input, allow about 15 requests a minute per visitor, and cache successful answers.

## Privacy

The app has no cookies, accounts or tracking. With the visitor's permission it keeps saved cities and the unit choice in the browser's local storage. `terms.html` explains this to visitors, so update it when you change what the app stores or sends.

## Deploy

Link the repository to a Netlify site and add `OPENWEATHER_API_KEY` to its environment variables. Build settings and security headers are in `netlify.toml`.

Uploading the `dist` folder by hand is not enough, because that leaves out the functions.

## Credits

Weather data by [OpenWeather](https://openweathermap.org/). Font: [Gabarito](https://github.com/naipefoundry/gabarito) (SIL Open Font License).
