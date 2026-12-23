import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ConfigProvider, Result, Spin, theme as antdTheme } from 'antd'
import { usePublicConfigQuery } from '../store/api/authApi.ts'
import { errorStatus } from '@digigold/web-common/utils/errors.ts'
import { ThemeContext, type Brand, type ThemeMode } from './themeContext.ts'

const MODE_KEY = 'dg.crm.theme'

const LIGHT_SURFACES = {
  colorBgLayout: '#f7f4ed',
  colorBgContainer: '#fffdf9',
  colorBgElevated: '#ffffff',
  colorBorder: '#e5dcc9',
  colorBorderSecondary: '#efe8da',
  colorText: '#1b1814',
  colorTextSecondary: '#6c6356',
}

const DARK_SURFACES = {
  colorBgLayout: '#0b0a08',
  colorBgContainer: '#14120e',
  colorBgElevated: '#1d1a14',
  colorBorder: '#2c261c',
  colorBorderSecondary: '#221d15',
  colorText: '#f5efe4',
  colorTextSecondary: '#a69c8b',
}

const SYSTEM_FONTS = new Set(['system-ui', 'sans-serif', 'serif', 'monospace'])

function initialMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(MODE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore blocked storage
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function loadFont(family: string) {
  if (!family || SYSTEM_FONTS.has(family)) return
  const id = 'brand-font'
  const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;500;600;700&display=swap`
  const existing = document.getElementById(id) as HTMLLinkElement | null
  if (existing?.href === href) return
  const link = existing ?? Object.assign(document.createElement('link'), { id, rel: 'stylesheet' })
  link.href = href
  if (!existing) document.head.appendChild(link)
}

function setFavicon(url: string) {
  if (!url) return
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (link) {
    link.href = url
    link.removeAttribute('type')
  }
}

/**
 * Colours, logo, name and font come from the client's branding, set in the Platform
 * Console. Nothing about any one client is built into the CRM.
 */
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(initialMode)
  const { data: config, error, isLoading, refetch } = usePublicConfigQuery()

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    try {
      localStorage.setItem(MODE_KEY, next)
    } catch {
      // ignore blocked storage
    }
  }, [])
  const toggleTheme = useCallback(
    () => setMode(mode === 'light' ? 'dark' : 'light'),
    [mode, setMode],
  )

  const brand = useMemo<Brand>(() => {
    const b = config?.branding
    return {
      name: b?.display_name || config?.name || 'CRM',
      logoUrl: b?.logo_url ?? '',
      primaryColor: b?.primary_color ?? '#B8860B',
      secondaryColor: b?.secondary_color ?? '#1F2937',
      supportEmail: b?.support_email ?? '',
      supportPhone: b?.support_phone ?? '',
    }
  }, [config])
  const fontFamily = config?.branding.font_family || 'Inter'

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', mode === 'dark')
    root.style.colorScheme = mode
    root.style.setProperty('--brand-primary', brand.primaryColor)
    root.style.setProperty('--brand-secondary', brand.secondaryColor)
    root.style.setProperty('--brand-font', `'${fontFamily}'`)
  }, [mode, brand, fontFamily])

  useEffect(() => {
    if (!config) return
    document.title = `${brand.name} · CRM`
    setFavicon(config.branding.favicon_url ?? '')
    loadFont(fontFamily)
  }, [config, brand.name, fontFamily])

  const contextValue = useMemo(
    () => ({ mode, setMode, toggleTheme, brand }),
    [mode, setMode, toggleTheme, brand],
  )

  const themeConfig = useMemo(
    () => ({
      algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: brand.primaryColor,
        colorLink: brand.primaryColor,
        borderRadius: 10,
        borderRadiusLG: 14,
        controlHeight: 38,
        controlHeightLG: 44,
        fontFamily: `'${fontFamily}', system-ui, sans-serif`,
        ...(mode === 'dark' ? DARK_SURFACES : LIGHT_SURFACES),
      },
      components: {
        Layout: {
          siderBg: mode === 'dark' ? '#100e0b' : '#fcfaf4',
          headerBg: mode === 'dark' ? '#14120e' : '#fffdf9',
          bodyBg: mode === 'dark' ? '#0b0a08' : '#f7f4ed',
        },
        Table: {
          headerBg: mode === 'dark' ? '#1a1712' : '#f4efe5',
          rowHoverBg: mode === 'dark' ? '#1d1a14' : '#faf6ed',
          borderColor: mode === 'dark' ? '#241f17' : '#efe8da',
        },
        Modal: {
          contentBg: mode === 'dark' ? '#14120e' : '#fffdf9',
          headerBg: mode === 'dark' ? '#14120e' : '#fffdf9',
        },
        Segmented: {
          trackBg: mode === 'dark' ? '#1c1913' : '#efe9dc',
          itemSelectedBg: mode === 'dark' ? '#2b251c' : '#fffdf9',
        },
        Button: {
          fontWeight: 500,
        },
      },
    }),
    [mode, brand.primaryColor, fontFamily],
  )

  let body = children
  if (isLoading) {
    body = (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="flex flex-col items-center gap-4 text-center crm-stagger">
          <div className="w-12 h-12 rounded-2xl border border-[var(--crm-border)] bg-[var(--crm-surface)] shadow-sm grid place-items-center">
            <Spin size="default" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-[var(--crm-ink)]">
              Preparing workspace
            </div>
            <div className="text-xs text-[var(--crm-muted)] mt-0.5">
              Loading client branding and configuration
            </div>
          </div>
        </div>
      </div>
    )
  } else if (error) {
    body = (
      <div className="min-h-screen grid place-items-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[var(--crm-border)] bg-[var(--crm-surface)] p-6 shadow-md crm-stagger">
          {errorStatus(error) === 404 ? (
            <Result
              status="404"
              title="This address is not set up"
              subTitle="No jeweller is linked to this CRM address. Check the link you were given."
            />
          ) : (
            <Result
              status="warning"
              title="Cannot reach the server"
              subTitle="Check your connection and try again."
              extra={
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-medium border-0 cursor-pointer hover:bg-primary-600 transition-colors"
                  onClick={() => refetch()}
                >
                  Try again
                </button>
              }
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      <ConfigProvider theme={themeConfig}>{body}</ConfigProvider>
    </ThemeContext.Provider>
  )
}
