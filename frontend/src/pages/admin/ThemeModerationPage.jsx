import { useMemo, useState } from 'react';
import { Check, CheckCircle2, ChevronRight, FileCheck2, Image, Monitor, Palette, Search, Smartphone, Tablet, Type, X, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProfileLinkButton } from '@/components/ui/shared/ProfileLinkButton';
import { ProfileThemeProvider } from '@/theme/ThemeProvider';
import { DEFAULT_THEME_SETTINGS } from '@/theme/themeTokens';

const DEVICE_WIDTHS = { mobile: 260, tablet: 430, desktop: 620 };
const DEVICES = [{ key: 'mobile', label: 'Mobile', icon: Smartphone }, { key: 'tablet', label: 'Tablet', icon: Tablet }, { key: 'desktop', label: 'Desktop', icon: Monitor }];

const MOCK_SUBMISSIONS = [
  {
    id: 'sub_4821', name: 'Sunday Paper', version: 'v1.4', designer: 'Priya Shah', designerEmail: 'priya@shahstudio.com', submittedAt: 'Today, 9:14 AM', category: 'Editorial', status: 'Pending', tier: 'Premium', regions: ['Global'], description: 'A warm editorial system for writers, studios, and independent publishers.',
    settings: { ...DEFAULT_THEME_SETTINGS, background: { ...DEFAULT_THEME_SETTINGS.background, type: 'gradient', gradient: 'linear-gradient(135deg, #eef6f3, #fbf8f0 52%, #edf2f8)' }, typography: { ...DEFAULT_THEME_SETTINGS.typography, fontFamily: "'Playfair Display', serif", headingFontFamily: "'Playfair Display', serif", textColor: '#172a3a' }, buttonStyle: { ...DEFAULT_THEME_SETTINGS.buttonStyle, backgroundColor: '#173b4d' } },
    assets: [{ label: 'Thumbnail', value: '1600 x 1200 px', detail: '1.8 MB', check: true }, { label: 'Banner', value: '2400 x 900 px', detail: '3.2 MB', check: true }, { label: 'Contrast', value: 'AA compliant', detail: '4.8:1 body text', check: true }, { label: 'Typography', value: '2 font families', detail: 'Web-safe fallbacks set', check: true }],
  },
  {
    id: 'sub_4814', name: 'Founder Mode', version: 'v2.0', designer: 'Marcus Lee', designerEmail: 'marcus@leeandco.us', submittedAt: 'Yesterday, 3:26 PM', category: 'Business', status: 'Pending', tier: 'Free', regions: ['India', 'Global'], description: 'A direct, high-contrast layout built for founders and product teams.',
    settings: { ...DEFAULT_THEME_SETTINGS, background: { ...DEFAULT_THEME_SETTINGS.background, color: '#f7f4ec' }, typography: { ...DEFAULT_THEME_SETTINGS.typography, textColor: '#201b16' }, buttonStyle: { ...DEFAULT_THEME_SETTINGS.buttonStyle, shape: 'square', backgroundColor: '#c4532d' } },
    assets: [{ label: 'Thumbnail', value: '1200 x 1200 px', detail: '920 KB', check: true }, { label: 'Banner', value: '2400 x 800 px', detail: '2.6 MB', check: true }, { label: 'Contrast', value: 'Needs review', detail: '3.7:1 body text', check: false }, { label: 'Typography', value: '3 font families', detail: 'One missing fallback', check: false }],
  },
  {
    id: 'sub_4807', name: 'Field Notes', version: 'v1.1', designer: 'Elena Petrov', designerEmail: 'elena@petrova.art', submittedAt: '03 Jun 2025, 11:02 AM', category: 'Lifestyle', status: 'Pending', tier: 'Premium', regions: ['Global'], description: 'A calm, image-forward theme for artists, photographers, and makers.',
    settings: { ...DEFAULT_THEME_SETTINGS, background: { ...DEFAULT_THEME_SETTINGS.background, color: '#f8edf2' }, typography: { ...DEFAULT_THEME_SETTINGS.typography, fontFamily: "'Poppins', sans-serif", headingFontFamily: "'Poppins', sans-serif", textColor: '#45283b' }, buttonStyle: { ...DEFAULT_THEME_SETTINGS.buttonStyle, shape: 'pill', backgroundColor: '#a44a74' } },
    assets: [{ label: 'Thumbnail', value: '1600 x 1200 px', detail: '1.2 MB', check: true }, { label: 'Banner', value: '2400 x 900 px', detail: '2.1 MB', check: true }, { label: 'Contrast', value: 'AA compliant', detail: '5.2:1 body text', check: true }, { label: 'Typography', value: '2 font families', detail: 'Web-safe fallbacks set', check: true }],
  },
];

