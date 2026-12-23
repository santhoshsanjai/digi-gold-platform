import { Alert, Button, Skeleton } from 'antd'
import { Printer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@digigold/web-common/components/PageHeader.tsx'
import { BrandMark } from '../components/common/BrandMark.tsx'
import { Card } from '@digigold/web-common/components/ui/Card.tsx'
import { useRedemptionSlipQuery } from '../store/api/goldApi.ts'
import { errorMessage } from '@digigold/web-common/utils/errors.ts'
import { formatDateTime, formatGrams, formatInr, formatPct } from '@digigold/web-common/utils/format.ts'

/** A printable slip the customer takes to the counter; the jeweller bills from it. */
export default function RedemptionSlipPage() {
  const { redemptionId = '' } = useParams()
  const { data, isLoading, error } = useRedemptionSlipQuery(redemptionId)

  if (error) return <Alert type="error" showIcon title={errorMessage(error)} />
  if (isLoading || !data) return <Skeleton active />
  const r = data.redemption

  const rows: [string, string][] = [
    ['Slip number', r.slip_number],
    ['Date', formatDateTime(r.created_at)],
    ['Customer', `${data.customer_name || '—'} (${data.customer_phone})`],
    ['Gold redeemed', `${formatGrams(r.grams)} of ${r.purity}`],
    ['Lots closed', String(r.lots_count)],
    ['Customer paid in', formatInr(r.amount_paid_inr)],
    ['Making-charge discount', formatPct(r.making_charge_discount_pct)],
    ['Store', data.store_name || '—'],
    ['Redeemed by', data.staff_name || '—'],
  ]

  return (
    <>
      <div className="no-print">
        <PageHeader
          title={`Slip ${r.slip_number}`}
          description={<Link to="/redemptions">← All redemptions</Link>}
          actions={
            <Button type="primary" icon={<Printer size={16} />} onClick={() => window.print()}>
              Print
            </Button>
          }
        />
      </div>
      <Card className="relative overflow-hidden max-w-xl mx-auto print:shadow-none print:border-0 crm-stagger">
        <div
          aria-hidden
          className="no-print absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, var(--brand-primary) 50%, transparent 100%)',
          }}
        />
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-[var(--crm-border)]">
          <div className="flex items-center gap-3">
            <BrandMark size={42} />
            <div>
              <div className="font-display font-semibold text-xl leading-tight text-[var(--crm-ink)]">
                {data.jeweller_name}
              </div>
              <div className="text-xs text-[var(--crm-muted)]">Gold savings redemption slip</div>
            </div>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border border-[var(--crm-border)] bg-[var(--crm-surface-elevated)] text-[var(--crm-ink)] tabular-nums">
            {r.slip_number}
          </span>
        </div>
        <table className="w-full text-sm border-collapse tabular-nums">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-[var(--crm-border-subtle)] last:border-0">
                <td className="py-2.5 pr-4 text-[var(--crm-muted)] w-1/2">{k}</td>
                <td className="py-2.5 font-medium text-right text-[var(--crm-ink)]">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="grid grid-cols-2 gap-8 mt-12 text-xs text-[var(--crm-muted)] text-center">
          <div className="border-t border-[var(--crm-border)] pt-2">Customer signature</div>
          <div className="border-t border-[var(--crm-border)] pt-2">Staff signature</div>
        </div>
      </Card>
    </>
  )
}
