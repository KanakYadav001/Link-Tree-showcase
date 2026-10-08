import { useEffect, useState } from 'react';
import { CalendarClock, ChevronDown, ChevronUp, Eye, EyeOff, ExternalLink, Image, Link2, LoaderCircle, Pencil, Pin, Plus, Save, Search, Star, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createLink, deleteLink as deleteLinkRequest, getLinks, reorderLinks, updateLink as updateLinkRequest, uploadLinkThumbnail } from './linkApi';

const LINK_TYPES = ['website', 'instagram', 'facebook', 'whatsapp', 'youtube', 'linkedin', 'telegram', 'maps', 'booking', 'payment', 'custom'];

function createEmptyLink() {
  return { title: '', url: '', type: 'custom', thumbnailUrl: '', thumbnailFile: null, thumbnailPreview: '', description: '', scheduledStart: '', scheduledEnd: '', isPinned: false, isFeatured: false, isHidden: false };
}

function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function formatClicks(value) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

function normalizeLink(link, order) {
  return { ...createEmptyLink(), ...link, clickCount: link.clickCount || 0, order: link.order ?? order };
}

function toLinkPayload(link) {
  return {
    title: link.title,
    url: link.url,
    type: link.type,
    thumbnailUrl: link.thumbnailUrl,
    description: link.description,
    isPinned: link.isPinned,
    isFeatured: link.isFeatured,
    isHidden: link.isHidden,
    order: link.order,
    scheduledStart: link.scheduledStart || null,
    scheduledEnd: link.scheduledEnd || null,
  };
}

