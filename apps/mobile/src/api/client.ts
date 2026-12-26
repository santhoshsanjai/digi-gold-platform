import { API_URL } from '../config'
import { getItem, removeItem, setItem } from '../storage'
import { logApiCall } from './logger'
import type { Tokens } from './types'

/** Only the refresh token is kept on the phone (keychain / keystore); the access token lives
 * in memory and is fetched again with it after a restart. */
const REFRESH_KEY = 'dg.refresh'
/** Refresh this many ms before the access token's expiry, so requests rarely meet a 401. */
const EARLY_MS = 30_000

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Machine-readable reason from the API, such as `pan_required` or `email_taken`. */
    readonly code?: string,
    /** Field-level validation messages parsed from FastAPI 422 responses, keyed by field name. */
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message)
  }
}

let accessToken: string | null = null
let accessExpiresAt = 0
let onSessionLost: () => void = () => { }
let refreshing: Promise<boolean> | null = null

/** Called once when the refresh token is rejected, so the app can return to sign-in. */
export const setSessionLostHandler = (fn: () => void) => {
  onSessionLost = fn
}

export async function storeTokens(tokens: Pick<Tokens, 'access_token' | 'refresh_token' | 'expires_in'>) {
  accessToken = tokens.access_token
  accessExpiresAt = Date.now() + tokens.expires_in * 1000
  await setItem(REFRESH_KEY, tokens.refresh_token)
}

export async function clearTokens() {
  accessToken = null
  accessExpiresAt = 0
  await removeItem(REFRESH_KEY)
}

export const storedRefreshToken = () => getItem(REFRESH_KEY)

interface SendResult {
  res: Response
  data: unknown
  rawText: string
}

async function readBody(res: Response): Promise<{ data: unknown; rawText: string }> {
  if (res.status === 204) return { data: undefined, rawText: '' }
  const rawText = await res.text().catch(() => '')
  if (!rawText) return { data: undefined, rawText: '' }
  try {
    return { data: JSON.parse(rawText), rawText }
  } catch {
    return { data: undefined, rawText }
  }
}

async function send(path: string, method: string, body: unknown, auth: boolean): Promise<SendResult> {
  const url = API_URL + path
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`
  const startedAt = Date.now()
  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const durationMs = Date.now() - startedAt
    // Read the body once instead of calling res.clone(), which can fail on React Native/Hermes.
    const { data, rawText } = await readBody(res)
    const preview =
      data !== undefined ? data : rawText.length > 2000 ? `${rawText.slice(0, 2000)}…` : rawText || undefined
    logApiCall({
      method,
      url,
      path,
      payload: body,
      status: res.status,
      ok: res.ok,
      durationMs,
      response: preview,
    })
    return { res, data, rawText }
  } catch (err) {
    const durationMs = Date.now() - startedAt
    logApiCall({
      method,
      url,
      path,
      payload: body,
      status: 0,
      ok: false,
      durationMs,
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    })
    throw new ApiError('No connection. Check your internet and try again.', 0, 'offline')
  }
}

/**
 * Exchanges the refresh token for a new pair. Concurrent callers share one request, because
 * the API rotates refresh tokens and a second use of the old one would end the session.
 *
 * Resolves `true` when a session is still usable (including when the phone is offline, so a
 * dropped connection never signs anyone out), `false` once the API has rejected the token.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    const token = await getItem(REFRESH_KEY)
    if (!token) return false
    const result = await send('/app/auth/refresh', 'POST', { refresh_token: token }, false).catch(
      () => null,
    )
    if (!result) return true
    if (result.res.status === 401) {
      await clearTokens()
      return false
    }
    if (!result.res.ok) return true // A server hiccup is not a reason to sign out.
    if (result.data) await storeTokens(result.data as Tokens)
    return true
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

function cleanValidationMessage(msg: string): string {
  const cleaned = msg.replace(/^(Value|Assertion) error,\s*/i, '').trim()
  if (!cleaned) return 'Invalid value.'
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function toError(status: number, data: unknown): ApiError {
  let detail = 'Something went wrong. Please try again.'
  let code: string | undefined
  let fieldErrors: Record<string, string> | undefined

  if (data && typeof data === 'object') {
    const j = data as { detail?: unknown; code?: unknown }
    if (typeof j.code === 'string') code = j.code

    if (typeof j.detail === 'string' && j.detail.trim()) {
      detail = cleanValidationMessage(j.detail)
    } else if (Array.isArray(j.detail) && j.detail.length > 0) {
      const messages: string[] = []
      const fields: Record<string, string> = {}
      for (const item of j.detail) {
        if (!item || typeof item !== 'object') continue
        const entry = item as { msg?: unknown; loc?: unknown }
        if (typeof entry.msg !== 'string') continue
        const msg = cleanValidationMessage(entry.msg)
        messages.push(msg)
        if (Array.isArray(entry.loc) && entry.loc.length > 0) {
          const field = String(entry.loc[entry.loc.length - 1])
          if (field && field !== 'body' && !fields[field]) {
            fields[field] = msg
          }
        }
      }
      if (messages.length > 0) detail = messages.join('\n')
      if (Object.keys(fields).length > 0) fieldErrors = fields
    }
  }

  if (status >= 500) detail = 'Something went wrong on our side. Please try again.'
  return new ApiError(detail, status, code, fieldErrors)
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  /** Public endpoints and sign-in send no token and never trigger a refresh. */
  auth?: boolean
}

/**
 * Calls the API. Authenticated calls refresh an expired access token first, and a 401 is
 * refreshed and retried exactly once: the API rejects a stale token before doing any work,
 * so the retry cannot repeat a payment or other change.
 */
export async function api<T>(path: string, { method = 'GET', body, auth = true }: Options = {}): Promise<T> {
  if (auth && (!accessToken || Date.now() > accessExpiresAt - EARLY_MS)) {
    await refreshSession()
  }
  let result = await send(path, method, body, auth)
  if (result.res.status === 401 && auth) {
    if (await refreshSession()) result = await send(path, method, body, auth)
    if (result.res.status === 401) onSessionLost()
  }
  if (!result.res.ok) throw toError(result.res.status, result.data)
  return result.res.status === 204 ? (undefined as T) : (result.data as T)
}
