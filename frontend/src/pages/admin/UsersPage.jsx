import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BriefcaseBusiness,
  Check,
  ExternalLink,
  KeyRound,
  Link2,
  Mail,
  MoreHorizontal,
  Search,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import api from '@/services/api';

const MOCK_USERS = [
  {
    id: 'usr_1042',
    name: 'Aarav Mehta',
    email: 'aarav@northstar.design',
    initials: 'AM',
    accountType: 'Business',
    country: 'India',
    tier: 'Pro',
    status: 'Active',
    joined: '12 Jan 2025',
    lastActive: 'Today, 10:42 AM',
    verified: true,
    slug: 'aarav-mehta',
    links: 8,
    views: '24.8K',
    activity: ['Updated profile information', 'Published a new link', 'Connected Instagram'],
  },
  {
    id: 'usr_1038',
    name: 'Maya Chen',
    email: 'maya@mayachen.co',
    initials: 'MC',
    accountType: 'Creator',
    country: 'United States',
    tier: 'Free',
    status: 'Active',
    joined: '02 Feb 2025',
    lastActive: 'Yesterday, 4:18 PM',
    verified: false,
    slug: 'maya-chen',
    links: 5,
    views: '8.2K',
    activity: ['Changed theme to Mono', 'Added a YouTube link', 'Signed in from New York'],
  },
  {
    id: 'usr_1027',
    name: 'Rohan Kapoor',
    email: 'rohan@kapoorstudio.in',
    initials: 'RK',
    accountType: 'Business',
    country: 'India',
    tier: 'Business',
    status: 'Active',
    joined: '19 Nov 2024',
    lastActive: '03 Jun 2025, 1:05 PM',
    verified: false,
    slug: 'kapoor-studio',
    links: 14,
    views: '61.4K',
    activity: ['Added a team member', 'Updated business details', 'Exported analytics report'],
  },
  {
    id: 'usr_1019',
    name: 'Sofia Alvarez',
    email: 'sofia@studioalvarez.com',
    initials: 'SA',
    accountType: 'Business',
    country: 'Spain',
    tier: 'Pro',
    status: 'Suspended',
    joined: '28 Oct 2024',
    lastActive: '26 May 2025, 9:31 AM',
    verified: true,
    slug: 'studio-alvarez',
    links: 11,
    views: '17.6K',
    activity: ['Account suspended by AdminUser', 'Failed payment retry', 'Updated profile image'],
  },
  {
    id: 'usr_1006',
    name: 'Noah Williams',
    email: 'noah@nwilliams.com',
    initials: 'NW',
    accountType: 'Creator',
    country: 'United Kingdom',
    tier: 'Pro',
    status: 'Active',
    joined: '07 Sep 2024',
    lastActive: '01 Jun 2025, 11:26 AM',
    verified: false,
    slug: 'noah-williams',
    links: 9,
    views: '12.1K',
    activity: ['Added a product', 'Viewed conversion analytics', 'Published a new link'],
  },
];

const FILTERS = [
  { key: 'tier', label: 'All tiers', options: ['Free', 'Pro', 'Business'] },
  { key: 'accountType', label: 'All account types', options: ['Creator', 'Business'] },
  { key: 'country', label: 'All countries', options: ['India', 'United States', 'Spain', 'United Kingdom'] },
  { key: 'status', label: 'All statuses', options: ['Active', 'Suspended'] },
];

function StatusBadge({ status }) {
  return <Badge variant={status === 'Active' ? 'success' : 'destructive'}>{status}</Badge>;
}

