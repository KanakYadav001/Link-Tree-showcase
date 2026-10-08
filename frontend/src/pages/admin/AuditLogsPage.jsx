import { useEffect, useMemo, useState } from 'react';
import { Check, Clipboard, Eye, FileJson, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import api from '@/services/api';

const MOCK_LOGS = [
  { id: 'log_9018', timestamp: '07 Oct 2026, 10:42 AM', isoDate: '2026-10-07', actor: 'Priya Shah', actorType: 'AdminUser', action: 'Published theme', resource: 'theme/sunday-paper', ip: '103.21.244.18', before: { status: 'pending', tier: 'premium' }, after: { status: 'published', tier: 'premium' } },
  { id: 'log_9017', timestamp: '07 Oct 2026, 09:58 AM', isoDate: '2026-10-07', actor: 'Marcus Lee', actorType: 'AdminUser', action: 'Updated feature flag', resource: 'feature/beta-designer-tools', ip: '172.16.24.91', before: { enabled: false, scope: 'Premium designers' }, after: { enabled: true, scope: 'Premium designers' } },
  { id: 'log_9016', timestamp: '06 Oct 2026, 05:21 PM', isoDate: '2026-10-06', actor: 'System', actorType: 'System', action: 'Subscription renewed', resource: 'subscription/sub_48291', ip: '10.0.0.12', before: { status: 'active', renewalDate: '2026-10-06' }, after: { status: 'active', renewalDate: '2027-10-06' } },
  { id: 'log_9015', timestamp: '06 Oct 2026, 03:14 PM', isoDate: '2026-10-06', actor: 'Aarav Mehta', actorType: 'User', action: 'Updated profile', resource: 'profile/aarav-mehta', ip: '49.36.118.72', before: { displayName: 'Aarav Mehta', bio: 'Designing products.' }, after: { displayName: 'Aarav Mehta', bio: 'Designing thoughtful products.' } },
  { id: 'log_9014', timestamp: '05 Oct 2026, 01:06 PM', isoDate: '2026-10-05', actor: 'Elena Petrov', actorType: 'AdminUser', action: 'Rejected theme', resource: 'theme/field-notes', ip: '185.44.21.6', before: { status: 'pending', reviewNotes: null }, after: { status: 'rejected', reviewNotes: 'Improve body text contrast.' } },
  { id: 'log_9013', timestamp: '04 Oct 2026, 11:37 AM', isoDate: '2026-10-04', actor: 'System', actorType: 'System', action: 'Exported analytics', resource: 'analytics/export_182', ip: '10.0.0.12', before: { status: 'queued' }, after: { status: 'completed', rows: 12480 } },
  { id: 'log_9012', timestamp: '03 Oct 2026, 04:42 PM', isoDate: '2026-10-03', actor: 'Maya Chen', actorType: 'User', action: 'Created product', resource: 'product/notebook-set', ip: '104.28.55.8', before: null, after: { name: 'Notebook Set', price: 799, currency: 'INR' } },
  { id: 'log_9011', timestamp: '02 Oct 2026, 08:18 AM', isoDate: '2026-10-02', actor: 'Priya Shah', actorType: 'AdminUser', action: 'Changed plan', resource: 'plan/premium-pro', ip: '103.21.244.18', before: { price: 499, currency: 'INR' }, after: { price: 599, currency: 'INR' } },
  { id: 'log_9010', timestamp: '01 Oct 2026, 06:11 PM', isoDate: '2026-10-01', actor: 'System', actorType: 'System', action: 'Signed in', resource: 'admin-session/adm_004', ip: '10.0.0.12', before: null, after: { status: 'authenticated', method: 'google' } },
];

const PAGE_SIZE = 6;
const FILTER_OPTIONS = {
  actor: ['All actors', 'AdminUser', 'User', 'System'],
  action: ['All actions', 'Published theme', 'Updated feature flag', 'Subscription renewed', 'Updated profile', 'Rejected theme', 'Exported analytics', 'Created product', 'Changed plan', 'Signed in'],
  resource: ['All resources', 'Theme', 'Feature', 'Subscription', 'Profile', 'Analytics', 'Product', 'Plan', 'Admin session'],
  date: ['All dates', 'Today', 'Last 7 days', 'Last 30 days'],
};

function formatJson(value) {
  if (value === null) return 'No value';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return 'Unable to format this value safely.';
  }
}

function resourceType(resource) {
  const type = resource.split('/')[0];
  return type === 'admin-session' ? 'Admin session' : type.charAt(0).toUpperCase() + type.slice(1);
}

function dateMatches(log, filter) {
  if (filter === 'All dates') return true;
  const age = Math.round((new Date('2026-10-07') - new Date(log.isoDate)) / 86400000);
  return filter === 'Today' ? age === 0 : filter === 'Last 7 days' ? age < 7 : age < 30;
}

