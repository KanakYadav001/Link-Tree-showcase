import { useEffect, useState } from 'react';
import { Check, ChevronRight, Clock3, GitCompare, History, RotateCcw, Send, Sparkles, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import api from '@/services/api';

const INITIAL_SETTINGS = {
  background: { type: 'gradient', color: '#eef6f3', gradient: 'linear-gradient(135deg, #eef6f3, #fbf8f0)', imageUrl: null, overlayOpacity: 0 },
  typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#172a3a' },
  buttonStyle: { shape: 'rounded', backgroundColor: '#173b4d', textColor: '#ffffff', border: 'none' },
  layout: { maxWidth: 640, spacing: 'comfortable' },
  animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
};

const INITIAL_VERSIONS = [
  { id: 'version-21', version: 'v2.1', date: '2026-09-28T10:30:00.000Z', status: 'published', changelog: 'Improved contrast and refined the featured link treatment.', author: 'You', settings: INITIAL_SETTINGS },
  { id: 'version-20', version: 'v2.0', date: '2026-09-12T14:10:00.000Z', status: 'published', changelog: 'Introduced the editorial type pairing and responsive spacing.', author: 'You', settings: { ...INITIAL_SETTINGS, typography: { ...INITIAL_SETTINGS.typography, textColor: '#26313d' }, layout: { ...INITIAL_SETTINGS.layout, maxWidth: 680 } } },
  { id: 'version-12', version: 'v1.2', date: '2026-08-20T09:00:00.000Z', status: 'archived', changelog: 'Added the first public marketplace release.', author: 'You', settings: { ...INITIAL_SETTINGS, background: { ...INITIAL_SETTINGS.background, type: 'solid', color: '#f7f1e8', gradient: null }, buttonStyle: { ...INITIAL_SETTINGS.buttonStyle, shape: 'pill' } } },
];

const STATUS_META = {
  draft: { label: 'Draft', variant: 'secondary' },
  pending: { label: 'Pending review', variant: 'warning' },
  published: { label: 'Published', variant: 'success' },
  archived: { label: 'Archived', variant: 'outline' },
};

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function parseVersion(version) {
  const [major = 0, minor = 0, patch = 0] = version.replace(/^v/, '').split('.').map(Number);
  return { major, minor, patch };
}

function bumpVersion(version, level) {
  const current = parseVersion(version);
  if (level === 'major') return `v${current.major + 1}.0.0`;
  if (level === 'minor') return `v${current.major}.${current.minor + 1}.0`;
  return `v${current.major}.${current.minor}.${current.patch + 1}`;
}

function flattenSettings(value, prefix = '') {
  return Object.entries(value).reduce((result, [key, entry]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) return { ...result, ...flattenSettings(entry, path) };
    return { ...result, [path]: entry ?? 'None' };
  }, {});
}

function settingLabel(path) {
  return path.split('.').map((part) => part.replace(/([A-Z])/g, ' $1')).join(' · ').replace(/^./, (letter) => letter.toUpperCase());
}