export default function ThemeModerationPage() {
  const [submissions, setSubmissions] = useState(MOCK_SUBMISSIONS);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(MOCK_SUBMISSIONS[0].id);
  const [device, setDevice] = useState('desktop');
  const [decision, setDecision] = useState(null);
  const [approveTier, setApproveTier] = useState('Premium');
  const [approveRegions, setApproveRegions] = useState('Global');
  const [feedback, setFeedback] = useState('');
  const [notice, setNotice] = useState('');

  const filteredSubmissions = useMemo(() => { const query = search.trim().toLowerCase(); return submissions.filter((submission) => submission.status === 'Pending' && (!query || [submission.name, submission.designer, submission.category, submission.id].some((value) => value.toLowerCase().includes(query)))); }, [search, submissions]);
  const selectedSubmission = submissions.find((submission) => submission.id === selectedId) || filteredSubmissions[0] || null;

  function completeDecision() {
    if (!decision || !selectedSubmission) return;
    const nextStatus = decision === 'approve' ? 'Approved' : 'Rejected';
    setSubmissions((current) => current.map((submission) => submission.id === selectedSubmission.id ? { ...submission, status: nextStatus, tier: approveTier, regions: [approveRegions], reviewNotes: feedback } : submission));
    setNotice(`${selectedSubmission.name} was ${nextStatus.toLowerCase()}.`);
    setDecision(null); setFeedback('');
    const next = filteredSubmissions.find((submission) => submission.id !== selectedSubmission.id);
    if (next) setSelectedId(next.id);
    window.setTimeout(() => setNotice(''), 3500);
  }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">Super Admin / Marketplace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Theme moderation</h1><p className="mt-1 text-sm text-muted-foreground">Review designer submissions before they reach the public marketplace.</p></div><div className="text-sm text-muted-foreground"><strong className="text-foreground">{filteredSubmissions.length}</strong> pending submissions</div></div>
    {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check className="h-4 w-4" />{notice}</div>}
    <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <Card className="h-fit overflow-hidden"><CardHeader className="border-b pb-4"><CardTitle className="text-base">Pending queue</CardTitle><div className="relative mt-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search submissions" className="pl-9" aria-label="Search submissions" /></div></CardHeader><CardContent className="p-0">{filteredSubmissions.map((submission) => <button type="button" key={submission.id} onClick={() => setSelectedId(submission.id)} className={`flex w-full items-start justify-between gap-3 border-b p-4 text-left transition ${selectedSubmission?.id === submission.id ? 'bg-primary/5' : 'hover:bg-muted/50'}`}><span className="min-w-0"><span className="block truncate font-medium">{submission.name}</span><span className="mt-1 block text-xs text-muted-foreground">{submission.designer} · {submission.version}</span><span className="mt-2 flex items-center gap-2"><Badge variant="outline">{submission.category}</Badge><span className="text-xs text-muted-foreground">{submission.submittedAt}</span></span></span><ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" /></button>)}{!filteredSubmissions.length && <p className="p-6 text-sm text-muted-foreground">No pending submissions.</p>}</CardContent></Card>
      {selectedSubmission ? <ReviewSurface submission={selectedSubmission} device={device} setDevice={setDevice} onApprove={() => { setApproveTier(selectedSubmission.tier); setApproveRegions(selectedSubmission.regions[0]); setDecision('approve'); }} onReject={() => setDecision('reject')} /> : <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">Select a submission to begin review.</CardContent></Card>}
    </div>
    <Dialog open={Boolean(decision)} onOpenChange={(open) => !open && setDecision(null)}><DialogContent><DialogHeader><DialogTitle>{decision === 'approve' ? 'Approve theme submission' : 'Reject theme submission'}</DialogTitle><DialogDescription>{decision === 'approve' ? 'Choose the marketplace tier and region where this theme will be available.' : 'Feedback is required so the designer knows what to revise.'}</DialogDescription></DialogHeader>{decision === 'approve' ? <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-medium">Marketplace tier<select value={approveTier} onChange={(event) => setApproveTier(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 font-normal"><option>Free</option><option>Premium</option><option>Business</option></select></label><label className="grid gap-2 text-sm font-medium">Region<select value={approveRegions} onChange={(event) => setApproveRegions(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 font-normal"><option>Global</option><option>India</option><option>United States</option><option>Europe</option></select></label></div> : <Textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Describe the changes required before approval" aria-label="Rejection feedback" autoFocus />}<DialogFooter><Button variant="outline" onClick={() => setDecision(null)}>Cancel</Button><Button variant={decision === 'reject' ? 'destructive' : 'default'} onClick={completeDecision} disabled={decision === 'reject' && !feedback.trim()}>{decision === 'approve' ? 'Approve theme' : 'Reject theme'}</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function ReviewSurface({ submission, device, setDevice, onApprove, onReject }) {
  return <div className="space-y-6"><Card><CardHeader className="gap-4 border-b pb-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><div className="flex flex-wrap items-center gap-2"><CardTitle>{submission.name}</CardTitle><Badge variant="warning">Pending review</Badge><Badge variant="outline">{submission.version}</Badge></div><CardDescription className="mt-2">Submitted by <span className="font-medium text-foreground">{submission.designer}</span> ({submission.designerEmail}) · {submission.submittedAt}</CardDescription></div><div className="flex gap-2"><Button variant="outline" onClick={onReject}><XCircle />Reject</Button><Button onClick={onApprove}><CheckCircle2 />Approve</Button></div></div><p className="text-sm text-muted-foreground">{submission.description}</p></CardHeader><CardContent className="space-y-5 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold">Shared interactive preview</h2><p className="text-xs text-muted-foreground">Rendered with the same ProfileThemeProvider used by public profiles.</p></div><div className="flex rounded-lg bg-muted p-1">{DEVICES.map(({ key, label, icon: Icon }) => <button key={key} type="button" onClick={() => setDevice(key)} className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium ${device === key ? 'bg-background text-foreground shadow' : 'text-muted-foreground'}`} aria-label={`${label} preview`}><Icon className="h-3.5 w-3.5" />{label}</button>)}</div></div><div className="flex justify-center overflow-auto rounded-lg bg-slate-100/70 p-4 sm:p-8"><div className="w-full transition-all" style={{ maxWidth: DEVICE_WIDTHS[device] }}><ThemePreview submission={submission} device={device} /></div></div></CardContent></Card><ValidationPanel assets={submission.assets} /></div>;
}

function ThemePreview({ submission, device }) {
  return <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xl" style={{ minHeight: device === 'mobile' ? 510 : 430 }}><ProfileThemeProvider theme={{ settings: submission.settings }} themeOverrides={null} className="flex min-h-[430px] justify-center overflow-hidden p-6" style={{ backgroundImage: submission.settings.background.type === 'gradient' ? submission.settings.background.gradient : undefined }}><div className="flex w-full max-w-xs flex-col items-center gap-3 py-4"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/10 text-xs font-semibold">LT</div><div className="text-center"><p className="text-sm font-semibold" style={{ fontFamily: 'var(--profile-heading-font)' }}>{submission.name}</p><p className="mt-1 text-xs opacity-65">A profile preview</p></div><div className="mt-2 flex w-full flex-col gap-3"><ProfileLinkButton link={{ title: 'Featured link', url: '#', isFeatured: true }} /><ProfileLinkButton link={{ title: 'Explore the studio', url: '#' }} /><ProfileLinkButton link={{ title: 'Contact the designer', url: '#' }} /></div><Badge variant="outline" className="mt-2 bg-white/30 capitalize">{device} preview</Badge></div></ProfileThemeProvider></div>;
}

function ValidationPanel({ assets }) {
  return <Card><CardHeader className="pb-3"><CardTitle className="text-base">Asset validation</CardTitle><CardDescription>Automated checks run before marketplace approval.</CardDescription></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">{assets.map((asset) => <div key={asset.label} className="flex items-start gap-3 rounded-lg border p-3"><div className={`mt-0.5 rounded-full p-1 ${asset.check ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{asset.check ? <Check className="h-4 w-4" /> : <FileCheck2 className="h-4 w-4" />}</div><div className="min-w-0"><p className="flex items-center gap-2 text-sm font-medium">{asset.label === 'Thumbnail' || asset.label === 'Banner' ? <Image className="h-4 w-4 text-muted-foreground" /> : asset.label === 'Contrast' ? <Palette className="h-4 w-4 text-muted-foreground" /> : <Type className="h-4 w-4 text-muted-foreground" />}{asset.value}</p><p className="mt-1 text-xs text-muted-foreground">{asset.detail}</p></div><span className={`ml-auto text-xs font-medium ${asset.check ? 'text-emerald-700' : 'text-amber-700'}`}>{asset.check ? 'Pass' : 'Review'}</span></div>)}</CardContent></Card>;
}
