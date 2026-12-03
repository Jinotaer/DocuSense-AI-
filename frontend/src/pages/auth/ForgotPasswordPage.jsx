import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  User,
} from 'lucide-react'
import { authApi } from '@/api/authApi'
import { AuthShell } from '@/layouts/AuthShell'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/auth/TurnstileWidget'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedMsg, setSubmittedMsg] = useState('')
  const [error, setError] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!identifier.trim()) {
      setError('Please enter your username or email address.')
      return
    }
    if (isTurnstileConfigured && !turnstileToken) {
      setError('Please complete the Cloudflare Turnstile verification first.')
      return
    }

    setSubmitting(true)
    try {
      const res = await authApi.forgotPassword(identifier.trim(), turnstileToken)
      setSubmittedMsg(res.message)
    } catch (err) {
      if (err.status) {
        setError(err.message)
        setTurnstileToken('')
        setTurnstileReset((k) => k + 1)
      } else {
        setSubmittedMsg(
          'Your password reset request has been queued. Contact the LYDO Officer to receive your 15-minute 6-digit reset code.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Forgot Password"
      subtitle="Request a 15-minute reset code from the LYDO Officer"
      footerNote="One-time hashed reset codes expire automatically after 15 minutes."
    >
      {submittedMsg ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Reset request queued</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {submittedMsg}
            </p>
          </div>
          <div className="space-y-2 pt-1">
            <Link
              to={`/reset-password?username=${encodeURIComponent(identifier.trim())}`}
              className="block"
            >
              <Button size="rect" className="h-11 w-full">
                <span>Enter 6-digit reset code</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login" className="block">
              <Button variant="outline" size="rect" className="h-10 w-full">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Sign in</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username or office email"
              className="h-11 pl-10"
              required
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <TurnstileWidget
            action="forgot-password"
            resetKey={turnstileReset}
            onVerify={(token) => {
              setTurnstileToken(token)
              if (token) setError('')
            }}
          />

          <Button
            type="submit"
            size="rect"
            className="h-11 w-full font-semibold"
            disabled={submitting}
          >
            <KeyRound className="h-4 w-4" />
            <span>{submitting ? 'Submitting...' : 'Request reset code'}</span>
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
            <Link
              to="/login"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign in</span>
            </Link>
            <Link
              to="/reset-password"
              className="font-semibold text-foreground hover:text-primary hover:underline underline-offset-2"
            >
              Have a code?
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