/** /dashboard/links — controlled Link repository, ready for Link CRUD/reorder integration. */
export default function LinksPage() {
  const [links, setLinks] = useState([]);
  const [savedLinks, setSavedLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyLink);
  const [errors, setErrors] = useState({});
  const [saveState, setSaveState] = useState('idle');

  useEffect(() => {
    getLinks()
      .then((response) => {
        const nextLinks = response.map(normalizeLink);
        setLinks(nextLinks);
        setSavedLinks(nextLinks);
        setIsLoading(false);
      })
      .catch((requestError) => {
        setLoadError(requestError.status === 401 ? 'Sign in to load your links.' : requestError.message);
        setIsLoading(false);
      });
  }, []);

  const isDirty = JSON.stringify(links) !== JSON.stringify(savedLinks);
  const filteredLinks = links.filter((link) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || link.title.toLowerCase().includes(query) || link.url.toLowerCase().includes(query);
    const matchesVisibility = visibility === 'all' || (visibility === 'visible' ? !link.isHidden : link.isHidden);
    return matchesSearch && matchesVisibility;
  });

  function openCreate() {
    setEditingId(null);
    setForm(createEmptyLink());
    setErrors({});
    setDialogOpen(true);
  }

  function openEdit(link) {
    setEditingId(link._id);
    setForm({ ...createEmptyLink(), ...link, thumbnailFile: null, thumbnailPreview: link.thumbnailUrl || '' });
    setErrors({});
    setDialogOpen(true);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  function handleThumbnailFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((current) => ({ ...current, thumbnailFile: 'Choose an image file.' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((current) => ({ ...current, thumbnailFile: 'Images must be smaller than 10 MB.' }));
      return;
    }
    setForm((current) => ({ ...current, thumbnailFile: file, thumbnailPreview: URL.createObjectURL(file) }));
    setErrors((current) => ({ ...current, thumbnailFile: '' }));
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Add a title for this link.';
    if (!isValidUrl(form.url)) nextErrors.url = 'Use a full URL, such as https://example.com.';
    if (!form.thumbnailFile && form.thumbnailUrl && !isValidUrl(form.thumbnailUrl)) nextErrors.thumbnailUrl = 'Use a valid image URL.';
    if (form.scheduledStart && form.scheduledEnd && new Date(form.scheduledEnd) < new Date(form.scheduledStart)) nextErrors.scheduledEnd = 'End time must be after the start time.';
    setErrors(nextErrors);
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (Object.keys(validateForm()).length) return;
    const nextLink = { ...form, title: form.title.trim(), url: form.url.trim(), description: form.description.trim(), _id: editingId || `draft-${Date.now()}`, clickCount: editingId ? links.find((link) => link._id === editingId)?.clickCount || 0 : 0, order: editingId ? links.find((link) => link._id === editingId)?.order ?? links.length : links.length };
    if (!editingId) {
      setSaveState('saving');
      setActionError('');
      try {
        const created = await createLink(toLinkPayload(nextLink));
        let savedLink = normalizeLink(created, links.length);
        if (nextLink.thumbnailFile) {
          savedLink = normalizeLink(await uploadLinkThumbnail(savedLink._id, nextLink.thumbnailFile), links.length);
        }
        const nextLinks = [...links, savedLink];
        setLinks(nextLinks);
        setSavedLinks(nextLinks);
        setSaveState('saved');
        setDialogOpen(false);
      } catch (requestError) {
        setActionError(requestError.status === 401 ? 'Your session has expired. Sign in again to create a link.' : requestError.message);
        setSaveState('error');
      }
      return;
    }
    setLinks((current) => editingId ? current.map((link) => link._id === editingId ? { ...link, ...nextLink } : link) : [...current, nextLink]);
    setSaveState('idle');
    setDialogOpen(false);
  }

  function updateLink(id, patch) {
    setLinks((current) => current.map((link) => link._id === id ? { ...link, ...patch } : link));
    setSaveState('idle');
  }

  function moveLink(id, direction) {
    setLinks((current) => {
      const index = current.findIndex((link) => link._id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next.map((link, order) => ({ ...link, order }));
    });
    setSaveState('idle');
  }

  function deleteLink(id) {
    setLinks((current) => current.filter((link) => link._id !== id).map((link, order) => ({ ...link, order })));
    setSaveState('idle');
  }

  async function saveChanges() {
    setSaveState('saving');
    setActionError('');
    try {
      const savedById = new Map(savedLinks.map((link) => [link._id, link]));
      const currentIds = new Set(links.filter((link) => !link._id.startsWith('draft-')).map((link) => link._id));
      const resolvedLinks = [...links];

      for (let index = 0; index < links.length; index += 1) {
        const link = links[index];
        if (link._id.startsWith('draft-')) {
          const created = await createLink(toLinkPayload(link));
          resolvedLinks[index] = normalizeLink(created, index);
          if (link.thumbnailFile) await uploadLinkThumbnail(resolvedLinks[index]._id, link.thumbnailFile);
        } else if (JSON.stringify(toLinkPayload(link)) !== JSON.stringify(toLinkPayload(savedById.get(link._id)))) {
          await updateLinkRequest(link._id, toLinkPayload(link));
          if (link.thumbnailFile) await uploadLinkThumbnail(link._id, link.thumbnailFile);
        }
      }

      await Promise.all(savedLinks.filter((link) => !currentIds.has(link._id)).map((link) => deleteLinkRequest(link._id)));
      if (resolvedLinks.length) await reorderLinks(resolvedLinks.map((link) => link._id));

      const freshLinks = (await getLinks()).map(normalizeLink);
      setLinks(freshLinks);
      setSavedLinks(freshLinks);
      setSaveState('saved');
    } catch (requestError) {
      setActionError(requestError.status === 401 ? 'Your session has expired. Sign in again to save link changes.' : requestError.message);
      setSaveState('error');
    }
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your page</p><h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Links</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Manage the links your audience sees and keep your best work close to the top.</p></div>
        <div className="flex items-center gap-3">{isDirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}<Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={openCreate} disabled={isLoading}><Plus /> Add link</Button></div>
      </div>

      {loadError && <p className="text-sm text-destructive" role="alert">{loadError}</p>}

      <Card className="border-border">
        <CardHeader><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><CardTitle>Link repository</CardTitle><CardDescription>{links.length} links · {links.filter((link) => !link.isHidden).length} visible on your page</CardDescription></div><div className="flex flex-wrap gap-2"><div className="relative"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search links" className="w-full pl-9 sm:w-56" /></div><select value={visibility} onChange={(event) => setVisibility(event.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm"><option value="all">All links</option><option value="visible">Visible</option><option value="hidden">Hidden</option></select></div></div></CardHeader>
        <CardContent className="flex flex-col gap-3">
          {isLoading && <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"><LoaderCircle className="animate-spin" size={17} /> Loading your links...</div>}
          {!isLoading && filteredLinks.length === 0 && <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-14 text-center"><Link2 className="text-muted-foreground" /><h3 className="font-semibold">{links.length ? 'No links match this view' : 'Your link shelf is empty'}</h3><p className="max-w-sm text-sm text-muted-foreground">{links.length ? 'Try another search or visibility filter.' : 'Add your first destination and start building your public page.'}</p>{!links.length && <Button onClick={openCreate}><Plus /> Add your first link</Button>}</div>}
          {!isLoading && filteredLinks.map((link, visibleIndex) => (
            <div key={link._id} className={`flex flex-col gap-4 rounded-lg border border-border p-4 transition-colors hover:border-ring hover:shadow-[0_0.5rem_1rem_rgb(15_23_42_/_6%)] sm:flex-row sm:items-center ${link.isHidden ? 'bg-muted/40 opacity-70' : 'bg-background'}`}>
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <div className="mt-1 flex flex-col gap-1"><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveLink(link._id, -1)} disabled={visibleIndex === 0} aria-label={`Move ${link.title} up`}><ChevronUp size={15} /></Button><Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveLink(link._id, 1)} disabled={visibleIndex === filteredLinks.length - 1} aria-label={`Move ${link.title} down`}><ChevronDown size={15} /></Button></div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">{link.thumbnailUrl ? <img src={link.thumbnailUrl} alt="" className="h-full w-full object-cover" /> : <Link2 className="text-muted-foreground" size={19} />}</div>
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate font-semibold">{link.title}</h3>{link.isPinned && <Badge variant="secondary"><Pin size={11} /> Pinned</Badge>}{link.isFeatured && <Badge variant="outline"><Star size={11} /> Featured</Badge>}{link.isHidden && <Badge variant="outline"><EyeOff size={11} /> Hidden</Badge>}</div><p className="mt-1 truncate text-sm text-muted-foreground">{link.url}</p>{link.description && <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{link.description}</p>}<div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span className="capitalize">{link.type}</span><span>{formatClicks(link.clickCount)} clicks</span>{link.scheduledStart && <span className="inline-flex items-center gap-1"><CalendarClock size={12} /> Scheduled</span>}</div></div>
              </div>
              <div className="flex items-center gap-1 border-t pt-3 sm:border-t-0 sm:pt-0"><Button type="button" variant="ghost" size="icon" onClick={() => updateLink(link._id, { isPinned: !link.isPinned })} aria-label={link.isPinned ? `Unpin ${link.title}` : `Pin ${link.title}`} title={link.isPinned ? 'Unpin' : 'Pin'}><Pin className={link.isPinned ? 'fill-current text-primary' : ''} /></Button><Button type="button" variant="ghost" size="icon" onClick={() => updateLink(link._id, { isFeatured: !link.isFeatured })} aria-label={link.isFeatured ? `Unfeature ${link.title}` : `Feature ${link.title}`} title={link.isFeatured ? 'Remove feature' : 'Feature'}><Star className={link.isFeatured ? 'fill-current text-amber-500' : ''} /></Button><Button type="button" variant="ghost" size="icon" onClick={() => updateLink(link._id, { isHidden: !link.isHidden })} aria-label={link.isHidden ? `Show ${link.title}` : `Hide ${link.title}`} title={link.isHidden ? 'Show' : 'Hide'}>{link.isHidden ? <Eye /> : <EyeOff />}</Button><Button type="button" variant="ghost" size="icon" onClick={() => openEdit(link)} aria-label={`Edit ${link.title}`} title="Edit"><Pencil /></Button><a href={link.url} target="_blank" rel="noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground" aria-label={`Open ${link.title}`} title="Open"><ExternalLink size={16} /></a><Button type="button" variant="ghost" size="icon" onClick={() => deleteLink(link._id)} aria-label={`Delete ${link.title}`} title="Delete"><Trash2 /></Button></div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-muted-foreground" role={actionError ? 'alert' : undefined}>{actionError || (isDirty ? 'Your changes are ready to save.' : saveState === 'saved' ? 'All link changes saved.' : 'Reorder and edit your links above.')}</p><Button variant="outline" onClick={saveChanges} disabled={!isDirty || saveState === 'saving' || isLoading}>{saveState === 'saving' ? <><LoaderCircle className="animate-spin" /> Saving...</> : saveState === 'saved' ? <><Save /> Saved</> : <><Save /> Save changes</>}</Button></div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>{editingId ? 'Edit link' : 'Add a new link'}</DialogTitle><DialogDescription>Give visitors a clear next step. You can change these details later.</DialogDescription></DialogHeader>
          <form id="link-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="Title" htmlFor="link-title" error={errors.title} required><Input id="link-title" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="My latest work" autoFocus /></FormField>
            <FormField label="URL" htmlFor="link-url" error={errors.url} hint="Use the complete https:// address." required><Input id="link-url" type="url" value={form.url} onChange={(event) => updateForm('url', event.target.value)} placeholder="https://example.com" /></FormField>
            <div className="grid gap-4 sm:grid-cols-2"><FormField label="Type" htmlFor="link-type"><select id="link-type" value={form.type} onChange={(event) => updateForm('type', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Choose a type</option>{LINK_TYPES.map((type) => <option key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></FormField><FormField label="Thumbnail image" htmlFor="link-thumbnail" error={errors.thumbnailFile || errors.thumbnailUrl}><div className="flex items-center gap-2"><div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border bg-muted">{form.thumbnailPreview || form.thumbnailUrl ? <img src={form.thumbnailPreview || form.thumbnailUrl} alt="" className="h-full w-full object-cover" /> : <Image size={16} className="text-muted-foreground" />}</div><Input id="link-thumbnail" type="file" accept="image/*" onChange={handleThumbnailFile} className="h-auto cursor-pointer px-2 py-2 text-xs" />{(form.thumbnailPreview || form.thumbnailUrl) && <Button type="button" variant="ghost" size="icon" onClick={() => setForm((current) => ({ ...current, thumbnailUrl: '', thumbnailFile: null, thumbnailPreview: '' }))} aria-label="Remove thumbnail"><Trash2 /></Button>}</div><p className="mt-1 text-xs text-muted-foreground">Choose an image up to 10 MB.</p></FormField></div>
            <FormField label="Description" htmlFor="link-description" hint={`${form.description.length}/160 characters`}><Textarea id="link-description" value={form.description} onChange={(event) => updateForm('description', event.target.value)} maxLength={160} rows={3} placeholder="A short note about where this link leads." /></FormField>
            <div className="grid gap-4 sm:grid-cols-2"><FormField label="Visible from" htmlFor="scheduled-start"><Input id="scheduled-start" type="datetime-local" value={form.scheduledStart} onChange={(event) => updateForm('scheduledStart', event.target.value)} /></FormField><FormField label="Visible until" htmlFor="scheduled-end" error={errors.scheduledEnd}><Input id="scheduled-end" type="datetime-local" value={form.scheduledEnd} onChange={(event) => updateForm('scheduledEnd', event.target.value)} /></FormField></div>
            <div className="flex flex-wrap gap-2"><Button type="button" variant={form.isPinned ? 'default' : 'outline'} onClick={() => updateForm('isPinned', !form.isPinned)}><Pin /> {form.isPinned ? 'Pinned' : 'Pin link'}</Button><Button type="button" variant={form.isFeatured ? 'default' : 'outline'} onClick={() => updateForm('isFeatured', !form.isFeatured)}><Star /> {form.isFeatured ? 'Featured' : 'Feature link'}</Button><Button type="button" variant={form.isHidden ? 'default' : 'outline'} onClick={() => updateForm('isHidden', !form.isHidden)}>{form.isHidden ? <EyeOff /> : <Eye />} {form.isHidden ? 'Hidden' : 'Visible'}</Button></div>
          </form>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" form="link-form">{editingId ? 'Update link' : 'Add link'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
