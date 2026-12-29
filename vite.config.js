import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

/** Lets `npm run dev` answer /api calls with the same functions Netlify runs in production. */
const localFunctions = {
  name: 'local-functions',
  apply: 'serve',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), 'OPENWEATHER_'))

    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      const name = url.pathname.match(/^\/api\/(geocode|weather)$/)?.[1]
      if (!name) return next()
      try {
        const { default: handler } = await server.ssrLoadModule(`/netlify/functions/${name}.mjs`)
        const response = await handler(new Request(url, { method: req.method }))
        res.writeHead(response.status, Object.fromEntries(response.headers))
        res.end(await response.text())
      } catch (error) {
        next(error)
      }
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), localFunctions],
  build: { rolldownOptions: { input: ['index.html', 'terms.html'] } },
})
