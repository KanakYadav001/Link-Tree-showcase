import { useEffect, useMemo, useState } from 'react';
import { Archive, Copy, Edit3, Eye, MessageSquareText, MoreHorizontal, Plus, Send, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import api from '@/services/api';

const MOCK_THEMES_RESPONSE = {
  themes: [
    {
      _id: 'theme-aurora', name: 'Aurora Studio', slug: 'aurora-studio', category: 'global', subCategory: 'Minimal', tier: 'premium',
      thumbnailUrl: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=85', previewImageUrl: null,
      status: 'published', submittedAt: '2026-08-15T10:00:00.000Z', reviewedAt: '2026-08-18T15:30:00.000Z', reviewNotes: null,
      isFeatured: true, scheduledReleaseAt: null, usageCount: 42, createdAt: '2026-08-08T10:00:00.000Z', updatedAt: '2026-08-18T15:30:00.000Z',
    },
    {
      _id: 'theme-monsoon', name: 'Monsoon Market', slug: 'monsoon-market', category: 'india', subCategory: 'Business', tier: 'free',
      thumbnailUrl: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85', previewImageUrl: null,
      status: 'draft', submittedAt: '2026-09-28T09:00:00.000Z', reviewedAt: null, reviewNotes: null,
      isFeatured: false, scheduledReleaseAt: null, usageCount: 0, createdAt: '2026-09-20T10:00:00.000Z', updatedAt: '2026-09-28T09:00:00.000Z',
    },
    {
      _id: 'theme-saffron', name: 'Saffron Notes', slug: 'saffron-notes', category: 'india', subCategory: 'Editorial', tier: 'free',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85', previewImageUrl: null,
      status: 'draft', submittedAt: null, reviewedAt: null, reviewNotes: null,
      isFeatured: false, scheduledReleaseAt: null, usageCount: 0, createdAt: '2026-09-14T10:00:00.000Z', updatedAt: '2026-09-14T10:00:00.000Z',
    },
    {
      _id: 'theme-cobalt', name: 'Cobalt Field', slug: 'cobalt-field', category: 'global', subCategory: 'Portfolio', tier: 'premium',
      thumbnailUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85', previewImageUrl: null,
      status: 'draft', submittedAt: null, reviewedAt: '2026-09-05T15:30:00.000Z', reviewNotes: 'Add a stronger contrast option for body text before resubmitting.',
      isFeatured: false, scheduledReleaseAt: null, usageCount: 0, createdAt: '2026-08-29T10:00:00.000Z', updatedAt: '2026-09-05T15:30:00.000Z',
    },
    {
      _id: 'theme-kite', name: 'Kite Workshop', slug: 'kite-workshop', category: 'india', subCategory: 'Playful', tier: 'free',
      thumbnailUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85', previewImageUrl: null,
      status: 'unpublished', submittedAt: null, reviewedAt: '2026-08-21T15:30:00.000Z', reviewNotes: null,
      isFeatured: false, scheduledReleaseAt: null, usageCount: 0, createdAt: '2026-08-10T10:00:00.000Z', updatedAt: '2026-08-21T15:30:00.000Z',
    },
  ],
};

const STATUS_META = {
  draft: { label: 'Draft', variant: 'secondary' },
  pending: { label: 'Pending review', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  published: { label: 'Published', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
};

function getThemeStatus(theme) {
  if (theme.status === 'published') return 'published';
  if (theme.status === 'unpublished' && theme.reviewedAt) return 'approved';
  if (theme.submittedAt) return 'pending';
  if (theme.reviewNotes) return 'rejected';
  return 'draft';
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : 'Not submitted';
}

/** /designer — designer-owned themes connected to /api/themes/mine with fallback. */
export default function MyThemesPage() {
  const navigate = useNavigate();
  const [themes, setThemes] = useState(MOCK_THEMES_RESPONSE.themes);
  const [notice, setNotice] = useState('');
  const [feedbackTheme, setFeedbackTheme] = useState(null);
  const [previewTheme, setPreviewTheme] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function fetchThemes() {
      try {
        const data = await api.themes.getMyThemes();
        if (!isCurrent) return;
        const list = Array.isArray(data) ? data : data?.themes;
        if (Array.isArray(list) && list.length) {
          setThemes(list);
          setIsUsingMock(false);
        } else if (Array.isArray(list)) {
          setThemes([]);
          setIsUsingMock(false);
        }
      } catch {
        if (!isCurrent) return;
        setThemes(MOCK_THEMES_RESPONSE.themes);
        setIsUsingMock(true);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchThemes();
    return () => {
      isCurrent = false;
    };
  }, []);

  const metrics = useMemo(() => ({
    total: themes.length,
    published: themes.filter((theme) => getThemeStatus(theme) === 'published').length,
    pending: themes.filter((theme) => getThemeStatus(theme) === 'pending').length,
    uses: themes.reduce((total, theme) => total + (theme.usageCount || 0), 0),
  }), [themes]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3000);
  }

  function duplicateTheme(theme) {
    const copy = { ...theme, _id: `${theme._id}-copy-${Date.now()}`, name: `${theme.name} copy`, slug: `${theme.slug}-copy`, status: 'draft', submittedAt: null, reviewedAt: null, reviewNotes: null, isFeatured: false, usageCount: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setThemes((current) => [copy, ...current]);
    showNotice(`${theme.name} duplicated as a new draft.`);
  }

  function archiveTheme(theme) {
    if (theme.usageCount > 0) {
      setThemes((current) => current.map((item) => item._id === theme._id ? { ...item, status: 'unpublished', updatedAt: new Date().toISOString() } : item));
      showNotice(`${theme.name} was unpublished because it is still in use.`);
      return;
    }
    setThemes((current) => current.filter((item) => item._id !== theme._id));
    showNotice(`${theme.name} was archived.`);
  }

  async function submitTheme(theme) {
    if (!isUsingMock && theme._id && !theme._id.startsWith('theme-')) {
      try {
        await api.themes.submitTheme(theme._id);
      } catch (err) {
        console.warn('Backend theme submission error:', err);
      }
    }
    setThemes((current) => current.map((item) => item._id === theme._id ? { ...item, submittedAt: new Date().toISOString(), reviewNotes: null } : item));
    showNotice(`${theme.name} was submitted for review.`);
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Designer studio</p>
            {isUsingMock && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-dashed">
                Mock / Offline Mode
              </Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">My themes</h1>
          <p className="mt-2 text-sm text-muted-foreground">Shape, review, and publish the visual systems you create.</p>
        </div>
        <Button onClick={() => navigate('/designer/new')} disabled={isLoading}><Plus /> Create theme</Button>
      </div>

      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</div>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Total themes" value={metrics.total} detail="Across every status" />
        <Metric label="Published" value={metrics.published} detail="Live in marketplace" />
        <Metric label="Pending review" value={metrics.pending} detail="Waiting for moderation" />
        <Metric label="Profile uses" value={metrics.uses} detail="Active applications" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {themes.map((theme) => (
          <ThemeCard
            key={theme._id}
            theme={theme}
            onEdit={() => navigate(`/designer/new?theme=${theme._id}`)}
            onDuplicate={() => duplicateTheme(theme)}
            onArchive={() => archiveTheme(theme)}
            onSubmit={() => submitTheme(theme)}
            onFeedback={() => setFeedbackTheme(theme)}
            onPreview={() => setPreviewTheme(theme)}
          />
        ))}
      </div>

      <Dialog open={feedbackTheme !== null} onOpenChange={(open) => !open && setFeedbackTheme(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Rejection feedback</DialogTitle><DialogDescription>{feedbackTheme?.name} needs a few changes before it can be submitted again.</DialogDescription></DialogHeader>
          <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-6">{feedbackTheme?.reviewNotes}</div>
          <DialogFooter><Button variant="outline" onClick={() => setFeedbackTheme(null)}>Close</Button><Button onClick={() => { setFeedbackTheme(null); navigate(`/designer/new?theme=${feedbackTheme?._id}`); }}><Edit3 /> Edit theme</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewTheme !== null} onOpenChange={(open) => !open && setPreviewTheme(null)}>
        <DialogContent className="max-w-2xl">
          {previewTheme && <>
            <DialogHeader><DialogTitle>{previewTheme.name}</DialogTitle><DialogDescription>{previewTheme.category} · {previewTheme.subCategory || 'Uncategorised'} · {previewTheme.tier} theme</DialogDescription></DialogHeader>
            <div className="overflow-hidden rounded-xl border bg-muted"><div className="aspect-[1.8] overflow-hidden">{(previewTheme.thumbnailUrl || previewTheme.previewImageUrl) ? <img src={previewTheme.thumbnailUrl || previewTheme.previewImageUrl} alt={`${previewTheme.name} preview`} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-linear-to-br from-slate-200 via-white to-emerald-100" />}</div><div className="grid gap-4 bg-background p-4 text-sm sm:grid-cols-3"><PreviewDetail label="Status" value={STATUS_META[getThemeStatus(previewTheme)].label} /><PreviewDetail label="Profile uses" value={previewTheme.usageCount} /><PreviewDetail label="Updated" value={formatDate(previewTheme.updatedAt)} /></div></div>
            <DialogFooter><Button variant="outline" onClick={() => setPreviewTheme(null)}>Close</Button><Button onClick={() => { setPreviewTheme(null); navigate(`/designer/new?theme=${previewTheme._id}`); }} disabled={!(getThemeStatus(previewTheme) === 'draft' || getThemeStatus(previewTheme) === 'rejected')}><Edit3 /> Edit theme</Button></DialogFooter>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Metric({ label, value, detail }) {
  return <Card><CardContent className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></CardContent></Card>;
}

function ThemeCard({ theme, onEdit, onDuplicate, onArchive, onSubmit, onFeedback, onPreview }) {
  const status = getThemeStatus(theme);
  const meta = STATUS_META[status];
  const canEdit = status === 'draft' || status === 'rejected';
  return <Card className="group overflow-hidden"><div className="relative aspect-[1.65] overflow-hidden bg-muted">{(theme.thumbnailUrl || theme.previewImageUrl) ? <img src={theme.thumbnailUrl || theme.previewImageUrl} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="h-full w-full bg-linear-to-br from-slate-200 via-white to-emerald-100" />}<div className="absolute left-3 top-3 flex gap-2"><Badge variant={meta.variant}>{meta.label}</Badge>{theme.tier === 'premium' && <Badge variant="outline" className="bg-white/90">Premium</Badge>}</div><Button size="icon" variant="secondary" className="absolute right-3 top-3 opacity-0 shadow transition-opacity group-hover:opacity-100" aria-label={`Preview ${theme.name}`} onClick={onPreview}><Eye /></Button></div><CardHeader className="gap-2 pb-3"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><CardTitle className="truncate text-base">{theme.name}</CardTitle><CardDescription className="mt-1 capitalize">{theme.category} · {theme.subCategory || 'Uncategorised'}</CardDescription></div><Button size="icon" variant="ghost" aria-label={`Preview details for ${theme.name}`} onClick={onPreview}><MoreHorizontal /></Button></div></CardHeader><CardContent className="space-y-3 pb-4"><div className="grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-muted-foreground">Uses</p><p className="mt-1 font-medium">{theme.usageCount || 0}</p></div><div><p className="text-xs text-muted-foreground">Updated</p><p className="mt-1 font-medium">{formatDate(theme.updatedAt)}</p></div></div>{theme.reviewNotes && <button type="button" className="flex w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-left text-xs text-red-800" onClick={onFeedback}><MessageSquareText size={15} /> View rejection feedback</button>}<div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={onEdit} disabled={!canEdit}><Edit3 /> Edit</Button><Button size="sm" variant="outline" onClick={onDuplicate}><Copy /> Duplicate</Button>{status === 'draft' && !theme.submittedAt && <Button size="sm" onClick={onSubmit}><Send /> Submit</Button>}<Button size="sm" variant="ghost" className="ml-auto" onClick={onArchive} aria-label={theme.usageCount > 0 ? `Archive ${theme.name}` : `Delete ${theme.name}`}>{theme.usageCount > 0 ? <Archive /> : <Trash2 />}</Button></div></CardContent></Card>;
}

function PreviewDetail({ label, value }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium capitalize">{value}</p></div>;
}
