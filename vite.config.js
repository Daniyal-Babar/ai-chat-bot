import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handleChatRequest } from './chatApi.js'

function apiPlugin() {
  return {
    name: 'api-server',
    configureServer(server) {
      server.middlewares.use('/api/chat', (req, res, next) => {
        if (req.method !== 'POST') {
          return next()
        }

        const env = loadEnv(server.config.mode, process.cwd(), '')
        handleChatRequest(req, res, { ...process.env, ...env })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiPlugin()],
})
