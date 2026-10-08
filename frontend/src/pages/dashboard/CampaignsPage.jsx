import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, Copy, LoaderCircle, Megaphone, MoreHorizontal, Pause, Pencil, Play, Plus, Send, Sparkles, Tag, Timer, Trash2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { campaignApi } from '@/services/api';

const CAMPAIGN_TYPES = [
  { value: 'announcement', label: 'Announcement bar', icon: Megaphone, description: 'A concise update shown at the top of your profile.' },
  { value: 'banner', label: 'Promotional banner', icon: Sparkles, description: 'A visual promotion that points visitors to an offer.' },
  { value: 'coupon', label: 'Coupon', icon: Tag, description: 'A discount code your audience can use at checkout.' },
  { value: 'countdown', label: 'Countdown', icon: Timer, description: 'A time-bound message for a launch or sale.' },
];

const CHANNELS = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All campaigns' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
];

const MOCK_CAMPAIGNS = [
  {
    _id: 'campaign-1', profile: 'profile-demo', name: 'Diwali Sale', type: 'banner', channel: 'whatsapp', status: 'scheduled', isActive: true,
    content: { subject: 'A little more light for your next project', body: 'Save 20% on selected studio products this Diwali.' }, scheduledAt: '2026-10-15T06:30:00.000Z', sentAt: null,
    couponCode: 'DIWALI20', discount: '20%', countdownEndsAt: '2026-10-31T23:59:00.000Z', stats: { recipientCount: 480, sentCount: 0, openedCount: 0, clickedCount: 0 },
  },
  {
    _id: 'campaign-2', profile: 'profile-demo', name: 'Festive Gold', type: 'coupon', channel: 'email', status: 'draft', isActive: false,
    content: { subject: 'A golden-hour offer for you', body: 'Use FESTIVEGOLD for a special launch discount.' }, scheduledAt: null, sentAt: null,
    couponCode: 'FESTIVEGOLD', discount: '15%', countdownEndsAt: null, stats: { recipientCount: 920, sentCount: 0, openedCount: 0, clickedCount: 0 },
  },
  {
    _id: 'campaign-3', profile: 'profile-demo', name: 'October studio note', type: 'announcement', channel: 'email', status: 'sent', isActive: true,
    content: { subject: 'October studio note', body: 'New workshops and field notes are now live.' }, scheduledAt: '2026-10-01T04:00:00.000Z', sentAt: '2026-10-01T04:00:00.000Z',
    couponCode: '', discount: '', countdownEndsAt: null, stats: { recipientCount: 1260, sentCount: 1260, openedCount: 704, clickedCount: 188 },
  },
];

const EMPTY_FORM = { name: '', type: 'announcement', channel: 'email', status: 'draft', scheduledAt: '', subject: '', body: '', couponCode: '', discount: '', countdownEndsAt: '', isActive: true };

