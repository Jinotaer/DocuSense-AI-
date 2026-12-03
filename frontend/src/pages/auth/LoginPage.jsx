import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Lock,
  User,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { ROLE_META } from '@/constants/roles'
import { AuthShell } from '@/layouts/AuthShell'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/auth/TurnstileWidget'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export function LoginPage() {
  const { login } = useAuth()
  const { users } = useAppData()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginFeedback, setLoginFeedback] = useState(null)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoginFeedback(null)
    if (isTurnstileConfigured && !turnstileToken) {
      setLoginFeedback({
        ok: false,
        status: 'Turnstile',
        message: 'Please complete the Cloudflare Turnstile verification first.',
      })
      return
    }
    const result = login(null, username, users)
    if (!result.ok) {
      setLoginFeedback(result)
      setTurnstileToken('')
      setTurnstileReset((k) => k + 1)
      return
    }
    const targetRoute = ROLE_META[result.user.role]?.defaultRoute || '/dashboard'
    navigate(targetRoute)
  }

  return (
    <AuthShell
      title="DocuSense AI Portal"
      subtitle="Sign in to classify, verify, and route documents"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username / Email input with icon */}
        <div className="relative">
          <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setLoginFeedback(null)
            }}
            placeholder="Username or office email"
            className="h-11 pl-10"
            autoComplete="username"
            required
          />
        </div>

        {/* Forgot? link right-aligned above password */}
        <div className="space-y-1.5">
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="h-11 pr-10 pl-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {loginFeedback && (
          <div
            className={cn(
              'flex items-start gap-2 rounded-xl border p-3 text-xs',
              loginFeedback.status === 'Pending Approval'
                ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
            )}
          >
            {loginFeedback.status === 'Pending Approval' ? (
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{loginFeedback.message}</span>
          </div>
        )}

        <TurnstileWidget
          action="login"
          resetKey={turnstileReset}
          onVerify={(token) => {
            setTurnstileToken(token)
            if (token && loginFeedback?.status === 'Turnstile') {
              setLoginFeedback(null)
            }
          }}
        />

        <Button type="submit" size="rect" className="h-11 w-full font-semibold">
          <span>Sign in</span>
          <ArrowRight className="h-4 w-4" />
        </Button>

        <p className="pt-1 text-center text-xs text-muted-foreground">
          New SK Chairperson?{' '}
          <Link
            to="/register"
            className="font-semibold text-foreground transition-colors hover:text-primary hover:underline underline-offset-2"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
