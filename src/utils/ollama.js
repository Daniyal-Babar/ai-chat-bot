export const DEFAULT_OLLAMA_BASE_URL = 'http://127.0.0.1:11434'
export const DEFAULT_OLLAMA_MODEL = 'gemma3:4b'
export const DEFAULT_SYSTEM_INSTRUCTION =
  'You are a helpful, knowledgeable, and polite AI assistant.'

export function normalizeBaseUrl(url) {
  const cleaned = (url || DEFAULT_OLLAMA_BASE_URL).trim().replace(/;+$/, '').replace(/\/+$/, '')
  return cleaned || DEFAULT_OLLAMA_BASE_URL
}

/**
 * Convert chat history and optional prompt into Ollama /api/chat message format.
 */
export function buildOllamaMessages(rawMessages = [], prompt = '') {
  const messages = []
  let hasSystem = false

  for (const msg of rawMessages) {
    if (!msg) continue
    let role = 'user'
    if (msg.role === 'system') {
      role = 'system'
      hasSystem = true
    } else if (msg.role === 'assistant' || msg.role === 'model' || msg.type === 'response') {
      role = 'assistant'
    }

    const content = msg.content ?? msg.text ?? ''
    messages.push({ role, content })
  }

  if (!hasSystem) {
    messages.unshift({ role: 'system', content: DEFAULT_SYSTEM_INSTRUCTION })
  }

  const hasConversationMessages = messages.some((msg) => msg.role !== 'system')
  if (!hasConversationMessages && prompt) {
    messages.push({ role: 'user', content: prompt })
  }

  return messages
}

/**
 * Send a non-streaming chat completion request to a local Ollama instance.
 */
export async function generateOllamaChat({
  messages = [],
  prompt = '',
  model = DEFAULT_OLLAMA_MODEL,
  baseUrl = DEFAULT_OLLAMA_BASE_URL,
}) {
  const endpoint = `${normalizeBaseUrl(baseUrl)}/api/chat`
  const ollamaMessages = buildOllamaMessages(messages, prompt)

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model || DEFAULT_OLLAMA_MODEL,
      messages: ollamaMessages,
      stream: false,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    const error = new Error(errorData.error || `Ollama responded with status ${response.status}`)
    error.status = response.status
    throw error
  }

  const data = await response.json()
  return data?.message?.content?.trim() || 'No response generated.'
}