export default function ThemeVersionsPage() {
  const [versions, setVersions] = useState(INITIAL_VERSIONS);
  const [selectedVersionId, setSelectedVersionId] = useState(INITIAL_VERSIONS[0].id);
  const [diffVersion, setDiffVersion] = useState(null);
  const [rollbackVersion, setRollbackVersion] = useState(null);
  const [bumpOpen, setBumpOpen] = useState(false);
  const [bumpLevel, setBumpLevel] = useState('minor');
  const [changelog, setChangelog] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;
    api.themes.getMyThemes()
      .then((data) => {
        if (!isCurrent) return;
        if (Array.isArray(data) && data.length > 0) {
          const derived = data.map((t, idx) => ({
            id: t._id || `v-${idx}`,
            version: t.version || `v1.${idx}`,
            date: t.updatedAt || t.createdAt || new Date().toISOString(),
            status: t.status || 'draft',
            changelog: `${t.name} configuration`,
            author: 'You',
            settings: t.settings || INITIAL_SETTINGS,
          }));
          setVersions(derived);
          setSelectedVersionId(derived[0].id);
        }
      })
      .catch((err) => {
        console.warn('Using local versions:', err);
      });
    return () => { isCurrent = false; };
  }, []);

  const selectedVersion = versions.find((version) => version.id === selectedVersionId) || versions[0];
  const currentVersion = versions[0];

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  }

  function createVersion(settings, message) {
    const nextVersion = { id: `version-${Date.now()}`, version: bumpVersion(currentVersion.version, bumpLevel), date: new Date().toISOString(), status: 'draft', changelog: message || 'New draft version ready for review.', author: 'You', settings };
    setVersions((current) => [nextVersion, ...current]);
    setSelectedVersionId(nextVersion.id);
    return nextVersion;
  }

  function handleBump() {
    const next = createVersion(currentVersion.settings, changelog.trim());
    setBumpOpen(false);
    setChangelog('');
    showNotice(`${next.version} created as a draft. Review it before resubmitting.`);
  }

  function handleRollback() {
    const target = rollbackVersion;
    const next = createVersion(target.settings, `Rolled back to ${target.version}.`);
    setRollbackVersion(null);
    showNotice(`${next.version} created from ${target.version}.`);
  }

  function submitVersion(version) {
    setVersions((current) => current.map((item) => item.id === version.id ? { ...item, status: 'pending' } : item));
    showNotice(`${version.version} submitted for review.`);
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Designer studio</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Theme versions</h1><p className="mt-2 text-sm text-muted-foreground">Keep every design decision traceable before a new release goes live.</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setDiffVersion(versions[1] || versions[0])}><GitCompare /> Compare</Button><Button onClick={() => setBumpOpen(true)}><Tag /> Bump version</Button></div></div>
      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</div>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]"><Card><CardHeader className="gap-1"><CardTitle>Version history</CardTitle><CardDescription>Semantic releases and drafts for Aurora Studio.</CardDescription></CardHeader><CardContent className="p-0"><div className="divide-y">{versions.map((version) => <VersionRow key={version.id} version={version} selected={selectedVersionId === version.id} onSelect={() => setSelectedVersionId(version.id)} onDiff={() => setDiffVersion(version)} onRollback={() => setRollbackVersion(version)} onSubmit={() => submitVersion(version)} current={version.id === currentVersion.id} />)}</div></CardContent></Card><Card className="h-fit"><CardHeader className="gap-1"><CardTitle>Selected version</CardTitle><CardDescription>Release details and actions.</CardDescription></CardHeader><CardContent className="space-y-5"><div className="rounded-xl border bg-muted/30 p-4"><div className="flex items-center justify-between gap-3"><span className="text-2xl font-semibold">{selectedVersion.version}</span><Badge variant={STATUS_META[selectedVersion.status].variant}>{STATUS_META[selectedVersion.status].label}</Badge></div><p className="mt-3 text-sm leading-6 text-muted-foreground">{selectedVersion.changelog}</p><p className="mt-3 text-xs text-muted-foreground">Created {formatDate(selectedVersion.date)} · {selectedVersion.author}</p></div><div><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Settings snapshot</p><div className="grid gap-2">{Object.entries(flattenSettings(selectedVersion.settings)).slice(0, 5).map(([key, value]) => <div key={key} className="flex items-center justify-between gap-3 border-b py-2 text-xs"><span className="text-muted-foreground">{settingLabel(key)}</span><span className="max-w-[55%] truncate font-medium">{String(value)}</span></div>)}</div></div>{selectedVersion.status === 'draft' && <Button className="w-full" onClick={() => submitVersion(selectedVersion)}><Send /> Submit for review</Button>}<Button variant="outline" className="w-full" onClick={() => setDiffVersion(selectedVersion)}><GitCompare /> View settings diff</Button></CardContent></Card></div>
      <Dialog open={diffVersion !== null} onOpenChange={(open) => !open && setDiffVersion(null)}><DialogContent className="max-w-3xl"><DialogHeader><DialogTitle>Settings diff</DialogTitle><DialogDescription>Compare {diffVersion?.version} with the current {currentVersion.version} snapshot.</DialogDescription></DialogHeader>{diffVersion && <SettingsDiff current={currentVersion} compare={diffVersion} />}</DialogContent></Dialog>
      <Dialog open={rollbackVersion !== null} onOpenChange={(open) => !open && setRollbackVersion(null)}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Restore {rollbackVersion?.version}?</DialogTitle><DialogDescription>This keeps the existing history and creates a new draft using the selected settings. Nothing published will be overwritten.</DialogDescription></DialogHeader><div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p className="font-medium">A new draft version will be created.</p><p className="mt-1">You can review it and submit it for moderation when ready.</p></div><DialogFooter><Button variant="outline" onClick={() => setRollbackVersion(null)}>Cancel</Button><Button onClick={handleRollback}><RotateCcw /> Create rollback draft</Button></DialogFooter></DialogContent></Dialog>
      <Dialog open={bumpOpen} onOpenChange={setBumpOpen}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Bump version before resubmission</DialogTitle><DialogDescription>Start from {currentVersion.version} and create an editable draft version.</DialogDescription></DialogHeader><div className="grid gap-3"><div className="grid grid-cols-3 gap-2">{['major', 'minor', 'patch'].map((level) => <button key={level} type="button" onClick={() => setBumpLevel(level)} className={`rounded-lg border px-3 py-3 text-left text-sm capitalize ${bumpLevel === level ? 'border-primary bg-primary/5 text-primary' : 'text-muted-foreground'}`}><span className="block font-semibold">{level}</span><span className="mt-1 block text-xs">{bumpVersion(currentVersion.version, level)}</span></button>)}</div><label className="grid gap-2 text-sm font-medium" htmlFor="version-changelog">Changelog<textarea id="version-changelog" className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring" placeholder="Describe what changed in this version" value={changelog} onChange={(event) => setChangelog(event.target.value)} /></label></div><DialogFooter><Button variant="outline" onClick={() => setBumpOpen(false)}>Cancel</Button><Button onClick={handleBump}><Sparkles /> Create draft</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

