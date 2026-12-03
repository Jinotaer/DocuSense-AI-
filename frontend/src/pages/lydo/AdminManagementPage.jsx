import { useState } from 'react'
import { Building2, Plus, Shield, Users } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { StatCard } from '@/components/common/StatCard'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export function AdminManagementPage() {
  const { users, offices, addUser, toggleUserStatus, addOffice, updateOfficeName } =
    useAppData()

  const [tab, setTab] = useState('users')
  const [userModalOpen, setUserModalOpen] = useState(false)
  const [officeModalOpen, setOfficeModalOpen] = useState(false)
  const [editingOffice, setEditingOffice] = useState(null)

  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    role: 'SK Chairperson',
    office: 'Barangay Dalacutan',
  })

  const [newOffice, setNewOffice] = useState({ name: '', description: '' })

  const activeUsers = users.filter((u) => u.status === 'Active').length

  const handleAddUser = (e) => {
    e.preventDefault()
    if (!newUser.name.trim() || !newUser.username.trim()) return
    addUser(newUser)
    setNewUser({
      name: '',
      username: '',
      role: 'SK Chairperson',
      office: 'Barangay Dalacutan',
    })
    setUserModalOpen(false)
  }

  const handleSaveOffice = (e) => {
    e.preventDefault()
    if (!newOffice.name.trim()) return
    if (editingOffice) {
      updateOfficeName(editingOffice.id, newOffice.name.trim())
    } else {
      addOffice({
        name: newOffice.name.trim(),
        description: newOffice.description.trim() || 'LGU Receiving Office',
      })
    }
    setNewOffice({ name: '', description: '' })
    setEditingOffice(null)
    setOfficeModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administration"
        description="Manage role-based staff accounts and confirmed LGU receiving offices."
        actions={
          tab === 'users' ? (
            <Button onClick={() => setUserModalOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Add user</span>
            </Button>
          ) : (
            <Button
              onClick={() => {
                setEditingOffice(null)
                setNewOffice({ name: '', description: '' })
                setOfficeModalOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Add office</span>
            </Button>
          )
        }
      />

      {/* Tab Switcher */}
      <div className="inline-flex rounded-full border border-border bg-card p-1">
        {[
          { key: 'users', label: 'Users' },
          { key: 'offices', label: 'Receiving Offices' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              'rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer',
              tab === t.key
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="User accounts"
          tag="RBAC"
          value={String(users.length).padStart(2, '0')}
          trend={`${activeUsers} active · ${users.length - activeUsers} inactive`}
          trendTone="positive"
          metaItems={[{ icon: Users, label: 'Managed by LYDO' }]}
        />
        <StatCard
          title="System roles"
          tag="Fixed"
          value="03"
          trend="LYDO · SK · Planning"
          trendTone="neutral"
          metaItems={[{ icon: Shield, label: 'Role-based access' }]}
        />
        <StatCard
          title="Receiving offices"
          tag="Routing"
          value={String(offices.length).padStart(2, '0')}
          trend="Shared routing directory"
          trendTone="positive"
          metaItems={[{ icon: Building2, label: 'Parallel routing ready' }]}
        />
      </div>

      {tab === 'users' ? (
        <Card>
          <CardHeader>
            <CardTitle>User accounts</CardTitle>
            <CardDescription>
              Deactivating an account preserves all historical actions in the audit ledger
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Office / Barangay</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {u.username}
                    </TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {u.office}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.status === 'Active' ? 'success' : 'danger'}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {u.username === 'lydo' ? (
                        <span className="text-xs text-muted-foreground">Current admin</span>
                      ) : (
                        <Button
                          size="sm"
                          variant={u.status === 'Active' ? 'outline' : 'secondary'}
                          onClick={() => toggleUserStatus(u.id)}
                        >
                          {u.status === 'Active' ? 'Disable' : 'Enable'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Receiving offices directory</CardTitle>
            <CardDescription>
              Confirmed LGU offices available in single and parallel document routing
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Office name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offices.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {o.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingOffice(o)
                          setNewOffice({ name: o.name, description: o.description })
                          setOfficeModalOpen(true)
                        }}
                      >
                        Rename
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Permissions Summary — accurately reflects SK-only youth encoding */}
      <Card>
        <CardHeader>
          <CardTitle>Permissions at a glance</CardTitle>
          <CardDescription>Enforced by Role-Based Access Control (RBAC)</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {[
            {
              role: 'LYDO Officer',
              text: 'Verifies AI predictions, routes documents, monitors audit ledger, manages users & offices, and views municipal youth statistics (read-only registry).',
            },
            {
              role: 'SK Chairperson',
              text: 'Uploads SK council plans & youth org documents, tracks submission status, and exclusively encodes/edits youth data for their barangay.',
            },
            {
              role: 'LGU Planning Office',
              text: 'Receives verified routed plans, acknowledges receipt, and views aggregated youth statistics for local development planning.',
            },
          ].map((item) => (
            <div key={item.role} className="rounded-xl bg-secondary/55 p-4">
              <p className="text-sm font-semibold text-foreground">{item.role}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title="Add staff account"
        description="Create a new role-based account for DocuSense AI."
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-user-name">Full name</Label>
            <Input
              id="new-user-name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="e.g., SK Chairperson · Dalacutan"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-user-username">Username</Label>
            <Input
              id="new-user-username"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              placeholder="e.g., sk.dalacutan"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-user-role">Role</Label>
              <Select
                id="new-user-role"
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value="LYDO Officer">LYDO Officer</option>
                <option value="SK Chairperson">SK Chairperson</option>
                <option value="LGU Planning Office">LGU Planning Office</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-user-office">Office / Barangay</Label>
              <Input
                id="new-user-office"
                value={newUser.office}
                onChange={(e) => setNewUser({ ...newUser, office: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setUserModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create account</Button>
          </div>
        </form>
      </Dialog>

      {/* Add / Rename Office Dialog */}
      <Dialog
        open={officeModalOpen}
        onClose={() => setOfficeModalOpen(false)}
        title={editingOffice ? 'Rename receiving office' : 'Add receiving office'}
        description="Updates the office directory used during document routing."
      >
        <form onSubmit={handleSaveOffice} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="office-name">Office name</Label>
            <Input
              id="office-name"
              value={newOffice.name}
              onChange={(e) => setNewOffice({ ...newOffice, name: e.target.value })}
              placeholder="e.g., Municipal Engineering Office"
              required
            />
          </div>
          {!editingOffice && (
            <div className="space-y-1.5">
              <Label htmlFor="office-desc">Description</Label>
              <Input
                id="office-desc"
                value={newOffice.description}
                onChange={(e) =>
                  setNewOffice({ ...newOffice, description: e.target.value })
                }
                placeholder="Role in document review"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOfficeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingOffice ? 'Save name' : 'Add office'}</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
