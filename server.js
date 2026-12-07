import http from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { handleChatRequest } from './chatApi.js'

// Load environment variables from .env
if (existsSync('.env')) {
  const envContent = readFileSync('.env', 'utf-8')
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim()
      let val = trimmed.slice(eqIdx + 1).trim()
      if (val.endsWith(';')) val = val.slice(0, -1).trim()
      process.env[key] = val
    }
  }
}

const PORT = process.env.PORT || 3001

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  if (req.url === '/api/chat' && req.method === 'POST') {
    handleChatRequest(req, res, process.env)
    return
  }

  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not Found' }))
})

server.listen(PORT, () => {
  console.log(`Ollama Chatbot backend server running on http://localhost:${PORT}`)
})
