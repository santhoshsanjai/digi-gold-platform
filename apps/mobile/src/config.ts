import Constants from 'expo-constants'
import { Platform } from 'react-native'

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1'])

function getDevHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri
  if (!hostUri) return null
  const cleaned = hostUri.replace(/^[a-z]+:\/\//i, '')
  const host = cleaned.split('/')[0]?.split(':')[0]
  return host && host.length > 0 ? host : null
}

function resolveApiUrl(raw?: string): string {
  const base = (raw?.trim() || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '')

  // On web, loopback resolves directly to the local machine.
  if (Platform.OS === 'web') return base

  const match = base.match(/^(https?:\/\/)([^/:]+)(:\d+)?(\/.*)?$/i)
  if (!match) return base
  const [, protocol, host, port = '', path = ''] = match

  // On phones/emulators, localhost/127.0.0.1 points to the device itself.
  // Rewrite loopback hosts to the Metro dev server IP so physical devices reach the PC.
  if (LOOPBACK_HOSTS.has(host.toLowerCase())) {
    const devHost = getDevHost()
    if (devHost && !LOOPBACK_HOSTS.has(devHost.toLowerCase())) {
      return `${protocol}${devHost}${port}${path}`
    }
    if (Platform.OS === 'android') {
      return `${protocol}10.0.2.2${port}${path}`
    }
  }

  return base
}

export const TENANT_SLUG = process.env.EXPO_PUBLIC_TENANT_SLUG?.trim() || 'demo'
export const API_URL = resolveApiUrl(process.env.EXPO_PUBLIC_API_URL)

if (__DEV__) {
  console.log(`[API CONFIG] platform=${Platform.OS} tenant=${TENANT_SLUG} apiUrl=${API_URL} hostUri=${Constants.expoConfig?.hostUri ?? 'none'}`)
}