function formatDate(value) {
  if (!value) return 'No date set';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

function typeMeta(type) {
  return CAMPAIGN_TYPES.find((item) => item.value === type) || CAMPAIGN_TYPES[0];
}

function statusLabel(campaign) {
  return campaign.isActive ? 'Active' : 'Paused';
}

function statusVariant(campaign) {
  return campaign.isActive ? 'success' : 'secondary';
}

function toLocalDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function createCampaign(form, existing) {
  const bodyParts = [form.body.trim()];
  if (form.type === 'coupon' && form.couponCode.trim()) bodyParts.push(`Code: ${form.couponCode.trim()}${form.discount.trim() ? ` (${form.discount.trim()} off)` : ''}`);
  if (form.type === 'countdown' && form.countdownEndsAt) bodyParts.push(`Ends: ${formatDate(form.countdownEndsAt)}`);
  return {
    ...(existing || {}),
    _id: existing?._id || `campaign-${Date.now()}`,
    profile: existing?.profile || 'profile-demo',
    name: form.name.trim(),
    type: form.type,
    channel: form.channel,
    status: form.status,
    isActive: form.isActive,
    content: { subject: form.subject.trim(), body: bodyParts.filter(Boolean).join('\n\n') },
    scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
    sentAt: existing?.sentAt || null,
    couponCode: form.couponCode.trim(),
    discount: form.discount.trim(),
    countdownEndsAt: form.countdownEndsAt ? new Date(form.countdownEndsAt).toISOString() : null,
    stats: existing?.stats || { recipientCount: 0, sentCount: 0, openedCount: 0, clickedCount: 0 },
  };
}

/** /dashboard/campaigns — Mock campaign workspace shaped like the Campaign response. */
export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState(MOCK_CAMPAIGNS);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    campaignApi.getCampaigns()
      .then((data) => {
        if (!isCurrent) return;
        if (Array.isArray(data) && data.length > 0) {
          setCampaigns(data);
        }
      })
      .catch((err) => {
        console.warn('Using local fallback campaigns:', err);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  const filteredCampaigns = useMemo(() => campaigns.filter((campaign) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [campaign.name, campaign.content.subject, campaign.content.body, campaign.channel].join(' ').toLowerCase().includes(query);
    const matchesFilter = filter === 'all' || (filter === 'active' ? campaign.isActive : !campaign.isActive);
    return matchesSearch && matchesFilter;
  }), [campaigns, filter, search]);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  function openCreate(type = 'announcement') {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, type });
    setErrors({});
    setDialogOpen(true);
  }

  function openPreset(type, preset) {
    openCreate(type);
    setForm((current) => ({ ...current, ...preset }));
  }

  function openEdit(campaign) {
    setEditingId(campaign._id);
    setForm({
      name: campaign.name, type: campaign.type, channel: campaign.channel, status: campaign.status, isActive: campaign.isActive,
      scheduledAt: toLocalDateTime(campaign.scheduledAt), subject: campaign.content.subject, body: campaign.content.body.split('\n\n')[0],
      couponCode: campaign.couponCode || '', discount: campaign.discount || '', countdownEndsAt: toLocalDateTime(campaign.countdownEndsAt),
    });
    setErrors({});
    setDialogOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Add a campaign name.';
    if (!form.subject.trim()) nextErrors.subject = 'Add a subject or headline.';
    if (!form.body.trim()) nextErrors.body = 'Add campaign content.';
    if (form.status === 'scheduled' && !form.scheduledAt) nextErrors.scheduledAt = 'Choose when this campaign should run.';
    if (form.type === 'coupon' && !form.couponCode.trim()) nextErrors.couponCode = 'Add a coupon code.';
    if (form.type === 'countdown' && !form.countdownEndsAt) nextErrors.countdownEndsAt = 'Choose when the countdown ends.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const existing = campaigns.find((campaign) => campaign._id === editingId);
    const nextCampaign = createCampaign(form, existing);
    setCampaigns((current) => editingId ? current.map((campaign) => campaign._id === editingId ? nextCampaign : campaign) : [nextCampaign, ...current]);
    setDialogOpen(false);
    setNotice(`${nextCampaign.name} ${editingId ? 'updated' : 'created'}.`);
    window.setTimeout(() => setNotice(''), 3000);

    try {
      if (editingId && !editingId.startsWith('campaign-')) {
        await campaignApi.updateCampaign(editingId, {
          name: form.name.trim(),
          type: form.type,
          channel: form.channel,
          status: form.status,
          isActive: form.isActive,
          content: { subject: form.subject.trim(), body: form.body.trim() },
          scheduledAt: form.scheduledAt || null,
          couponCode: form.couponCode,
          discount: form.discount,
          countdownEndsAt: form.countdownEndsAt || null,
        });
      } else {
        const res = await campaignApi.createCampaign({
          name: form.name.trim(),
          type: form.type,
          channel: form.channel,
          status: form.status,
          isActive: form.isActive,
          content: { subject: form.subject.trim(), body: form.body.trim() },
          scheduledAt: form.scheduledAt || null,
          couponCode: form.couponCode,
          discount: form.discount,
          countdownEndsAt: form.countdownEndsAt || null,
        });
        if (res?._id) {
          setCampaigns((current) => current.map((c) => c._id === nextCampaign._id ? { ...c, _id: res._id } : c));
        }
      }
    } catch (err) {
      console.warn('Backend campaign synchronization note:', err);
    }
  }

  function toggleActive(campaign) {
    const nextActive = !campaign.isActive;
    setCampaigns((current) => current.map((item) => item._id === campaign._id ? { ...item, isActive: nextActive } : item));
    setNotice(`${campaign.name} ${nextActive ? 'activated' : 'paused'}.`);
    window.setTimeout(() => setNotice(''), 2500);
    if (!campaign._id.startsWith('campaign-')) {
      campaignApi.updateCampaign(campaign._id, { isActive: nextActive }).catch(() => {});
    }
  }

  function duplicateCampaign(campaign) {
    const copy = { ...campaign, _id: `campaign-${Date.now()}`, name: `${campaign.name} copy`, status: 'draft', isActive: false, sentAt: null, stats: { ...campaign.stats, sentCount: 0, openedCount: 0, clickedCount: 0 } };
    setCampaigns((current) => [copy, ...current]);
    setNotice(`${campaign.name} duplicated as a draft.`);
    window.setTimeout(() => setNotice(''), 2500);
  }

  function deleteCampaign(campaign) {
    setCampaigns((current) => current.filter((item) => item._id !== campaign._id));
    setNotice(`${campaign.name} deleted.`);
    window.setTimeout(() => setNotice(''), 2500);
    if (!campaign._id.startsWith('campaign-')) {
      campaignApi.archiveCampaign(campaign._id).catch(() => {});
    }
  }

  const counts = { all: campaigns.length, active: campaigns.filter((campaign) => campaign.isActive).length, paused: campaigns.filter((campaign) => !campaign.isActive).length };

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Engagement</p><h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Campaigns</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Give visitors a timely reason to come back, click through, or buy.</p></div><Button onClick={() => openCreate()}><Plus /> New campaign</Button></div>
      {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check size={16} /> {notice}</div>}

      <div className="grid gap-4 sm:grid-cols-3">{[['All campaigns', counts.all, Users, 'text-primary'], ['Active', counts.active, Play, 'text-emerald-600'], ['Paused', counts.paused, Pause, 'text-amber-600']].map(([label, count, Icon, color]) => <Card key={label}><CardContent className="flex items-center justify-between p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{count}</p></div><div className={`rounded-xl bg-muted p-3 ${color}`}><Icon size={19} /></div></CardContent></Card>)}</div>

      <Card><CardHeader className="gap-4 pb-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><CardTitle>Campaign library</CardTitle><CardDescription>{filteredCampaigns.length} campaign{filteredCampaigns.length === 1 ? '' : 's'} shown</CardDescription></div><div className="relative w-full sm:w-64"><Send className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search campaigns" className="pl-9" /></div></div><div className="flex flex-wrap gap-2">{STATUS_OPTIONS.map((option) => <Button key={option.value} size="sm" variant={filter === option.value ? 'default' : 'outline'} onClick={() => setFilter(option.value)}>{option.label}<span className="ml-1 rounded-full bg-background/60 px-1.5 text-[11px]">{counts[option.value]}</span></Button>)}</div></CardHeader><CardContent>{isLoading ? <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground"><LoaderCircle className="h-6 w-6 animate-spin text-primary" /><p className="text-sm">Loading campaigns...</p></div> : filteredCampaigns.length === 0 ? <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center"><Megaphone className="text-muted-foreground" /><h3 className="font-semibold">No campaigns found</h3><p className="text-sm text-muted-foreground">Try another filter or create your first campaign.</p><Button variant="outline" onClick={() => openCreate()}>Create campaign</Button></div> : <div className="grid gap-4 lg:grid-cols-2">{filteredCampaigns.map((campaign) => { const meta = typeMeta(campaign.type); const Icon = meta.icon; return <article key={campaign._id} className="rounded-xl border p-5 transition-colors hover:border-primary/40"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-3"><div className="rounded-xl bg-primary/10 p-3 text-primary"><Icon size={19} /></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{campaign.name}</h3><Badge variant={statusVariant(campaign)}>{statusLabel(campaign)}</Badge></div><p className="mt-1 text-sm text-muted-foreground">{meta.label} · {campaign.channel}</p></div></div><Button variant="ghost" size="icon" aria-label={`Campaign actions for ${campaign.name}`} title="Campaign actions"><MoreHorizontal size={18} /></Button></div><p className="mt-4 line-clamp-2 text-sm leading-6 text-muted-foreground">{campaign.content.body}</p><div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2"><span className="flex items-center gap-2"><CalendarClock size={14} /> {campaign.scheduledAt ? `Scheduled ${formatDate(campaign.scheduledAt)}` : 'Draft, not scheduled'}</span><span className="flex items-center gap-2"><Users size={14} /> {campaign.stats.recipientCount.toLocaleString('en-IN')} recipients</span></div><div className="mt-5 flex flex-wrap justify-between gap-2 border-t pt-4"><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => openEdit(campaign)}><Pencil /> Edit</Button><Button size="sm" variant="ghost" onClick={() => toggleActive(campaign)}>{campaign.isActive ? <><Pause /> Pause</> : <><Play /> Activate</>}</Button></div><div className="flex gap-1"><Button size="icon" variant="ghost" onClick={() => duplicateCampaign(campaign)} aria-label={`Duplicate ${campaign.name}`} title="Duplicate campaign"><Copy size={15} /></Button><Button size="icon" variant="ghost" onClick={() => deleteCampaign(campaign)} aria-label={`Delete ${campaign.name}`} title="Delete campaign"><Trash2 size={15} /></Button></div></div></article>; })}</div>}</CardContent></Card>

      <Card><CardHeader><CardTitle>Start from a preset</CardTitle><CardDescription>Use a seasonal starting point, then tune the message for your audience.</CardDescription></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><button type="button" onClick={() => openPreset('banner', { name: 'Diwali Sale', subject: 'A little more light for your next project', body: 'Save 20% on selected studio products this Diwali.', channel: 'whatsapp', status: 'scheduled', scheduledAt: '2026-10-15T12:00', countdownEndsAt: '2026-10-31T23:59' })} className="flex items-start gap-3 rounded-xl border p-4 text-left transition-colors hover:border-primary/50 hover:bg-muted/40"><Sparkles className="mt-0.5 text-primary" size={18} /><span><strong className="block text-sm">Diwali Sale</strong><span className="mt-1 block text-xs text-muted-foreground">Promote a festive offer with a scheduled banner.</span></span></button><button type="button" onClick={() => openPreset('coupon', { name: 'Festive Gold', subject: 'A golden-hour offer for you', body: 'Use this limited-time code at checkout.', couponCode: 'FESTIVEGOLD', discount: '15%' })} className="flex items-start gap-3 rounded-xl border p-4 text-left transition-colors hover:border-primary/50 hover:bg-muted/40"><Tag className="mt-0.5 text-primary" size={18} /><span><strong className="block text-sm">Festive Gold</strong><span className="mt-1 block text-xs text-muted-foreground">Create a polished coupon campaign in seconds.</span></span></button></CardContent></Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent className="top-1/2 max-h-[80dvh] w-[calc(100%-2rem)] -translate-y-1/2 overflow-y-auto overscroll-contain p-4 sm:max-h-[92vh] sm:w-full sm:max-w-2xl sm:p-6"><DialogHeader><DialogTitle>{editingId ? 'Edit campaign' : 'Create a campaign'}</DialogTitle><DialogDescription>Build a mock campaign now; the form matches the future Campaign API payload.</DialogDescription></DialogHeader><form onSubmit={submit} className="flex flex-col gap-5 pb-1"><div className="grid gap-4 sm:grid-cols-2"><FormField label="Campaign name" htmlFor="campaign-name" error={errors.name} required><Input id="campaign-name" value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Diwali Sale" autoFocus /></FormField><FormField label="Channel" htmlFor="campaign-channel" required><select id="campaign-channel" value={form.channel} onChange={(event) => updateForm('channel', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">{CHANNELS.map((channel) => <option key={channel.value} value={channel.value}>{channel.label}</option>)}</select></FormField></div><FormField label="Campaign format" htmlFor="campaign-type" required><select id="campaign-type" value={form.type} onChange={(event) => updateForm('type', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">{CAMPAIGN_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></FormField><div className="grid gap-4 sm:grid-cols-2"><FormField label="Subject or headline" htmlFor="campaign-subject" error={errors.subject} required><Input id="campaign-subject" value={form.subject} onChange={(event) => updateForm('subject', event.target.value)} placeholder="A little more light for your next project" /></FormField><FormField label="Delivery status" htmlFor="campaign-status" hint="Scheduled campaigns use the date below."><select id="campaign-status" value={form.status} onChange={(event) => updateForm('status', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="draft">Draft</option><option value="scheduled">Scheduled</option></select></FormField></div><FormField label="Message" htmlFor="campaign-body" error={errors.body} required><Textarea id="campaign-body" value={form.body} onChange={(event) => updateForm('body', event.target.value)} rows={4} placeholder="Tell your audience what is happening." /></FormField><div className="grid gap-4 sm:grid-cols-2"><FormField label="Schedule" htmlFor="campaign-schedule" error={errors.scheduledAt}><Input id="campaign-schedule" type="datetime-local" value={form.scheduledAt} onChange={(event) => updateForm('scheduledAt', event.target.value)} /></FormField><FormField label="Countdown ends" htmlFor="campaign-countdown" error={errors.countdownEndsAt} hint={form.type === 'countdown' ? 'Required for countdown campaigns.' : 'Optional campaign metadata.'}><Input id="campaign-countdown" type="datetime-local" value={form.countdownEndsAt} onChange={(event) => updateForm('countdownEndsAt', event.target.value)} /></FormField></div>{form.type === 'coupon' && <div className="grid gap-4 sm:grid-cols-2"><FormField label="Coupon code" htmlFor="campaign-coupon" error={errors.couponCode} required><Input id="campaign-coupon" value={form.couponCode} onChange={(event) => updateForm('couponCode', event.target.value.toUpperCase())} placeholder="FESTIVEGOLD" /></FormField><FormField label="Discount" htmlFor="campaign-discount"><Input id="campaign-discount" value={form.discount} onChange={(event) => updateForm('discount', event.target.value)} placeholder="15%" /></FormField></div>}<label className="flex items-center gap-3 rounded-lg border p-3 text-sm"><input type="checkbox" checked={form.isActive} onChange={(event) => updateForm('isActive', event.target.checked)} className="h-4 w-4 accent-primary" /> Make this campaign active after saving</label><DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editingId ? 'Save changes' : 'Create campaign'}</Button></DialogFooter></form></DialogContent></Dialog>
    </div>
  );
}