function VersionRow({ version, selected, onSelect, onDiff, onRollback, onSubmit, current }) {
  return <button type="button" onClick={onSelect} className={`flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-muted/30 ${selected ? 'bg-primary/5' : ''}`}><div className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-primary bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{version.status === 'published' ? <Check size={16} /> : version.status === 'pending' ? <Clock3 size={16} /> : <History size={16} />}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{version.version}</span><Badge variant={STATUS_META[version.status].variant}>{STATUS_META[version.status].label}</Badge>{current && <span className="text-xs font-medium text-primary">Current</span>}</div><p className="mt-1 text-xs text-muted-foreground">{formatDate(version.date)} · {version.author}</p><p className="mt-2 text-sm leading-5 text-muted-foreground">{version.changelog}</p><div className="mt-3 flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" onClick={(event) => { event.stopPropagation(); onDiff(); }}><GitCompare /> Diff</Button>{version.status === 'draft' && <Button type="button" size="sm" onClick={(event) => { event.stopPropagation(); onSubmit(); }}><Send /> Submit</Button>}{!current && <Button type="button" size="sm" variant="ghost" onClick={(event) => { event.stopPropagation(); onRollback(); }}><RotateCcw /> Roll back</Button>}</div></div><ChevronRight size={17} className="mt-2 shrink-0 text-muted-foreground" /></button>;
}

function SettingsDiff({ current, compare }) {
  const currentSettings = flattenSettings(current.settings);
  const compareSettings = flattenSettings(compare.settings);
  const keys = [...new Set([...Object.keys(currentSettings), ...Object.keys(compareSettings)])];
  const changedKeys = keys.filter((key) => String(currentSettings[key]) !== String(compareSettings[key]));
  return <div className="max-h-[55vh] overflow-y-auto rounded-xl border"><div className="grid grid-cols-[1.25fr_1fr_1fr] border-b bg-muted/40 px-4 py-3 text-xs font-semibold"><span>Setting</span><span>{current.version}</span><span>{compare.version}</span></div>{changedKeys.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">These versions have the same settings snapshot.</div> : changedKeys.map((key) => <div key={key} className="grid grid-cols-[1.25fr_1fr_1fr] gap-3 border-b px-4 py-3 text-xs last:border-0"><span className="font-medium">{settingLabel(key)}</span><span className="wrap-break-word text-emerald-700">{String(currentSettings[key] ?? 'None')}</span><span className="wrap-break-word text-amber-700">{String(compareSettings[key] ?? 'None')}</span></div>)}</div>;
}
