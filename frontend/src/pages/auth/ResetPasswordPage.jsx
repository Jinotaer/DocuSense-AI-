import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Hash,
  KeyRound,
  Lock,
  User,
} from 'lucide-react'
import { authApi } from '@/api/authApi'
import { AuthShell } from '@/layouts/AuthShell'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/auth/TurnstileWidget'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    username: searchParams.get('username') || '',
    code: searchParams.get('code') || '',
    newPassword: '',
    confirmPassword: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username.trim() || !form.code.trim()) {
      setError('Username and 6-digit reset code are required.')
      return
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters.')
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (isTurnstileConfigured && !turnstileToken) {
      setError('Please complete the Cloudflare Turnstile verification first.')
      return
    }

    setSubmitting(true)
    try {
      await authApi.resetPassword({
        username: form.username.trim(),
        code: form.code.trim(),
        newPassword: form.newPassword,
        turnstileToken,
      })
      setDone(true)
    } catch (err) {
      if (err.status) {
        setError(err.message)
        setTurnstileToken('')
        setTurnstileReset((k) => k + 1)
      } else {
        setError(
          'Could not reach the Flask server. Ensure backend/app.py is running on port 5000.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Reset Password"
      subtitle="Enter your 6-digit LYDO reset code and choose a new password"
      footerNote="Reset codes are single-use and expire after 15 minutes."
    >
      {done ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Password updated</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              You can now sign in using your new password.
            </p>
          </div>
          <Link to="/login" className="block">
            <Button size="rect" className="h-11 w-full">
              Continue to Sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Username"
                className="pl-10"
                required
              />
            </div>
            <div className="relative">
              <Hash className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="6-digit code"
                maxLength={6}
                className="pl-10 font-mono tracking-widest"
                required
              />
            </div>
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              placeholder="New password (min. 6 characters)"
              className="h-11 pl-10"
              required
            />
          </div>

          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Confirm new password"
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
            action="reset-password"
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
            <span>{submitting ? 'Resetting...' : 'Reset password'}</span>
          </Button>

          <p className="pt-1 text-center text-xs text-muted-foreground">
            <Link
              to="/login"
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign in</span>
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}