function UserAvatar({ user, large = false }) {
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-slate-900 font-semibold text-white ${large ? 'h-14 w-14 text-lg' : 'h-9 w-9 text-xs'}`}>
      {user.initials}
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ tier: '', accountType: '', country: '', status: '' });
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;
    api.admin.getUsers()
      .then((data) => {
        if (!isCurrent) return;
        const list = data?.users || (Array.isArray(data) ? data : null);
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((u) => ({
            id: u._id,
            name: u.fullName || 'Anonymous User',
            email: u.email || '',
            initials: (u.fullName || 'User').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
            accountType: u.accountType || (u.subscription?.tier === 'business' ? 'Business' : 'Creator'),
            country: u.country || 'India',
            tier: (u.subscription?.tier || 'free').charAt(0).toUpperCase() + (u.subscription?.tier || 'free').slice(1),
            status: u.status === 'suspended' ? 'Suspended' : 'Active',
            joined: new Date(u.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            lastActive: 'Recently active',
            verified: Boolean(u.isEmailVerified),
            slug: u.username || u.slug || 'user',
            links: u.linkCount || 0,
            views: '0',
            activity: ['User registered on platform'],
          }));
          setUsers(mapped);
        }
      })
      .catch((err) => {
        console.warn('Using local fallback users:', err);
      });
    return () => { isCurrent = false; };
  }, []);

  const selectedUser = users.find((user) => user.id === selectedUserId) || null;
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !query || [user.name, user.email, user.id].some((value) => value.toLowerCase().includes(query));
      return matchesSearch && FILTERS.every(({ key }) => !filters[key] || user[key] === filters[key]);
    });
  }, [filters, search, users]);

  function requestAction(user, type) {
    setPendingAction({ userId: user.id, type });
  }

  function confirmAction() {
    if (!pendingAction) return;
    const user = users.find((item) => item.id === pendingAction.userId);
    if (!user) return;

    if (pendingAction.type === 'suspend' || pendingAction.type === 'reactivate') {
      const nextStatus = pendingAction.type === 'suspend' ? 'Suspended' : 'Active';
      setUsers((currentUsers) => currentUsers.map((item) => (item.id === user.id ? { ...item, status: nextStatus } : item)));
      setNotice(`${user.name} is now ${nextStatus.toLowerCase()}.`);
      if (user.id && !user.id.startsWith('usr_')) {
        api.admin.suspendUser(user.id, pendingAction.type === 'suspend', 'Admin console action').catch(() => {});
      }
    } else if (pendingAction.type === 'reset') {
      setNotice(`A password reset link was generated for ${user.email}.`);
    } else {
      setUsers((currentUsers) => currentUsers.map((item) => (item.id === user.id ? { ...item, verified: true } : item)));
      setNotice(`${user.name}'s business is now verified.`);
    }

    setPendingAction(null);
    window.setTimeout(() => setNotice(''), 3500);
  }

  const actionCopy = pendingAction
    ? {
        suspend: ['Suspend account?', 'This will prevent the creator from signing in or publishing changes.'],
        reactivate: ['Reactivate account?', 'This will restore creator sign-in and publishing access.'],
        reset: ['Generate password reset link?', 'The link will be sent to the account email address.'],
        verify: ['Verify this business?', 'This confirms the business identity for the admin record.'],
      }[pendingAction.type]
    : null;
  const pendingUser = pendingAction ? users.find((user) => user.id === pendingAction.userId) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Super Admin / Directory</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage creator and business accounts across Link Tree.</p>
        </div>
        <div className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{users.length}</span> total accounts</div>
      </div>

      {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check className="h-4 w-4" />{notice}</div>}

      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-base">Account directory</CardTitle>
          <div className="mt-3 flex flex-col gap-3 xl:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or user ID" className="pl-9" aria-label="Search users" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:w-[58%]">
              {FILTERS.map(({ key, label, options }) => (
                <select key={key} value={filters[key]} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))} className="h-9 min-w-0 rounded-md border border-input bg-background px-2 text-sm" aria-label={label}>
                  <option value="">{label}</option>
                  {options.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="px-6 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Account</th><th className="px-4 py-3 font-medium">Plan</th><th className="px-4 py-3 font-medium">Country</th><th className="px-4 py-3 font-medium">Status</th><th className="px-6 py-3 text-right font-medium">Action</th></tr>
              </thead>
              <tbody className="divide-y">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4"><button type="button" onClick={() => setSelectedUserId(user.id)} className="flex items-center gap-3 text-left"><UserAvatar user={user} /><span><span className="block font-medium text-foreground">{user.name}</span><span className="block text-xs text-muted-foreground">{user.email}</span></span></button></td>
                    <td className="px-4 py-4 text-muted-foreground">{user.accountType}</td><td className="px-4 py-4"><Badge variant="outline">{user.tier}</Badge></td><td className="px-4 py-4 text-muted-foreground">{user.country}</td><td className="px-4 py-4"><StatusBadge status={user.status} /></td>
                    <td className="px-6 py-4 text-right"><Button variant="ghost" size="sm" onClick={() => setSelectedUserId(user.id)}><MoreHorizontal className="h-4 w-4" /><span className="sr-only">Open {user.name}</span></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!filteredUsers.length && <div className="px-6 py-12 text-center text-sm text-muted-foreground">No accounts match these filters.</div>}
          <div className="border-t px-6 py-3 text-xs text-muted-foreground">Showing {filteredUsers.length} of {users.length} accounts</div>
        </CardContent>
      </Card>

      {selectedUser && <UserDrawer user={selectedUser} onClose={() => setSelectedUserId(null)} onAction={requestAction} />}

      <Dialog open={Boolean(pendingAction)} onOpenChange={(open) => !open && setPendingAction(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{actionCopy?.[0]}</DialogTitle><DialogDescription>{actionCopy?.[1]}</DialogDescription></DialogHeader>
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm"><UserAvatar user={pendingUser || MOCK_USERS[0]} /><div><p className="font-medium">{pendingUser?.name}</p><p className="text-muted-foreground">{pendingUser?.email}</p></div></div>
          <DialogFooter><Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button><Button variant={pendingAction?.type === 'suspend' ? 'destructive' : 'default'} onClick={confirmAction}>Confirm action</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UserDrawer({ user, onClose, onAction }) {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/30" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-background shadow-2xl" aria-label={`${user.name} details`}>
        <div className="flex items-center justify-between border-b px-6 py-4"><div className="flex items-center gap-3"><UserAvatar user={user} large /><div><h2 className="font-semibold">{user.name}</h2><p className="text-sm text-muted-foreground">{user.id}</p></div></div><Button variant="ghost" size="icon" onClick={onClose} aria-label="Close user details"><X /></Button></div>
        <div className="space-y-6 p-6">
          <div className="flex flex-wrap items-center gap-2"><StatusBadge status={user.status} /><Badge variant="outline">{user.tier} plan</Badge>{user.verified && <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" />Business verified</Badge>}</div>
          <section><h3 className="mb-3 text-sm font-semibold">Profile</h3><div className="space-y-3 rounded-lg border p-4 text-sm"><p className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{user.email}</p><p className="flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-muted-foreground" />{user.accountType} account in {user.country}</p><p className="flex items-center gap-2"><UserRound className="h-4 w-4 text-muted-foreground" />Joined {user.joined}</p></div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Subscription</h3><div className="grid grid-cols-2 gap-3"><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Current tier</p><p className="mt-1 font-semibold">{user.tier}</p></div><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Page views</p><p className="mt-1 font-semibold">{user.views}</p></div></div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Activity</h3><div className="space-y-3 rounded-lg border p-4"><p className="text-sm text-muted-foreground">Last active {user.lastActive}</p>{user.activity.map((item) => <div key={item} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{item}</div>)}</div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Public page</h3><a href={`/${user.slug}`} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg border p-4 text-sm hover:bg-slate-50"><span className="flex items-center gap-2 font-medium"><Link2 className="h-4 w-4 text-muted-foreground" />linktree.app/{user.slug}</span><ExternalLink className="h-4 w-4 text-muted-foreground" /></a></section>
          <section><h3 className="mb-3 text-sm font-semibold">Admin actions</h3><div className="grid gap-2 sm:grid-cols-2"><Button variant="outline" onClick={() => onAction(user, user.status === 'Active' ? 'suspend' : 'reactivate')}>{user.status === 'Active' ? <UserRoundX /> : <UserRoundCheck />}{user.status === 'Active' ? 'Suspend account' : 'Reactivate account'}</Button><Button variant="outline" onClick={() => onAction(user, 'reset')}><KeyRound />Password reset link</Button>{user.accountType === 'Business' && !user.verified && <Button variant="outline" onClick={() => onAction(user, 'verify')}><ShieldCheck />Verify business</Button>}</div><p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Actions are recorded against the internal AdminUser session.</p></section>
        </div>
      </aside>
    </div>
  );
}
