import { Alert, Button, Form } from 'antd'
import { ArrowLeft, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import InputContainer from '@digigold/web-common/shared-components/InputContainer.tsx'
import { useForgotPasswordMutation } from '../../store/api/authApi.ts'
import { errorMessage } from '@digigold/web-common/utils/errors.ts'

export default function ForgotPasswordPage() {
  const [forgot, { isLoading }] = useForgotPasswordMutation()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onFinish = async (values: { email: string }) => {
    setError(null)
    try {
      await forgot(values).unwrap()
      setSentTo(values.email)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  if (sentTo) {
    return (
      <div className="text-center py-2">
        <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 grid place-items-center mx-auto mb-4 border border-primary-200/70 dark:border-primary-700/40">
          <Mail size={22} />
        </div>
        <h2 className="font-display text-3xl font-semibold mt-0 mb-2 text-[var(--crm-ink)]">
          Check your email
        </h2>
        <p className="text-sm text-[var(--crm-muted)] leading-relaxed mb-6">
          If <span className="font-medium text-[var(--crm-ink)]">{sentTo}</span> has an account, a
          reset link is on its way. The link works once and expires soon.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400"
        >
          <ArrowLeft size={15} />
          <span>Back to sign in</span>
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-primary-600 dark:text-primary-400 mb-1.5">
          <Mail size={12} />
          <span>Account Recovery</span>
        </div>
        <h2 className="font-display text-3xl font-semibold mt-0 mb-1 text-[var(--crm-ink)]">
          Reset your password
        </h2>
        <p className="text-sm text-[var(--crm-muted)] m-0">
          Enter your work email and we will send you a reset link.
        </p>
      </div>
      {error && <Alert type="error" title={error} showIcon className="mb-4" />}
      <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
        <InputContainer type="email" name="email" label="Work email" required autoFocus />
        <Button type="primary" htmlType="submit" block loading={isLoading} size="large" className="h-11! font-semibold!">
          Send reset link
        </Button>
      </Form>
      <div className="crm-gold-divider my-5" />
      <div className="text-center text-sm">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-[var(--crm-muted)] hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to sign in</span>
        </Link>
      </div>
    </>
  )
}
