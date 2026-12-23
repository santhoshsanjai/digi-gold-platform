import { Alert, Button, Form } from 'antd'
import { KeyRound } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import InputContainer from '@digigold/web-common/shared-components/InputContainer.tsx'
import { useAuth } from '../../providers/authContext.ts'
import { useFirstLoginMutation } from '../../store/api/authApi.ts'
import { errorMessage } from '@digigold/web-common/utils/errors.ts'
import { confirmPasswordRules, passwordRules } from '@digigold/web-common/utils/validation.ts'

interface FirstLoginState {
  token?: string
  email?: string
  from?: string
}

/** After signing in with the emailed temporary password, the user sets their own. */
export default function FirstLoginPage() {
  const state = (useLocation().state ?? {}) as FirstLoginState
  const [firstLogin, { isLoading }] = useFirstLoginMutation()
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  if (!state.token) return <Navigate to="/login" replace />

  const onFinish = async (values: { new_password: string }) => {
    setError(null)
    try {
      const tokens = await firstLogin({
        password_change_token: state.token!,
        new_password: values.new_password,
      }).unwrap()
      signIn(tokens)
      navigate(state.from ?? '/', { replace: true })
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <>
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-primary-600 dark:text-primary-400 mb-1.5">
          <KeyRound size={12} />
          <span>First Sign-In</span>
        </div>
        <h2 className="font-display text-3xl font-semibold mt-0 mb-1 text-[var(--crm-ink)]">
          Set your password
        </h2>
        <p className="text-sm text-[var(--crm-muted)] m-0">
          You signed in with a temporary password{state.email ? ` for ${state.email}` : ''}. Choose
          a permanent one to continue.
        </p>
      </div>
      {error && <Alert type="error" title={error} showIcon className="mb-4" />}
      <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
        <InputContainer
          type="password"
          name="new_password"
          label="New password"
          required
          rules={passwordRules}
          autoFocus
          autoComplete="new-password"
          notes="At least 8 characters, with a letter and a number."
        />
        <InputContainer
          type="password"
          name="confirm"
          label="Confirm new password"
          dependencies={['new_password']}
          rules={confirmPasswordRules()}
          autoComplete="new-password"
        />
        <Button type="primary" htmlType="submit" block loading={isLoading} size="large" className="h-11! font-semibold!">
          Save and continue
        </Button>
      </Form>
    </>
  )
}