/** /admin/audit-logs — read-only AuditLog stream (polymorphic actor: User or AdminUser). */
export default function AuditLogsPage() {
  const [logs, setLogs] = useState(MOCK_LOGS);
  const [filters, setFilters] = useState({ actor: 'All actors', action: 'All actions', resource: 'All resources', date: 'All dates' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    api.admin.getAuditLogs()
      .then((data) => {
        if (!isCurrent) return;
        const list = data?.logs || (Array.isArray(data) ? data : null);
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((l) => ({
            id: l._id,
            timestamp: new Date(l.createdAt || Date.now()).toLocaleString('en-IN'),
            isoDate: (l.createdAt || new Date().toISOString()).slice(0, 10),
            actor: l.actor?.name || l.actor?.email || 'Admin',
            actorType: l.actorModel || 'AdminUser',
            action: l.action || 'Updated record',
            resource: l.resource || 'system',
            ip: l.ipAddress || '127.0.0.1',
            before: l.before || null,
            after: l.after || null,
          }));
          setLogs(mapped);
        }
      })
      .catch((err) => {
        console.warn('Using fallback audit logs:', err);
      });
    return () => { isCurrent = false; };
  }, []);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch = !query || [log.actor, log.action, log.resource, log.ip].some((value) => value.toLowerCase().includes(query));
      const matchesActor = filters.actor === 'All actors' || log.actorType === filters.actor;
      const matchesAction = filters.action === 'All actions' || log.action === filters.action;
      const matchesResource = filters.resource === 'All resources' || resourceType(log.resource) === filters.resource;
      return matchesSearch && matchesActor && matchesAction && matchesResource && dateMatches(log, filters.date);
    });
  }, [filters, logs, search]);

  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const visibleLogs = filteredLogs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  async function copyJson(log) {
    const text = JSON.stringify({ before: log.before, after: log.after }, null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      textArea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return <div className="min-w-0 space-y-6 overflow-hidden">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">Super Admin / Compliance</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Audit logs</h1><p className="mt-1 text-sm text-muted-foreground">Immutable record of admin, user, and system actions.</p></div><div className="text-sm text-muted-foreground"><strong className="text-foreground">{filteredLogs.length}</strong> matching events</div></div>
    <Card><CardHeader className="border-b pb-4"><CardTitle className="text-base">Activity stream</CardTitle><div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_repeat(4,minmax(0,1fr))]"><div className="relative min-w-0"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search actor, resource, or IP" className="pl-9" aria-label="Search audit logs" /></div>{Object.entries(FILTER_OPTIONS).map(([key, options]) => <select key={key} value={filters[key]} onChange={(event) => updateFilter(key, event.target.value)} className="h-9 min-w-0 rounded-md border border-input bg-background px-2 text-sm" aria-label={`${key} filter`}>{options.map((option) => <option key={option}>{option}</option>)}</select>)}</div></CardHeader><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full min-w-225 text-sm"><thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-6 py-3 font-medium">Timestamp</th><th className="px-4 py-3 font-medium">Actor</th><th className="px-4 py-3 font-medium">Action</th><th className="px-4 py-3 font-medium">Resource</th><th className="px-4 py-3 font-medium">IP address</th><th className="px-6 py-3 text-right font-medium">Details</th></tr></thead><tbody className="divide-y">{visibleLogs.map((log) => <tr key={log.id} className="hover:bg-slate-50/80"><td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{log.timestamp}</td><td className="px-4 py-4"><span className="block font-medium">{log.actor}</span><Badge variant="outline" className="mt-1 text-[10px]">{log.actorType}</Badge></td><td className="px-4 py-4"><Badge variant="secondary">{log.action}</Badge></td><td className="px-4 py-4 font-mono text-xs text-muted-foreground">{log.resource}</td><td className="px-4 py-4 font-mono text-xs text-muted-foreground">{log.ip}</td><td className="px-6 py-4 text-right"><Button variant="ghost" size="sm" onClick={() => { setSelectedLog(log); setCopied(false); }}><Eye /><span className="sr-only">View changes for {log.id}</span></Button></td></tr>)}</tbody></table></div>{!visibleLogs.length && <div className="px-6 py-12 text-center text-sm text-muted-foreground">No audit events match these filters.</div>}<div className="flex flex-col gap-3 border-t px-6 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>Showing {visibleLogs.length ? (page - 1) * PAGE_SIZE + 1 : 0}-{Math.min(page * PAGE_SIZE, filteredLogs.length)} of {filteredLogs.length} events</span><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</Button><span>Page {page} of {pageCount}</span><Button variant="outline" size="sm" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)}>Next</Button></div></div></CardContent></Card>
    <Dialog open={Boolean(selectedLog)} onOpenChange={(open) => !open && setSelectedLog(null)}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>Audit event details</DialogTitle><DialogDescription>{selectedLog?.timestamp} · {selectedLog?.actor} · {selectedLog?.resource}</DialogDescription></DialogHeader><div className="grid gap-4 sm:grid-cols-2"><JsonPanel title="Before" value={selectedLog?.before} /><JsonPanel title="After" value={selectedLog?.after} /></div><DialogFooter><Button variant="outline" onClick={() => selectedLog && copyJson(selectedLog)}>{copied ? <Check /> : <Clipboard />}{copied ? 'Copied' : 'Copy JSON'}</Button><Button onClick={() => setSelectedLog(null)}>Close</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function JsonPanel({ title, value }) {
  return <section className="min-w-0 overflow-hidden rounded-lg border bg-slate-950"><div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2 text-xs font-medium text-slate-300"><FileJson className="h-3.5 w-3.5" />{title}</div><pre className="max-h-80 overflow-auto whitespace-pre-wrap wrap-break-word p-4 text-xs leading-5 text-emerald-300">{formatJson(value)}</pre></section>;
}
