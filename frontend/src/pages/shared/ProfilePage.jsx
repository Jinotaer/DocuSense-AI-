import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  KeyRound,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { ROLE_META } from '@/constants/roles'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { updateUser } = useAppData()
  const roleInfo = ROLE_META[user?.role]

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    contactNumber: user?.contactNumber || '0900 000 0100',
  })
  const [profileSaved, setProfileSaved] = useState(false)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' })

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!profileForm.name.trim()) return

    const updates = {
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      contactNumber: profileForm.contactNumber.trim(),
    }
    updateProfile(updates)
    if (user?.id) {
      updateUser(user.id, updates)
    }
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 3000)
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    setPasswordMsg({ type: '', text: '' })

    if (!passwordForm.currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Please enter your current password.' })
      return
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      })
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' })
      return
    }

    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordMsg({
      type: 'success',
      text: 'Password updated successfully.',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account information, contact details, and password."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Identity & Role Summary Card */}
        <Card className="h-fit lg:col-span-4">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-2xl font-bold text-primary">
                {user?.initials || 'DS'}
              </div>
              <h2 className="mt-4 text-lg font-bold text-foreground">{user?.name}</h2>
              <p className="font-mono text-xs text-muted-foreground">@{user?.username}</p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <Badge variant="default">{roleInfo?.label}</Badge>
                <Badge variant="success">Active</Badge>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-5 text-xs">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{user?.email || '—'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                {user?.barangay ? (
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                ) : (
                  <Building2 className="h-4 w-4 shrink-0 text-primary" />
                )}
                <span className="truncate">
                  {user?.barangay ? `Barangay ${user.barangay}` : user?.office || 'LGU Cabanglasan'}
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="leading-relaxed">{roleInfo?.description}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Forms */}
        <div className="space-y-6 lg:col-span-8">
          {/* Account Details Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4.5 w-4.5 text-primary" />
                <span>Account details</span>
              </CardTitle>
              <CardDescription>
                Role, username, and office/barangay assignment are managed by the System Admin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-name">Full name</Label>
                    <Input
                      id="prof-name"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-username">Username</Label>
                    <Input id="prof-username" value={user?.username || ''} disabled />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-email">Email address</Label>
                    <Input
                      id="prof-email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-contact">Contact number</Label>
                    <Input
                      id="prof-contact"
                      value={profileForm.contactNumber}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, contactNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Assigned role</Label>
                    <Input value={roleInfo?.label || ''} disabled />
                  </div>
                  <div className="space-y-1.5">
                    <Label>{user?.barangay ? 'Assigned barangay' : 'Assigned office'}</Label>
                    <Input
                      value={
                        user?.barangay
                          ? `Barangay ${user.barangay}`
                          : user?.office || 'LGU Cabanglasan'
                      }
                      disabled
                    />
                  </div>
                </div>

                {profileSaved && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Profile details updated.</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button type="submit">
                    <Save className="h-4 w-4" />
                    <span>Save changes</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Change Password Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4.5 w-4.5 text-primary" />
                <span>Change password</span>
              </CardTitle>
              <CardDescription>
                Use a strong password of at least 6 characters to protect your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cur-pass">Current password</Label>
                  <Input
                    id="cur-pass"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                    }
                    placeholder="Enter current password"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="new-pass">New password</Label>
                    <Input
                      id="new-pass"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      placeholder="Min. 6 characters"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="conf-pass">Confirm new password</Label>
                    <Input
                      id="conf-pass"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      placeholder="Re-enter new password"
                    />
                  </div>
                </div>

                {passwordMsg.text && (
                  <p
                    className={`text-xs font-medium ${
                      passwordMsg.type === 'success'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {passwordMsg.text}
                  </p>
                )}

                <div className="flex justify-end">
                  <Button type="submit" variant="secondary">
                    Update password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
