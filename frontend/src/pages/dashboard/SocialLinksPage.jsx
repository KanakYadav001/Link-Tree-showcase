import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, Link2, Mail, MessageCircle, Music2, Pencil, Plus, Send, Star, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';

const PLATFORM_OPTIONS = [
  ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube'],
  ['linkedin', 'LinkedIn'], ['x', 'X'], ['pinterest', 'Pinterest'],
  ['telegram', 'Telegram', Send], ['whatsapp', 'WhatsApp', MessageCircle], ['email', 'Email', Mail],
  ['spotify', 'Spotify', Music2], ['github', 'GitHub'],
];

function emptySocial() {
  return { platform: 'instagram', handleOrUrl: '', isVisible: true, isHighlighted: false, order: 0 };
}

function platformDetails(platform) {
  const details = PLATFORM_OPTIONS.find(([value]) => value === platform) || PLATFORM_OPTIONS[0];
  return [details[0], details[1], details[2] || Link2];
}

function validateValue(platform, value) {
  if (platform === 'email') return /^\S+@\S+\.\S+$/.test(value);
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

/** /dashboard/socials — Connected to /api/social-links with graceful mock fallback. */
export default function SocialLinksPage() {
  const [socials, setSocials] = useState([]);
  const [savedSocials, setSavedSocials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptySocial);
  const [error, setError] = useState('');
  const [saveState, setSaveState] = useState('idle');

  useEffect(() => {
    let isCurrent = true;

    async function fetchSocials() {
      try {
        const data = await api.socialLinks.getSocialLinks();
        if (!isCurrent) return;
        if (Array.isArray(data) && data.length) {
          setSocials(data);
          setSavedSocials(data);
          setIsUsingMock(false);
        } else {
          // If empty array or new user, use fetched data
          setSocials(Array.isArray(data) ? data : []);
          setSavedSocials(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!isCurrent) return;
        setSocials([]);
        setSavedSocials([]);
        setIsUsingMock(false);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchSocials();
    return () => {
      isCurrent = false;
    };
  }, []);

  const isDirty = JSON.stringify(socials) !== JSON.stringify(savedSocials);

  function openCreate() {
    setEditingId(null);
    setForm({ ...emptySocial(), order: socials.length });
    setError('');
    setDialogOpen(true);
  }

  function openEdit(social) {
    setEditingId(social._id);
    setForm({ ...social });
    setError('');
    setDialogOpen(true);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.handleOrUrl.trim()) {
      setError(form.platform === 'email' ? 'Enter an email address.' : 'Enter a profile URL.');
      return;
    }
    if (!validateValue(form.platform, form.handleOrUrl.trim())) {
      setError(form.platform === 'email' ? 'Enter a valid email address.' : 'Use a full https:// profile URL.');
      return;
    }

    const payload = {
      platform: form.platform,
      handleOrUrl: form.handleOrUrl.trim(),
      isVisible: form.isVisible !== false,
      isHighlighted: !!form.isHighlighted,
    };

    if (!isUsingMock) {
      try {
        if (editingId && !editingId.startsWith('social-') && !editingId.startsWith('draft-')) {
          const updated = await api.socialLinks.updateSocialLink(editingId, payload);
          setSocials((curr) => curr.map((s) => s._id === editingId ? { ...s, ...updated } : s));
          setSavedSocials((curr) => curr.map((s) => s._id === editingId ? { ...s, ...updated } : s));
        } else {
          const created = await api.socialLinks.createSocialLink(payload);
          setSocials((curr) => [...curr, created]);
          setSavedSocials((curr) => [...curr, created]);
        }
        setDialogOpen(false);
        return;
      } catch (err) {
        console.warn('API update failed, updating local state:', err);
      }
    }

    // Local / mock fallback
    const nextSocial = { ...form, handleOrUrl: form.handleOrUrl.trim(), _id: editingId || `draft-${Date.now()}` };
    setSocials((current) =>
      editingId ? current.map((s) => (s._id === editingId ? { ...s, ...nextSocial } : s)) : [...current, nextSocial]
    );
    setSaveState('idle');
    setDialogOpen(false);
  }

  function updateSocial(id, patch) {
    setSocials((current) => current.map((s) => (s._id === id ? { ...s, ...patch } : s)));
    setSaveState('idle');
  }

  function moveSocial(id, direction) {
    setSocials((current) => {
      const index = current.findIndex((s) => s._id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next.map((s, order) => ({ ...s, order }));
    });
    setSaveState('idle');
  }

  async function removeSocial(id) {
    if (!isUsingMock && id && !id.startsWith('draft-') && !id.startsWith('social-')) {
      try {
        await api.socialLinks.deleteSocialLink(id);
      } catch (err) {
        console.warn('Backend delete failed, removing locally:', err);
      }
    }
    setSocials((current) => current.filter((s) => s._id !== id).map((s, order) => ({ ...s, order })));
    setSavedSocials((current) => current.filter((s) => s._id !== id));
    setSaveState('idle');
  }

  async function saveChanges() {
    setSaveState('saving');
    try {
      if (!isUsingMock) {
        const orderPayload = socials.map((s, idx) => ({ id: s._id, order: idx }));
        await api.socialLinks.reorderSocialLinks(orderPayload);
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
      }
      setSavedSocials(socials);
      setSaveState('saved');
    } catch (err) {
      console.warn('Save changes fallback:', err);
      setSavedSocials(socials);
      setSaveState('saved');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your page</p>
            {isUsingMock && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-dashed">
                Mock / Offline Mode
              </Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Social links</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Bring your community together in one place.</p>
        </div>
        <div className="flex items-center gap-3">
          {isDirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
          <Button onClick={openCreate} disabled={isLoading}>
            <Plus /> Add social link
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connected platforms</CardTitle>
          <CardDescription>Choose which social profiles appear on your public page.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {isLoading && (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between gap-3 rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          )}
          {!isLoading && !socials.length && (
            <div className="rounded-lg border border-dashed py-12 text-center">
              <p className="font-medium">No social links yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Add Instagram, LinkedIn, WhatsApp, or another platform.</p>
            </div>
          )}
          {!isLoading &&
            socials.map((social, index) => {
              const [, label, Icon] = platformDetails(social.platform);
              return (
                <div
                  key={social._id}
                  className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center ${
                    social.isVisible ? 'bg-background' : 'bg-muted/40 opacity-70'
                  }`}
                >
                  <div className="flex flex-1 items-center gap-3">
                    <div className="flex flex-col">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => moveSocial(social._id, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${label} up`}
                      >
                        <ChevronUp size={15} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => moveSocial(social._id, 1)}
                        disabled={index === socials.length - 1}
                        aria-label={`Move ${label} down`}
                      >
                        <ChevronDown size={15} />
                      </Button>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon size={19} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{label}</h3>
                        {social.isHighlighted && (
                          <Badge variant="outline">
                            <Star size={11} /> Highlighted
                          </Badge>
                        )}
                        {!social.isVisible && (
                          <Badge variant="secondary">
                            <EyeOff size={11} /> Hidden
                          </Badge>
                        )}
                      </div>
                      <p className="max-w-xl truncate text-sm text-muted-foreground">{social.handleOrUrl}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 border-t pt-3 sm:border-t-0 sm:pt-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => updateSocial(social._id, { isVisible: !social.isVisible })}
                      aria-label={social.isVisible ? `Hide ${label}` : `Show ${label}`}
                      title={social.isVisible ? 'Hide' : 'Show'}
                    >
                      {social.isVisible ? <EyeOff /> : <Eye />}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => updateSocial(social._id, { isHighlighted: !social.isHighlighted })}
                      aria-label={social.isHighlighted ? `Remove highlight from ${label}` : `Highlight ${label}`}
                      title="Highlight"
                    >
                      <Star className={social.isHighlighted ? 'fill-current text-amber-500' : ''} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(social)}
                      aria-label={`Edit ${label}`}
                      title="Edit"
                    >
                      <Pencil />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSocial(social._id)}
                      aria-label={`Delete ${label}`}
                      title="Delete"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              );
            })}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 rounded-lg border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {isDirty
            ? 'Your changes are ready to save.'
            : saveState === 'saved'
            ? 'All social links saved.'
            : 'Reorder your platforms and choose what to highlight.'}
        </p>
        <Button variant="outline" onClick={saveChanges} disabled={!isDirty || saveState === 'saving' || isLoading}>
          {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : 'Save changes'}
        </Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit social link' : 'Add social link'}</DialogTitle>
            <DialogDescription>Connect a profile or contact method to your public page.</DialogDescription>
          </DialogHeader>
          <form id="social-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField label="Platform" htmlFor="social-platform" required>
              <select
                id="social-platform"
                value={form.platform}
                onChange={(event) => updateForm('platform', event.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {PLATFORM_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              label={form.platform === 'email' ? 'Email address' : 'Profile URL'}
              htmlFor="social-value"
              error={error}
              hint={form.platform === 'email' ? 'Example: hello@example.com' : 'Use the complete https:// address.'}
              required
            >
              <Input
                id="social-value"
                type={form.platform === 'email' ? 'email' : 'url'}
                value={form.handleOrUrl}
                onChange={(event) => updateForm('handleOrUrl', event.target.value)}
                placeholder={form.platform === 'email' ? 'hello@example.com' : 'https://...'}
                autoFocus
              />
            </FormField>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={form.isVisible ? 'default' : 'outline'}
                onClick={() => updateForm('isVisible', !form.isVisible)}
              >
                {form.isVisible ? <Eye /> : <EyeOff />} {form.isVisible ? 'Visible' : 'Hidden'}
              </Button>
              <Button
                type="button"
                variant={form.isHighlighted ? 'default' : 'outline'}
                onClick={() => updateForm('isHighlighted', !form.isHighlighted)}
              >
                <Star /> {form.isHighlighted ? 'Highlighted' : 'Highlight'}
              </Button>
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="social-form">
              {editingId ? 'Update link' : 'Add link'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}