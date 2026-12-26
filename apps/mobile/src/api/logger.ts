export interface ApiLogEntry {
  id: number
  timestamp: string
  method: string
  url: string
  path: string
  payload?: unknown
  status: number
  ok: boolean
  durationMs: number
  response?: unknown
  error?: string
}

type Listener = (entries: ApiLogEntry[]) => void

const MAX_LOGS = 100
const SENSITIVE_KEYS = new Set([
  'password',
  'current_password',
  'new_password',
  'access_token',
  'refresh_token',
  'password_change_token',
  'authorization',
])

let nextId = 1
let entries: ApiLogEntry[] = []
const listeners = new Set<Listener>()

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 6 || value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map((item) => sanitize(item, depth + 1))
  const out: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    out[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : sanitize(val, depth + 1)
  }
  return out
}

function formatJson(value: unknown): string {
  if (value === undefined) return '(none)'
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function emit() {
  for (const listener of listeners) listener(entries)
}

export function getApiLogs(): ApiLogEntry[] {
  return entries
}

export function clearApiLogs(): void {
  entries = []
  emit()
}

export function subscribeApiLogs(listener: Listener): () => void {
  listeners.add(listener)
  listener(entries)
  return () => {
    listeners.delete(listener)
  }
}

export function logApiCall(input: Omit<ApiLogEntry, 'id' | 'timestamp'>): ApiLogEntry {
  const entry: ApiLogEntry = {
    ...input,
    id: nextId++,
    timestamp: new Date().toISOString(),
    payload: input.payload === undefined ? undefined : sanitize(input.payload),
    response: input.response === undefined ? undefined : sanitize(input.response),
  }

  entries = [entry, ...entries].slice(0, MAX_LOGS)
  emit()

  if (__DEV__) {
    const statusLabel = entry.status === 0 ? '0 (NETWORK_ERROR)' : String(entry.status)
    const header = `[API #${entry.id}] ${entry.ok ? 'OK' : 'FAIL'} ${entry.method} ${entry.url} | status=${statusLabel} | ${entry.durationMs}ms`
    const lines = [
      header,
      `  payload: ${formatJson(entry.payload)}`,
      entry.error !== undefined ? `  error: ${entry.error}` : `  response: ${formatJson(entry.response)}`,
    ]
    // Use console.log even on non-2xx responses so expected 4xx/422 errors do not trigger
    // React Native's RedBox overlay like an unhandled exception.
    console.log(lines.join('\n'))
  }

  return entry
}
