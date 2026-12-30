import type { SupportedModel } from './models'
import type { ChatMessage, ConnectionStatus } from './types'

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'

export class ConnectionError extends Error {
  readonly kind = 'connection' as const

  constructor(message = 'connection failed') {
    super(message)
    this.name = 'ConnectionError'
  }
}

export class AuthError extends Error {
  readonly kind = 'auth' as const

  constructor(message = 'authentication failed') {
    super(message)
    this.name = 'AuthError'
  }
}

export class RateLimitError extends Error {
  readonly kind = 'rate-limit' as const

  constructor(message = 'rate limited') {
    super(message)
    this.name = 'RateLimitError'
  }
}

export class TranslationError extends Error {
  readonly kind = 'translation' as const

  constructor(message = 'translation failed') {
    super(message)
    this.name = 'TranslationError'
  }
}

export type Inference = {
  checkHealth(apiKey: string, signal?: AbortSignal): Promise<ConnectionStatus>
  translate(
    apiKey: string,
    model: SupportedModel,
    messages: ChatMessage[],
    signal: AbortSignal,
  ): AsyncGenerator<string>
}

function isAuthStatus(status: number): boolean {
  return status === 401 || status === 403
}

export function createInference(fetchFn: typeof fetch = fetch): Inference {
  return {
    // Reads the key's own information: unlike the public model list, this
    // fails when the key is not valid.
    async checkHealth(apiKey, signal) {
      try {
        const response = await fetchFn(`${OPENROUTER_BASE_URL}/key`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${apiKey}` },
          signal,
        })
        if (response.ok) {
          return 'ready'
        }
        return isAuthStatus(response.status) ? 'auth-failed' : 'unavailable'
      } catch (error) {
        if (isAbortError(error)) {
          throw error
        }
        return 'unavailable'
      }
    },

    async *translate(apiKey, model, messages, signal) {
      let response: Response
      try {
        response = await fetchFn(`${OPENROUTER_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            ...model.parameters,
            model: model.id,
            messages,
            stream: true,
          }),
          signal,
        })
      } catch (error) {
        if (isAbortError(error)) {
          throw error
        }
        throw new ConnectionError(
          error instanceof Error ? error.message : 'connection failed',
        )
      }

      if (isAuthStatus(response.status)) {
        throw new AuthError(`HTTP ${response.status}`)
      }
      if (response.status === 429) {
        throw new RateLimitError(`HTTP ${response.status}`)
      }
      if (!response.ok) {
        throw new TranslationError(`HTTP ${response.status}`)
      }
      if (!response.body) {
        throw new TranslationError('empty response body')
      }

      yield* readSseContent(response.body)
    },
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  )
}

const DONE_MARKER = '[DONE]'

// Returns normally only when the stream reports a complete translation.
async function* readSseContent(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      let result: ReadableStreamReadResult<Uint8Array>
      try {
        result = await reader.read()
      } catch (error) {
        if (isAbortError(error)) {
          throw error
        }
        throw new ConnectionError(
          error instanceof Error ? error.message : 'connection failed',
        )
      }

      const { done, value } = result
      if (done) {
        // The final line may arrive without a trailing newline.
        if (dataFromSseLine(buffer + decoder.decode()) === DONE_MARKER) {
          return
        }
        throw new ConnectionError('stream ended before completion')
      }
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const data = dataFromSseLine(line)
        if (data === '') {
          continue
        }
        if (data === DONE_MARKER) {
          return
        }
        const { content, truncated } = parseChunk(data)
        if (content.length > 0) {
          yield content
        }
        if (truncated) {
          throw new TranslationError('output truncated by the length limit')
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

function dataFromSseLine(line: string): string {
  const trimmed = line.trim()
  return trimmed.startsWith('data:') ? trimmed.slice('data:'.length).trim() : ''
}

function parseChunk(data: string): { content: string; truncated: boolean } {
  let parsed: unknown
  try {
    parsed = JSON.parse(data)
  } catch {
    throw new TranslationError('malformed stream')
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new TranslationError('malformed stream')
  }

  const chunk = parsed as {
    error?: unknown
    choices?: Array<{ delta?: { content?: unknown }; finish_reason?: unknown }>
  }
  if (chunk.error !== undefined && chunk.error !== null) {
    throw new TranslationError('inference reported an error during the stream')
  }

  const choice = chunk.choices?.[0]
  const content = choice?.delta?.content ?? ''
  if (typeof content !== 'string') {
    throw new TranslationError('malformed stream')
  }
  return { content, truncated: choice?.finish_reason === 'length' }
}
