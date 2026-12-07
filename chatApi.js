import {
  DEFAULT_OLLAMA_BASE_URL,
  DEFAULT_OLLAMA_MODEL,
  generateOllamaChat,
} from './src/utils/ollama.js'

/**
 * Shared Node HTTP handler for POST /api/chat backed by local Ollama.
 */
export function handleChatRequest(req, res, env = process.env) {
  let body = ''
  req.on('data', (chunk) => {
    body += chunk
  })

  req.on('end', async () => {
    try {
      const parsedBody = JSON.parse(body || '{}')
      const { messages = [], model, prompt } = parsedBody

      const resolvedModel =
        model || env.OLLAMA_MODEL || env.VITE_OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL
      const baseUrl =
        env.OLLAMA_BASE_URL || env.VITE_OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL

      const reply = await generateOllamaChat({
        messages,
        prompt,
        model: resolvedModel,
        baseUrl,
      })

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ message: reply }))
    } catch (err) {
      console.error('Ollama Chat Error:', err)
      res.writeHead(err.status || 500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }))
    }
  })
}
