import React, { useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Button, Drawer, Dropdown, Grid, Layout, Menu, Tooltip } from 'antd'
import type { MenuProps } from 'antd'
import {
  ChevronDown,
  KeyRound,
  LogOut,
  Menu as MenuIcon,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from 'lucide-react'
import { BrandMark } from '../components/common/BrandMark.tsx'
import { useAuth } from '../providers/authContext.ts'
import { useTheme } from '../providers/themeContext.ts'
import { menuIcon } from './menuIcons.ts'

const { Header, Sider, Content } = Layout

/** Picks the menu entry for the current page, including nested pages like /customers/:id. */
function selectedMenuItem<T extends { key: string; path: string }>(
  pathname: string,
  paths: T[],
): T | undefined {
  return paths
    .filter((m) => (m.path === '/' ? pathname === '/' : pathname.startsWith(m.path)))
    .sort((a, b) => b.path.length - a.path.length)[0]
}

export const MainLayout: React.FC = () => {
  const { user, signOut } = useAuth()
  const { mode, toggleTheme, brand } = useTheme()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const screens = Grid.useBreakpoint()
  const isDesktop = Boolean(screens.lg)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const activeItem = useMemo(
    () => selectedMenuItem(pathname, user?.menu ?? []),
    [pathname, user?.menu],
  )
  const selectedKeys = activeItem ? [activeItem.key] : []

  // The side menu comes from the API, built from the permissions of the user's role.
  const items = useMemo<MenuProps['items']>(
    () =>
      (user?.menu ?? []).map((m) => {
        const Icon = menuIcon(m.icon)
        return { key: m.key, icon: <Icon size={18} strokeWidth={1.85} />, label: m.label }
      }),
    [user],
  )

  const onMenuClick: MenuProps['onClick'] = ({ key }) => {
    const item = user?.menu.find((m) => m.key === key)
    if (item) navigate(item.path)
    setDrawerOpen(false)
  }

  const userMenu: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <KeyRound size={16} />,
      label: 'Profile and password',
      onClick: () => navigate('/profile'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      danger: true,
      icon: <LogOut size={16} />,
      label: 'Log out',
      onClick: async () => {
        await signOut()
        navigate('/login', { replace: true })
      },
    },
  ]

  const initials = (user?.name ?? '?')
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const renderSidebarBody = (isDrawer: boolean) => {
    const isCollapsed = !isDrawer && collapsed
    return (
      <div className="flex flex-col h-full">
        {/* Sidebar Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-[var(--crm-border-subtle)] shrink-0 transition-all duration-300 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={34} />
            <div
              className={`min-w-0 overflow-hidden transition-all duration-300 ${
                isCollapsed ? 'max-w-0 opacity-0 -translate-x-2' : 'max-w-[148px] opacity-100 translate-x-0'
              }`}
            >
              <div className="font-display font-semibold text-[1.08rem] leading-tight truncate text-[var(--crm-ink)]">
                {brand.name}
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--crm-muted)] truncate">
                Bullion CRM
              </div>
            </div>
          </div>

          {isDrawer ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="w-8 h-8 rounded-lg grid place-items-center text-[var(--crm-muted)] hover:text-[var(--crm-ink)] hover:bg-[var(--crm-surface-elevated)] transition-all duration-200 hover:rotate-90 cursor-pointer border-0 bg-transparent"
            >
              <X size={18} />
            </button>
          ) : (
            !isCollapsed && (
              <Tooltip title="Collapse sidebar" placement="right">
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse sidebar"
                  className="w-8 h-8 rounded-lg grid place-items-center text-[var(--crm-muted)] hover:text-[var(--crm-ink)] hover:bg-[var(--crm-surface-elevated)] transition-all duration-200 cursor-pointer border-0 bg-transparent shrink-0"
                >
                  <PanelLeftClose size={17} />
                </button>
              </Tooltip>
            )
          )}
        </div>

        {/* Navigation Section Label */}
        <div
          className={`px-4 overflow-hidden transition-all duration-200 ${
            isCollapsed ? 'h-2 opacity-0' : 'pt-4 pb-1 opacity-100'
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[var(--crm-muted)]">
            Operations
          </span>
        </div>

        {/* Menu */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-1">
          <Menu
            mode="inline"
            className="crm-menu"
            items={items}
            selectedKeys={selectedKeys}
            inlineCollapsed={isCollapsed}
            onClick={onMenuClick}
          />
        </div>

        {/* Sidebar Footer / Expand-Collapse Control */}
        <div className="p-3 border-t border-[var(--crm-border-subtle)] shrink-0">
          {isCollapsed ? (
            <Tooltip title="Expand sidebar" placement="right">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand sidebar"
                className="w-full h-10 rounded-xl grid place-items-center text-[var(--crm-muted)] hover:text-primary-600 dark:hover:text-primary-400 hover:bg-[var(--crm-surface-elevated)] transition-all duration-200 cursor-pointer border border-transparent hover:border-[var(--crm-border)] bg-transparent"
              >
                <PanelLeftOpen size={18} />
              </button>
            </Tooltip>
          ) : (
            <div className="rounded-xl border border-[var(--crm-border)] bg-[var(--crm-surface-elevated)]/65 px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate text-[var(--crm-ink)]">
                  {user?.name || 'Staff member'}
                </div>
                <div className="text-[11px] text-[var(--crm-muted)] flex items-center gap-1.5 mt-0.5">
                  <span className="crm-live-dot" />
                  <span>Active session</span>
                </div>
              </div>
              {!isDrawer && (
                <Tooltip title="Collapse sidebar" placement="top">
                  <button
                    type="button"
                    onClick={() => setCollapsed(true)}
                    aria-label="Collapse sidebar"
                    className="w-7 h-7 rounded-lg grid place-items-center text-[var(--crm-muted)] hover:text-[var(--crm-ink)] hover:bg-[var(--crm-surface)] transition-colors cursor-pointer border-0 bg-transparent shrink-0"
                  >
                    <PanelLeftClose size={15} />
                  </button>
                </Tooltip>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <Layout className="crm-shell min-h-screen">
      {isDesktop ? (
        <Sider
          theme={mode}
          width={256}
          collapsedWidth={76}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          trigger={null}
          className="crm-sider no-print"
          style={{ position: 'sticky', top: 0, height: '100vh' }}
        >
          {renderSidebarBody(false)}
        </Sider>
      ) : (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          size={272}
          className="crm-drawer"
          styles={{ body: { padding: 0 } }}
          title={null}
          closable={false}
        >
          {renderSidebarBody(true)}
        </Drawer>
      )}

      <Layout className="bg-[var(--crm-bg)]!">
        <Header
          className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--crm-border)] backdrop-blur-md transition-colors duration-200"
          style={{ paddingInline: 20, height: 64, background: 'var(--crm-header-bg)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {!isDesktop && (
              <Button
                type="text"
                icon={<MenuIcon size={20} />}
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="hover:bg-[var(--crm-surface-elevated)]!"
              />
            )}
            <div className="flex items-center gap-2 min-w-0">
              {!isDesktop && (
                <span className="font-display font-semibold text-lg truncate text-[var(--crm-ink)]">
                  {brand.name}
                </span>
              )}
              {activeItem && (
                <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-[var(--crm-muted)]">
                  {!isDesktop && <span className="opacity-40">/</span>}
                  <span className="uppercase tracking-[0.16em] text-[10px] font-semibold text-primary-600 dark:text-primary-400">
                    {brand.name}
                  </span>
                  <span className="opacity-40">·</span>
                  <span className="text-[var(--crm-ink)] font-medium">{activeItem.label}</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Tooltip title={mode === 'light' ? 'Switch to obsidian mode' : 'Switch to ivory mode'}>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                className="w-9 h-9 rounded-full border border-[var(--crm-border)] bg-[var(--crm-surface)] text-[var(--crm-muted)] hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-400/50 grid place-items-center transition-all duration-200 cursor-pointer"
              >
                <span className="transition-transform duration-300 hover:rotate-12 inline-flex">
                  {mode === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                </span>
              </button>
            </Tooltip>

            <Dropdown menu={{ items: userMenu }} trigger={['click']} placement="bottomRight">
              <button
                type="button"
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-[var(--crm-border)] bg-[var(--crm-surface)] hover:border-primary-400/50 transition-all duration-200 cursor-pointer shadow-2xs"
              >
                <Avatar
                  size={30}
                  className="bg-primary-500! font-semibold! text-xs! ring-2 ring-primary-200 dark:ring-primary-800"
                >
                  {initials}
                </Avatar>
                <span className="hidden md:inline text-sm font-medium max-w-36 truncate text-[var(--crm-ink)]">
                  {user?.name}
                </span>
                <ChevronDown size={14} className="text-[var(--crm-muted)] hidden md:inline" />
              </button>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-4 sm:p-6 lg:p-8">
          <div key={pathname} className="crm-page-enter max-w-7xl mx-auto">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
