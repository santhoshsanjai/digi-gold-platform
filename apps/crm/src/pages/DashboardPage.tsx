import { Alert, Skeleton } from 'antd'
import { AlarmClock, ArrowUpRight, Coins, IndianRupee, Sparkles, Store, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@digigold/web-common/components/PageHeader.tsx'
import { StatCard } from '@digigold/web-common/components/ui/StatCard.tsx'
import { Card } from '@digigold/web-common/components/ui/Card.tsx'
import { Badge } from '@digigold/web-common/components/ui/Badge.tsx'
import { useAuth } from '../providers/authContext.ts'
import { useTheme } from '../providers/themeContext.ts'
import { useDashboardQuery } from '../store/api/goldApi.ts'
import { errorMessage } from '@digigold/web-common/utils/errors.ts'
import { formatGrams, formatInr } from '@digigold/web-common/utils/format.ts'

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboardQuery(undefined, { pollingInterval: 60_000 })
  const { can } = useAuth()
  const { brand } = useTheme()

  if (error) return <Alert type="error" showIcon title={errorMessage(error)} />
  if (isLoading || !data) return <Skeleton active paragraph={{ rows: 8 }} />

  return (
    <>
      <PageHeader title="Dashboard" description="Today's bullion desk and customer holdings at a glance." />

      {!data.buying_open && (
        <Alert
          className="mb-6 crm-stagger"
          type="warning"
          showIcon
          title="Customers cannot buy gold right now"
          description={data.buying_reason}
          action={can('rates:create') ? <Link to="/rates">Go to gold rate</Link> : undefined}
        />
      )}

      {/* Classic Bullion Desk Hero Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[var(--crm-border)] bg-[var(--crm-surface)] p-6 mb-6 crm-stagger"
        style={{ boxShadow: 'var(--crm-shadow-card)' }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full opacity-15 blur-2xl"
          style={{ background: 'radial-gradient(circle, var(--brand-primary) 0%, transparent 70%)' }}
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-primary-600 dark:text-primary-400">
              <Sparkles size={13} />
              <span>{brand.name} · Bullion Desk</span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-[var(--crm-ink)]">
                {data.rate_per_gram ? `${formatInr(data.rate_per_gram)}/g` : 'Rate not set'}
              </span>
              <span className="text-sm font-medium text-[var(--crm-muted)]">
                {data.purity} live scheme rate
              </span>
              <Badge variant={data.buying_open ? 'success' : 'warning'}>
                {data.buying_open && <span className="crm-live-dot" />}
                <span>{data.buying_open ? 'Buying open' : 'Buying closed'}</span>
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {can('rates:view') && (
              <Link
                to="/rates"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crm-border)] bg-[var(--crm-surface-elevated)]/70 px-3.5 py-2 text-xs font-semibold text-[var(--crm-ink)] hover:border-primary-400/60 hover:text-primary-600 dark:hover:text-primary-400 transition-all no-underline"
              >
                <Coins size={14} />
                <span>Manage rates</span>
                <ArrowUpRight size={13} />
              </Link>
            )}
            {can('customers:view') && (
              <Link
                to="/customers"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crm-border)] bg-[var(--crm-surface-elevated)]/70 px-3.5 py-2 text-xs font-semibold text-[var(--crm-ink)] hover:border-primary-400/60 hover:text-primary-600 dark:hover:text-primary-400 transition-all no-underline"
              >
                <Users size={14} />
                <span>Customers</span>
                <ArrowUpRight size={13} />
              </Link>
            )}
            {can('redemptions:view') && (
              <Link
                to="/redemptions"
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary-300/60 dark:border-primary-700/50 bg-primary-50/70 dark:bg-primary-900/25 px-3.5 py-2 text-xs font-semibold text-primary-700 dark:text-primary-300 hover:bg-primary-100/80 dark:hover:bg-primary-900/40 transition-all no-underline"
              >
                <Store size={14} />
                <span>Redemptions</span>
                <ArrowUpRight size={13} />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Key KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6 tabular-nums">
        <div className="crm-stagger crm-delay-1">
          <StatCard
            title={`Today's ${data.purity} rate`}
            value={data.rate_per_gram ? `${formatInr(data.rate_per_gram)}/g` : 'Not set'}
            change={
              <Badge variant={data.buying_open ? 'success' : 'warning'}>
                {data.buying_open ? 'Buying open' : 'Buying closed'}
              </Badge>
            }
            icon={<Coins size={22} />}
          />
        </div>
        <div className="crm-stagger crm-delay-2">
          <StatCard
            title="Collected today"
            value={formatInr(data.collections_today_inr)}
            change={`${data.payments_today} payment${data.payments_today === 1 ? '' : 's'}`}
            icon={<IndianRupee size={22} />}
          />
        </div>
        <div className="crm-stagger crm-delay-3">
          <StatCard
            title="Gold held for customers"
            value={formatGrams(data.outstanding_grams)}
            change={
              data.outstanding_value_inr ? `Worth ${formatInr(data.outstanding_value_inr)} today` : undefined
            }
            icon={<Coins size={22} />}
          />
        </div>
        <div className="crm-stagger crm-delay-4">
          <StatCard title="Customers" value={data.customers.toLocaleString('en-IN')} icon={<Users size={22} />} />
        </div>
      </div>

      {/* Validity & Expiry Watch */}
      <div className="crm-stagger crm-delay-5">
        <Card hoverable>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 grid place-items-center shrink-0">
              <AlarmClock size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="m-0 text-base font-semibold text-[var(--crm-ink)]">
                Lots past or near 365 days
              </h3>
              <p className="mt-1 mb-3 text-sm text-[var(--crm-muted)]">
                Customers must redeem within the validity period. Automated email reminders are sent
                before and after expiry.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={data.lots_expired ? 'danger' : 'neutral'}>
                  {data.lots_expired} expired
                </Badge>
                <Badge variant={data.lots_expiring_30_days ? 'warning' : 'neutral'}>
                  {data.lots_expiring_30_days} expiring in 30 days
                </Badge>
                {can('expiry:view') && (
                  <Link
                    to="/expiry"
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    <span>Review lots</span>
                    <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
