import { Alert, Button, Form } from 'antd'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import InputContainer from '@digigold/web-common/shared-components/InputContainer.tsx'
import { useAuth } from '../../providers/authContext.ts'
import { useTheme } from '../../providers/themeContext.ts'
import { useLoginMutation } from '../../store/api/authApi.ts'
import { errorMessage } from '@digigold/web-common/utils/errors.ts'

interface LoginForm {
  email: string
  password: string
}

export default function LoginPage() {
  const [login, { isLoading }] = useLoginMutation()
  const { signIn } = useAuth()
  const { brand } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const onFinish = async (values: LoginForm) => {
    setError(null)
    try {
      const result = await login(values).unwrap()
      if (result.status === 'password_change_required') {
        // Signed in with a temporary password: a permanent one is set before anything else.
        navigate('/first-login', {
          replace: true,
          state: { token: result.password_change_token, email: values.email, from },
        })
        return
      }
      signIn(result)
      navigate(from, { replace: true })
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <>
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-primary-600 dark:text-primary-400 mb-1.5">
          <LockKeyhole size={12} />
          <span>Authorized Staff</span>
        </div>
        <h2 className="font-display text-3xl font-semibold mt-0 mb-1 text-[var(--crm-ink)]">
          Welcome back
        </h2>
        <p className="text-sm text-[var(--crm-muted)] m-0">
          Sign in to access {brand.name} operations.
        </p>
      </div>

      {error && <Alert type="error" title={error} showIcon className="mb-4" />}

      <Form<LoginForm> layout="vertical" onFinish={onFinish} requiredMark={false}>
        <InputContainer
          type="email"
          name="email"
          label="Work email"
          required
          autoFocus
          autoComplete="username"
          placeholder="staff@jeweller.com"
        />
        <InputContainer
          type="password"
          name="password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
        />
        <Button
          type="primary"
          htmlType="submit"
          block
          loading={isLoading}
          size="large"
          className="mt-2 h-11! font-semibold!"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <span>Sign in to portal</span>
            <ArrowRight size={16} />
          </span>
        </Button>
      </Form>

      <div className="crm-gold-divider my-5" />

      <div className="text-center text-sm">
        <Link
          to="/forgot-password"
          className="text-[var(--crm-muted)] hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
        >
          Forgot your password?
        </Link>
      </div>
    </>
  )
}
