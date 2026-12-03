import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { AuthShell } from '@/layouts/AuthShell'
import { TurnstileWidget, isTurnstileConfigured } from '@/components/auth/TurnstileWidget'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'

export function RegisterSkPage() {
  const { barangays, users, registerSkAccount } = useAppData()

  const activeBarangays = useMemo(
    () => barangays.filter((b) => b.status === 'Active'),
    [barangays]
  )

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    contactNumber: '',
    barangay: activeBarangays[0]?.name || '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [submittedUser, setSubmittedUser] = useState(null)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)

  const existingActiveSk = useMemo(
    () =>
      users.find(
        (u) =>
          u.role === 'SK Chairperson' &&
          u.barangay === form.barangay &&
          u.status === 'Active'
      ),
    [users, form.barangay]
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim() || !form.username.trim()) {
      setError('Full name and username are required.')
      return
    }
    if (!form.barangay) {
      setError('Please select a barangay.')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (isTurnstileConfigured && !turnstileToken) {
      setError('Please complete the Cloudflare Turnstile verification first.')
      return
    }

    const res = registerSkAccount({
      fullName: form.fullName,
      username: form.username,
      email: form.email || `${form.username.trim()}@cabanglasan.gov.ph`,
      contactNumber: form.contactNumber || '0900 000 0000',
      barangay: form.barangay,
    })

    if (!res.ok) {
      setError(res.error)
      setTurnstileToken('')
      setTurnstileReset((k) => k + 1)
      return
    }

    setSubmittedUser(res.user)
  }

  return (
    <AuthShell
      title="SK Account Registration"
      subtitle="Register and select your barangay for LYDO Officer approval"
      footerNote="All SK accounts require LYDO Officer verification before sign-in."
    >
      {submittedUser ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Registration submitted</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your SK account for{' '}
              <strong className="text-foreground">Barangay {submittedUser.barangay}</strong>{' '}
              is <strong className="text-amber-600 dark:text-amber-400">Pending Approval</strong>.
            </p>
          </div>

          <div className="rounded-xl bg-secondary/60 p-3.5 text-left text-xs space-y-1">
            <p className="text-muted-foreground">
              Name: <strong className="text-foreground">{submittedUser.name}</strong>
            </p>
            <p className="text-muted-foreground">
              Username:{' '}
              <strong className="font-mono text-foreground">{submittedUser.username}</strong>
            </p>
            <p className="text-muted-foreground">
              Barangay:{' '}
              <strong className="text-foreground">Barangay {submittedUser.barangay}</strong>
            </p>
          </div>

          <Link to="/login" className="block">
            <Button size="rect" className="h-11 w-full">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Sign in</span>
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Full name"
              className="pl-10"
              required
            />
          </div>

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
              <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                placeholder="Contact number"
                className="pl-10"
              />
            </div>
          </div>

          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email address"
              className="pl-10"
              required
            />
          </div>

          <div className="space-y-1">
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Select
                value={form.barangay}
                onChange={(e) => setForm({ ...form, barangay: e.target.value })}
                className="pl-10"
              >
                {activeBarangays.length === 0 ? (
                  <option value="">No active barangays available</option>
                ) : (
                  activeBarangays.map((b) => (
                    <option key={b.id} value={b.name}>
                      Barangay {b.name}
                    </option>
                  ))
                )}
              </Select>
            </div>
            {existingActiveSk && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Barangay {form.barangay} already has an active SK Chairperson (
                {existingActiveSk.name}); LYDO will review your request.
              </p>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Password"
                className="pl-10"
                required
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Confirm"
                className="pl-10"
                required
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <TurnstileWidget
            action="register"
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
            disabled={activeBarangays.length === 0}
          >
            <UserPlus className="h-4 w-4" />
            <span>Submit registration</span>
          </Button>

          <p className="pt-1 text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-foreground transition-colors hover:text-primary hover:underline underline-offset-2"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}
