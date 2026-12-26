import { useEffect, useState } from 'react'
import { FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { clearApiLogs, subscribeApiLogs, type ApiLogEntry } from '../api/logger'
import { API_URL, TENANT_SLUG } from '../config'

function pretty(value: unknown): string {
  if (value === undefined) return '(none)'
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

function statusColor(entry: ApiLogEntry): string {
  if (entry.status === 0 || entry.status >= 500) return '#ef4444'
  if (entry.status >= 400) return '#f59e0b'
  return '#22c55e'
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-GB', { hour12: false })
}

/** Dev-only floating button and modal showing all captured API requests, payloads, statuses, and responses. */
export function ApiConsole() {
  const insets = useSafeAreaInsets()
  const [open, setOpen] = useState(false)
  const [logs, setLogs] = useState<ApiLogEntry[]>([])
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  useEffect(() => {
    if (!__DEV__) return
    return subscribeApiLogs(setLogs)
  }, [])

  if (!__DEV__) return null

  const errorCount = logs.filter((l) => !l.ok).length

  const copyEntry = async (entry: ApiLogEntry) => {
    const text = [
      `${entry.method} ${entry.url}`,
      `Status: ${entry.status === 0 ? 'NETWORK_ERROR' : entry.status} (${entry.durationMs}ms)`,
      `Payload:\n${pretty(entry.payload)}`,
      entry.error !== undefined ? `Error:\n${entry.error}` : `Response:\n${pretty(entry.response)}`,
    ].join('\n\n')
    await Clipboard.setStringAsync(text)
    setCopiedId(entry.id)
    setTimeout(() => setCopiedId((cur) => (cur === entry.id ? null : cur)), 1500)
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open API console"
        onPress={() => setOpen(true)}
        style={[
          styles.fab,
          { bottom: Math.max(insets.bottom, 12) + 64, backgroundColor: errorCount > 0 ? '#7f1d1d' : '#1f2937' },
        ]}
      >
        <Text style={styles.fabText}>
          API {logs.length}
          {errorCount > 0 ? ` (${errorCount}!)` : ''}
        </Text>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={[styles.container, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>API Console</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                {API_URL} ({TENANT_SLUG})
              </Text>
            </View>
            <Pressable accessibilityRole="button" onPress={clearApiLogs} style={styles.headerBtn}>
              <Text style={styles.headerBtnText}>Clear</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setOpen(false)} style={[styles.headerBtn, styles.closeBtn]}>
              <Text style={styles.headerBtnText}>Close</Text>
            </Pressable>
          </View>

          <FlatList
            data={logs}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>No API calls captured yet.</Text>}
            renderItem={({ item }) => {
              const expanded = expandedId === item.id
              const color = statusColor(item)
              return (
                <View style={styles.card}>
                  <Pressable onPress={() => setExpandedId(expanded ? null : item.id)} style={styles.cardHeader}>
                    <View style={[styles.badge, { borderColor: color }]}>
                      <Text style={[styles.badgeText, { color }]}>{item.status === 0 ? 'ERR' : item.status}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.methodPath} numberOfLines={expanded ? undefined : 1}>
                        {item.method} {item.path}
                      </Text>
                      <Text style={styles.meta}>
                        #{item.id} · {formatTime(item.timestamp)} · {item.durationMs}ms
                      </Text>
                    </View>
                    <Text style={styles.chevron}>{expanded ? '−' : '+'}</Text>
                  </Pressable>

                  {expanded && (
                    <View style={styles.details}>
                      <Text style={styles.label}>URL</Text>
                      <Text selectable style={styles.code}>
                        {item.url}
                      </Text>

                      <Text style={styles.label}>Payload</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <Text selectable style={styles.code}>
                          {pretty(item.payload)}
                        </Text>
                      </ScrollView>

                      <Text style={styles.label}>{item.error !== undefined ? 'Error' : 'Response'}</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <Text selectable style={[styles.code, item.error !== undefined ? { color: '#fca5a5' } : null]}>
                          {item.error !== undefined ? item.error : pretty(item.response)}
                        </Text>
                      </ScrollView>

                      <Pressable accessibilityRole="button" onPress={() => void copyEntry(item)} style={styles.copyBtn}>
                        <Text style={styles.copyBtnText}>{copiedId === item.id ? 'Copied' : 'Copy log'}</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              )
            }}
          />
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
    opacity: 0.9,
    zIndex: 9999,
    elevation: 10,
  },
  fabText: { color: '#f9fafb', fontSize: 12, fontWeight: '700' },
  container: { flex: 1, backgroundColor: '#0b0f17' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#263042',
  },
  title: { color: '#f9fafb', fontSize: 18, fontWeight: '700' },
  subtitle: { color: '#9ca3af', fontSize: 11, marginTop: 2 },
  headerBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#1f2937' },
  closeBtn: { backgroundColor: '#374151' },
  headerBtnText: { color: '#f9fafb', fontSize: 13, fontWeight: '600' },
  list: { padding: 12, gap: 8 },
  empty: { color: '#9ca3af', textAlign: 'center', marginTop: 40, fontSize: 14 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#263042',
    overflow: 'hidden',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  badge: { minWidth: 44, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, borderWidth: 1, alignItems: 'center' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  methodPath: { color: '#f3f4f6', fontSize: 13, fontWeight: '600' },
  meta: { color: '#9ca3af', fontSize: 11 },
  chevron: { color: '#9ca3af', fontSize: 18, paddingHorizontal: 4 },
  details: { padding: 12, paddingTop: 0, gap: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#1f2937' },
  label: { color: '#d9b45a', fontSize: 11, fontWeight: '700', marginTop: 6, textTransform: 'uppercase' },
  code: { color: '#e5e7eb', fontSize: 12, fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
  copyBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#1f2937',
  },
  copyBtnText: { color: '#f9fafb', fontSize: 12, fontWeight: '600' },
})
