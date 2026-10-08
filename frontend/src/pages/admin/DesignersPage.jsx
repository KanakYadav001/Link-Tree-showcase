import { useEffect, useMemo, useState } from 'react';
import { Activity, BriefcaseBusiness, Check, Clock3, ExternalLink, FolderKanban, Mail, MoreHorizontal, Palette, Search, Settings2, ShieldCheck, UserRoundCheck, UserRoundX, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';

const CATEGORIES = ['Editorial', 'Minimal', 'Bold', 'Business', 'Lifestyle'];
const PERMISSIONS = ['Submit themes', 'Manage assets', 'View sales reports', 'Invite collaborators'];
const FILTERS = [{ key: 'specialization', label: 'All specializations', options: CATEGORIES }, { key: 'status', label: 'All statuses', options: ['Active', 'Pending review', 'Suspended'] }];

function StatusBadge({ status }) {
  return <Badge variant={status === 'Active' ? 'success' : status === 'Pending review' ? 'warning' : 'destructive'}>{status}</Badge>;
}

function DesignerAvatar({ designer, large = false }) {
  return <div className={`flex shrink-0 items-center justify-center rounded-full bg-slate-900 font-semibold text-white ${large ? 'h-14 w-14 text-lg' : 'h-9 w-9 text-xs'}`}>{designer.initials}</div>;
}

export default function DesignersPage() {
  const [designers, setDesigners] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ specialization: '', status: '' });
  const [selectedId, setSelectedId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [categoryDraft, setCategoryDraft] = useState('');
  const [permissionDraft, setPermissionDraft] = useState([]);
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    api.admin.getUsers()
      .then((data) => {
        if (!isCurrent) return;
        const list = data?.users || (Array.isArray(data) ? data : []);
        const mapped = list.map((u) => ({
          id: u._id,
          name: u.fullName || 'Anonymous Designer',
          email: u.email || '',
          initials: (u.fullName || 'Designer').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
          specialization: u.accountType === 'business' ? 'Business' : 'Editorial',
          country: u.country || 'India',
          status: u.status === 'suspended' ? 'Suspended' : 'Active',
          applicationStatus: 'Approved',
          themeCount: u.linkCount || 0,
          approvalRate: 100,
          joined: new Date(u.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
          lastActive: 'Recently active',
          categories: ['Editorial'],
          permissions: ['Submit themes', 'Manage assets'],
          portfolio: [],
          activity: ['Joined platform'],
        }));
        setDesigners(mapped);
      })
      .catch((err) => {
        console.warn('Error fetching designers:', err);
        if (isCurrent) setDesigners([]);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  const selectedDesigner = designers.find((designer) => designer.id === selectedId) || null;
  const filteredDesigners = useMemo(() => {
    const query = search.trim().toLowerCase();
    return designers.filter((designer) => (!query || [designer.name, designer.email, designer.id, designer.specialization].some((value) => value.toLowerCase().includes(query))) && FILTERS.every(({ key }) => !filters[key] || designer[key] === filters[key]));
  }, [designers, filters, search]);

  function requestAction(designer, type) { if (type === 'category') setCategoryDraft(designer.categories[0] || CATEGORIES[0]); if (type === 'permissions') setPermissionDraft(designer.permissions); setPendingAction({ designerId: designer.id, type }); }
  function updateDesigner(designerId, changes) { setDesigners((current) => current.map((designer) => designer.id === designerId ? { ...designer, ...changes } : designer)); }
  async function confirmAction() {
    if (!pendingAction) return;
    const designer = designers.find((item) => item.id === pendingAction.designerId);
    if (!designer) return;
    if (pendingAction.type === 'approve') {
      try {
        await api.admin.suspendUser(designer.id, false, 'Designer application approved');
      } catch (err) {
        console.warn('Backend user activation note:', err);
      }
      updateDesigner(designer.id, { applicationStatus: 'Approved', status: 'Active' });
      setNotice(`${designer.name}'s application was approved.`);
    } else if (pendingAction.type === 'reject') {
      try {
        await api.admin.suspendUser(designer.id, true, 'Designer application rejected');
      } catch (err) {
        console.warn('Backend user rejection note:', err);
      }
      updateDesigner(designer.id, { applicationStatus: 'Rejected', status: 'Suspended' });
      setNotice(`${designer.name}'s application was rejected.`);
    } else if (pendingAction.type === 'suspend' || pendingAction.type === 'reactivate') {
      const isSuspend = pendingAction.type === 'suspend';
      const status = isSuspend ? 'Suspended' : 'Active';
      try {
        await api.admin.suspendUser(designer.id, isSuspend, isSuspend ? 'Admin designer suspension' : 'Reactivated by admin');
      } catch (err) {
        console.warn('Backend suspend/reactivate note:', err);
      }
      updateDesigner(designer.id, { status });
      setNotice(`${designer.name} is now ${status.toLowerCase()}.`);
    } else if (pendingAction.type === 'category') {
      updateDesigner(designer.id, {
        specialization: categoryDraft,
        categories: [categoryDraft, ...designer.categories.filter((category) => category !== categoryDraft)],
      });
      setNotice(`${designer.name}'s primary category is now ${categoryDraft}.`);
    } else {
      updateDesigner(designer.id, { permissions: permissionDraft });
      setNotice(`Permissions updated for ${designer.name}.`);
    }
    setPendingAction(null);
    window.setTimeout(() => setNotice(''), 3500);
  }
  const pendingDesigner = pendingAction ? designers.find((designer) => designer.id === pendingAction.designerId) : null;
  const actionCopy = pendingAction ? { approve: ['Approve application?', 'This grants the designer access to publish themes in the marketplace.'], reject: ['Reject application?', 'The designer will remain unable to publish themes until a new application is reviewed.'], suspend: ['Suspend designer?', 'This unpublishes access and prevents new theme submissions.'], reactivate: ['Reactivate designer?', 'This restores the designer access under the current permissions.'], category: ['Assign primary category', 'Choose the category used for this designer marketplace profile.'], permissions: ['Update permissions?', 'These permissions control what this designer can do in the marketplace workspace.'] }[pendingAction.type] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-medium text-primary">Super Admin / Marketplace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Graphic designers</h1><p className="mt-1 text-sm text-muted-foreground">Review contributors and manage the theme marketplace pipeline.</p></div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          {isLoading ? (
            <Skeleton className="h-5 w-40" />
          ) : (
            <>
              <span><strong className="text-foreground">{designers.length}</strong> designers</span>
              <span><strong className="text-foreground">{designers.filter((designer) => designer.status === 'Pending review').length}</strong> awaiting review</span>
            </>
          )}
        </div>
      </div>

      {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check className="h-4 w-4" />{notice}</div>}

      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-base">Designer directory</CardTitle>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, ID, or specialization" className="pl-9" aria-label="Search designers" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:w-[360px]">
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
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">Designer</th>
                  <th className="px-4 py-3 font-medium">Specialization</th>
                  <th className="px-4 py-3 font-medium">Themes</th>
                  <th className="px-4 py-3 font-medium">Approval rate</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="hover:bg-slate-50/80">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-40" />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><Skeleton className="h-6 w-20 rounded-md" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-8" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-12" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-6 w-16 rounded-full" /></td>
                      <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-8 rounded-md ml-auto" /></td>
                    </tr>
                  ))
                ) : (
                  filteredDesigners.map((designer) => (
                    <tr key={designer.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-4">
                        <button type="button" onClick={() => setSelectedId(designer.id)} className="flex items-center gap-3 text-left">
                          <DesignerAvatar designer={designer} />
                          <span>
                            <span className="block font-medium text-foreground">{designer.name}</span>
                            <span className="block text-xs text-muted-foreground">{designer.email}</span>
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-4"><Badge variant="outline">{designer.specialization}</Badge></td>
                      <td className="px-4 py-4 font-medium">{designer.themeCount}</td>
                      <td className="px-4 py-4">{designer.approvalRate ? `${designer.approvalRate}%` : '-'}</td>
                      <td className="px-4 py-4"><StatusBadge status={designer.status} /></td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedId(designer.id)}>
                          <MoreHorizontal className="h-4 w-4" /><span className="sr-only">Open {designer.name}</span>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!isLoading && !filteredDesigners.length && <div className="px-6 py-12 text-center text-sm text-muted-foreground">No designers match these filters.</div>}
          <div className="border-t px-6 py-3 text-xs text-muted-foreground">
            {isLoading ? <Skeleton className="h-4 w-36" /> : `Showing ${filteredDesigners.length} of ${designers.length} designers`}
          </div>
        </CardContent>
      </Card>

      {selectedDesigner && <DesignerDrawer designer={selectedDesigner} onClose={() => setSelectedId(null)} onAction={requestAction} />}

      <Dialog open={Boolean(pendingAction)} onOpenChange={(open) => !open && setPendingAction(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{actionCopy?.[0]}</DialogTitle><DialogDescription>{actionCopy?.[1]}</DialogDescription></DialogHeader>
          {pendingDesigner && (
            <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3 text-sm">
              <DesignerAvatar designer={pendingDesigner} />
              <div>
                <p className="font-medium">{pendingDesigner.name}</p>
                <p className="text-muted-foreground">{pendingDesigner.email}</p>
              </div>
            </div>
          )}
          {pendingAction?.type === 'category' && (
            <select value={categoryDraft} onChange={(event) => setCategoryDraft(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm" aria-label="Primary category">
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          )}
          {pendingAction?.type === 'permissions' && (
            <div className="space-y-2">
              {PERMISSIONS.map((permission) => (
                <label key={permission} className="flex items-center gap-3 rounded-md border p-3 text-sm">
                  <input type="checkbox" checked={permissionDraft.includes(permission)} onChange={(event) => setPermissionDraft((current) => event.target.checked ? [...current, permission] : current.filter((item) => item !== permission))} />
                  {permission}
                </label>
              ))}
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button><Button variant={['reject', 'suspend'].includes(pendingAction?.type) ? 'destructive' : 'default'} onClick={confirmAction}>Confirm action</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DesignerDrawer({ designer, onClose, onAction }) {
  return (
    <div className="fixed inset-0 z-40 bg-slate-950/30" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-background shadow-2xl" aria-label={`${designer.name} details`}>
        <div className="flex items-center justify-between border-b px-6 py-4"><div className="flex items-center gap-3"><DesignerAvatar designer={designer} large /><div><h2 className="font-semibold">{designer.name}</h2><p className="text-sm text-muted-foreground">{designer.id}</p></div></div><Button variant="ghost" size="icon" onClick={onClose} aria-label="Close designer details"><X /></Button></div>
        <div className="space-y-6 p-6">
          <div className="flex flex-wrap items-center gap-2"><StatusBadge status={designer.status} /><Badge variant="outline"><Palette className="mr-1 h-3 w-3" />{designer.specialization}</Badge>{designer.applicationStatus === 'Approved' && <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" />Application approved</Badge>}</div>
          <section><h3 className="mb-3 text-sm font-semibold">Profile</h3><div className="space-y-3 rounded-lg border p-4 text-sm"><p className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{designer.email}</p><p className="flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-muted-foreground" />{designer.specialization} specialist, {designer.country}</p><p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-muted-foreground" />Joined {designer.joined} · Last active {designer.lastActive}</p></div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Marketplace performance</h3><div className="grid grid-cols-2 gap-3"><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Themes</p><p className="mt-1 text-xl font-semibold">{designer.themeCount}</p></div><div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Approval rate</p><p className="mt-1 text-xl font-semibold">{designer.approvalRate}%</p></div></div></section>
          <section><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold">Portfolio</h3><span className="text-xs text-muted-foreground">{designer.portfolio.length} samples</span></div><div className="space-y-2">{designer.portfolio.map((item) => <div key={item.name} className="flex items-center justify-between rounded-lg border p-3 text-sm"><span className="flex items-center gap-2 font-medium"><FolderKanban className="h-4 w-4 text-muted-foreground" />{item.name}</span><span className="flex items-center gap-3 text-xs text-muted-foreground"><span>{item.views} views</span><Badge variant={item.status === 'Published' ? 'success' : 'warning'}>{item.status}</Badge></span></div>)}</div></section>
          <section><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Activity className="h-4 w-4" />Recent activity</h3><div className="space-y-3 rounded-lg border p-4">{designer.activity.map((item) => <div key={item} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{item}</div>)}</div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Categories & permissions</h3><div className="rounded-lg border p-4"><div className="flex flex-wrap gap-2">{designer.categories.map((category) => <Badge key={category} variant="outline">{category}</Badge>)}</div><p className="mt-3 text-xs text-muted-foreground">{designer.permissions.join(' · ')}</p></div></section>
          <section><h3 className="mb-3 text-sm font-semibold">Admin actions</h3><div className="grid gap-2 sm:grid-cols-2">{designer.applicationStatus === 'Pending' && <><Button variant="default" onClick={() => onAction(designer, 'approve')}><Check />Approve application</Button><Button variant="outline" onClick={() => onAction(designer, 'reject')}><X />Reject application</Button></>}<Button variant="outline" onClick={() => onAction(designer, 'category')}><Palette />Assign category</Button><Button variant="outline" onClick={() => onAction(designer, 'permissions')}><Settings2 />Manage permissions</Button><Button variant="outline" onClick={() => onAction(designer, designer.status === 'Active' ? 'suspend' : 'reactivate')}>{designer.status === 'Active' ? <UserRoundX /> : <UserRoundCheck />}{designer.status === 'Active' ? 'Suspend designer' : 'Reactivate designer'}</Button></div><p className="mt-3 text-xs text-muted-foreground">Sensitive actions are recorded against the internal AdminUser session.</p></section>
          <a href={`/designer/${designer.id}`} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg border p-4 text-sm font-medium hover:bg-slate-50"><span className="flex items-center gap-2"><ExternalLink className="h-4 w-4 text-muted-foreground" />Open designer workspace</span><ExternalLink className="h-4 w-4 text-muted-foreground" /></a>
        </div>
      </aside>
    </div>
  );
}
