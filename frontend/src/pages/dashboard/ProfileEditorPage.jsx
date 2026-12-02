import { useEffect, useState } from 'react';
import { Check, ExternalLink, GripVertical, Image, Link2, Mail, MapPin, MessageCircle, Phone, Plus, Save, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ProfileThemeProvider } from '@/theme/ThemeProvider';
import { ProfileLinkButton } from '@/components/ui/shared/ProfileLinkButton';
import { DEFAULT_THEME_SETTINGS } from '@/theme/themeTokens';
import { getProfile, updateProfile, uploadProfileMedia } from './profileApi';

const INITIAL_PROFILE = {
  displayName: 'Demo Creator',
  bio: 'Building the sample public page every engineer can copy.',
  slug: 'demo',
  media: {
    profilePhotoUrl: '',
    profilePhotoPosition: { x: 50, y: 50, scale: 1 },
    coverImageUrl: '',
    coverImagePosition: { x: 50, y: 50, scale: 1 },
  },
  contact: { email: 'hello@example.com', phone: '', whatsapp: '', location: 'Bengaluru, India', website: 'https://example.com' },
  ctaButtons: [
    { label: 'Shop products', type: 'custom', url: 'https://example.com/shop', isActive: true, order: 0 },
    { label: 'Message on WhatsApp', type: 'whatsapp', url: 'https://wa.me/919876543210', isActive: true, order: 1 },
  ],
};

const EMPTY_CTA = { label: '', type: 'custom', url: '', isActive: true, order: 0 };

function isValidUrl(value) {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function getInitials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
}

function normalizeProfile(serverProfile) {
  return {
    ...INITIAL_PROFILE,
    ...serverProfile,
    media: {
      ...INITIAL_PROFILE.media,
      ...(serverProfile.media || {}),
      profilePhotoPosition: {
        ...INITIAL_PROFILE.media.profilePhotoPosition,
        ...(serverProfile.media?.profilePhotoPosition || {}),
      },
      coverImagePosition: {
        ...INITIAL_PROFILE.media.coverImagePosition,
        ...(serverProfile.media?.coverImagePosition || {}),
      },
    },
    contact: { ...INITIAL_PROFILE.contact, ...(serverProfile.contact || {}) },
    ctaButtons: (serverProfile.ctaButtons || []).map((cta, order) => ({ ...cta, order })),
  };
}

/** /dashboard — edits the Profile document and previews the public page live. */
export default function ProfileEditorPage() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [savedProfile, setSavedProfile] = useState(INITIAL_PROFILE);
  const [errors, setErrors] = useState({});
  const [saveState, setSaveState] = useState('idle');
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [mediaPreviews, setMediaPreviews] = useState({ avatar: '', cover: '' });
  const [mediaState, setMediaState] = useState({ avatar: 'idle', cover: 'idle' });
  const [adjustingMedia, setAdjustingMedia] = useState(null);
  const isDirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);
  const activeCtas = profile.ctaButtons.filter((cta) => cta.isActive && cta.url);

  useEffect(() => {
    let isCurrent = true;
    getProfile()
      .then((response) => {
        if (!isCurrent || !response.profile) return;
        const nextProfile = normalizeProfile(response.profile);
        setProfile(nextProfile);
        setSavedProfile(nextProfile);
        setMediaPreviews({ avatar: nextProfile.media.profilePhotoUrl || '', cover: nextProfile.media.coverImageUrl || '' });
        setLoadState('loaded');
      })
      .catch((requestError) => {
        if (!isCurrent) return;
        setLoadState('fallback');
        setLoadError(requestError.status === 401 ? 'Sign in to load and save your profile.' : 'Could not load your saved profile. You can still preview changes locally.');
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  function handleMediaFile(kind, event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((current) => ({ ...current, [`media.${kind}`]: 'Choose an image file.' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((current) => ({ ...current, [`media.${kind}`]: 'Images must be smaller than 10 MB.' }));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setMediaPreviews((current) => ({ ...current, [kind]: previewUrl }));
    setMediaState((current) => ({ ...current, [kind]: 'uploading' }));
    setErrors((current) => ({ ...current, [`media.${kind}`]: '' }));

    uploadProfileMedia(kind, file)
      .then((response) => {
        const mediaField = kind === 'avatar' ? 'profilePhotoUrl' : 'coverImageUrl';
        const imageUrl = response.imageUrl;
        setProfile((current) => ({ ...current, media: { ...current.media, [mediaField]: imageUrl } }));
        setSavedProfile((current) => ({ ...current, media: { ...current.media, [mediaField]: imageUrl } }));
        setMediaPreviews((current) => ({ ...current, [kind]: imageUrl }));
        setMediaState((current) => ({ ...current, [kind]: 'uploaded' }));
        const posField = kind === 'avatar' ? 'profilePhotoPosition' : 'coverImagePosition';
        setAdjustingMedia({ kind, previewUrl: imageUrl, position: { x: 50, y: 50, scale: 1, ...profile.media[posField] } });
      })
      .catch((requestError) => {
        setMediaState((current) => ({ ...current, [kind]: 'error' }));
        setErrors((current) => ({ ...current, [`media.${kind}`]: requestError.status === 401 ? 'Sign in again to upload images.' : requestError.message }));
      });
  }

  function clearMedia(kind) {
    const mediaField = kind === 'avatar' ? 'profilePhotoUrl' : 'coverImageUrl';
    setProfile((current) => ({ ...current, media: { ...current.media, [mediaField]: '' } }));
    setMediaPreviews((current) => ({ ...current, [kind]: '' }));
    setMediaState((current) => ({ ...current, [kind]: 'idle' }));
    setSaveState('idle');
  }

  function updateProfileField(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setSaveState('idle');
    setSaveError('');
  }

  function updateNestedField(section, field, value) {
    setProfile((current) => ({ ...current, [section]: { ...current[section], [field]: value } }));
    setErrors((current) => ({ ...current, [`${section}.${field}`]: '' }));
    setSaveState('idle');
    setSaveError('');
  }

  function updateMediaPosition(field, axis, value) {
    const position = { ...profile.media[field], [axis]: Number(value) };
    updateNestedField('media', field, position);
  }

  function updateCta(index, field, value) {
    setProfile((current) => ({ ...current, ctaButtons: current.ctaButtons.map((cta, ctaIndex) => ctaIndex === index ? { ...cta, [field]: value } : cta) }));
    setErrors((current) => ({ ...current, [`cta.${index}.${field}`]: '' }));
    setSaveState('idle');
    setSaveError('');
  }

  function addCta() {
    if (profile.ctaButtons.length >= 4) return;
    setProfile((current) => ({ ...current, ctaButtons: [...current.ctaButtons, { ...EMPTY_CTA, order: current.ctaButtons.length }] }));
    setSaveState('idle');
    setSaveError('');
  }

  function removeCta(index) {
    setProfile((current) => ({ ...current, ctaButtons: current.ctaButtons.filter((_, ctaIndex) => ctaIndex !== index).map((cta, order) => ({ ...cta, order })) }));
    setSaveState('idle');
  }

  function validate() {
    const nextErrors = {};
    if (!profile.displayName.trim()) nextErrors.displayName = 'Add a display name.';
    if (!/^[a-z0-9][a-z0-9-_]{2,29}$/.test(profile.slug)) nextErrors.slug = 'Use 3-30 lowercase letters, numbers, hyphens, or underscores.';
    if (profile.bio.length > 500) nextErrors.bio = 'Keep your bio within 500 characters.';
    if (profile.contact.email && !/^\S+@\S+\.\S+$/.test(profile.contact.email)) nextErrors['contact.email'] = 'Enter a valid email address.';
    if (profile.contact.website && !isValidUrl(profile.contact.website)) nextErrors['contact.website'] = 'Use a full URL, such as https://example.com.';
    if (profile.media.profilePhotoUrl && !isValidUrl(profile.media.profilePhotoUrl)) nextErrors['media.profilePhotoUrl'] = 'Use a valid image URL.';
    if (profile.media.coverImageUrl && !isValidUrl(profile.media.coverImageUrl)) nextErrors['media.coverImageUrl'] = 'Use a valid image URL.';
    profile.ctaButtons.forEach((cta, index) => {
      if (cta.isActive && !cta.label.trim()) nextErrors[`cta.${index}.label`] = 'Add a button label.';
      if (cta.isActive && !isValidUrl(cta.url)) nextErrors[`cta.${index}.url`] = 'Use a full destination URL.';
    });
    setErrors(nextErrors);
    return nextErrors;
  }

  async function handleSave(event) {
    event.preventDefault();
    if (Object.keys(validate()).length) {
      setSaveState('error');
      return;
    }
    setSaveState('saving');
    setSaveError('');
    const profilePayload = {
      displayName: profile.displayName.trim(),
      bio: profile.bio.trim(),
      slug: profile.slug.trim().toLowerCase(),
      media: profile.media,
      contact: profile.contact,
      ctaButtons: profile.ctaButtons.map((cta, order) => ({ ...cta, order })),
    };
    try {
      const response = await updateProfile(profilePayload);
      const nextProfile = normalizeProfile(response.profile || profilePayload);
      setSavedProfile(nextProfile);
      setProfile(nextProfile);
      setSaveState('saved');
    } catch (requestError) {
      setSaveError(requestError.status === 401 ? 'Your session has expired. Sign in again to save changes.' : requestError.message);
      setSaveState('error');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your public page</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Shape the first impression people get when they find you.</p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {loadState === 'loading' && <span className="text-muted-foreground">Loading saved profile...</span>}
          {loadState !== 'loading' && isDirty && <span className="text-muted-foreground">Unsaved changes</span>}
          <Button type="submit" form="profile-editor" disabled={saveState === 'saving' || !isDirty}>
            {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? <><Check /> Saved</> : <><Save /> Save changes</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {loadError && <p className="text-sm text-amber-700 xl:col-span-2" role="status">{loadError}</p>}
        <form id="profile-editor" onSubmit={handleSave} className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Page details</CardTitle><CardDescription>Your name, bio, and address on Link Tree.</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField label="Display name" htmlFor="displayName" error={errors.displayName} required><Input id="displayName" value={profile.displayName} onChange={(event) => updateProfileField('displayName', event.target.value)} placeholder="Your name or brand" /></FormField>
              <FormField label="Page slug" htmlFor="slug" hint={`linktree.bio/${profile.slug || 'your-slug'}`} error={errors.slug} required><Input id="slug" value={profile.slug} onChange={(event) => updateProfileField('slug', event.target.value.toLowerCase().replace(/\s/g, '-'))} placeholder="your-slug" /></FormField>
              <FormField label="Bio" htmlFor="bio" hint={`${profile.bio.length}/500 characters`} error={errors.bio} className="sm:col-span-2"><Textarea id="bio" value={profile.bio} onChange={(event) => updateProfileField('bio', event.target.value)} maxLength={500} rows={4} placeholder="Tell people what you make, share, or care about." /></FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Images</CardTitle><CardDescription>Choose images from your device. JPG, PNG, and WebP files up to 10 MB are supported.</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField label="Profile photo" htmlFor="profilePhotoFile" error={errors['media.avatar']}>
                <div className="flex items-center gap-3 rounded-lg border border-dashed p-3">
                  <Avatar className="h-14 w-14 shrink-0"><AvatarImage src={mediaPreviews.avatar || profile.media.profilePhotoUrl} alt="Profile preview" style={{ objectPosition: `${profile.media.profilePhotoPosition.x}% ${profile.media.profilePhotoPosition.y}%`, transform: `scale(${profile.media.profilePhotoPosition.scale ?? 1})`, transformOrigin: `${profile.media.profilePhotoPosition.x}% ${profile.media.profilePhotoPosition.y}%` }} /><AvatarFallback><Image size={19} /></AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1"><Input id="profilePhotoFile" type="file" accept="image/*" onChange={(event) => handleMediaFile('avatar', event)} className="h-auto cursor-pointer px-2 py-2 text-xs" /><p className="mt-1 text-xs text-muted-foreground">{mediaState.avatar === 'uploading' ? 'Uploading...' : mediaState.avatar === 'uploaded' ? 'Uploaded' : 'Choose a profile image'}</p></div>
                  {mediaPreviews.avatar && <Button type="button" variant="ghost" size="icon" onClick={() => clearMedia('avatar')} aria-label="Remove profile photo"><Trash2 /></Button>}
                </div>
              </FormField>
              <FormField label="Cover image" htmlFor="coverImageFile" error={errors['media.cover']}>
                <div className="overflow-hidden rounded-lg border border-dashed">
                  <div className="h-16 overflow-hidden bg-muted">
                    <div className="h-full w-full bg-cover" style={{ backgroundImage: mediaPreviews.cover || profile.media.coverImageUrl ? `url(${mediaPreviews.cover || profile.media.coverImageUrl})` : undefined, backgroundPosition: `${profile.media.coverImagePosition.x}% ${profile.media.coverImagePosition.y}%`, transform: `scale(${profile.media.coverImagePosition.scale ?? 1})`, transformOrigin: `${profile.media.coverImagePosition.x}% ${profile.media.coverImagePosition.y}%` }} />
                  </div>
                  <div className="flex items-center gap-2 p-2"><Input id="coverImageFile" type="file" accept="image/*" onChange={(event) => handleMediaFile('cover', event)} className="h-auto cursor-pointer px-2 py-2 text-xs" /><Button type="button" variant="ghost" size="icon" onClick={() => clearMedia('cover')} disabled={!mediaPreviews.cover} aria-label="Remove cover image"><Trash2 /></Button></div>
                  <p className="px-3 pb-2 text-xs text-muted-foreground">{mediaState.cover === 'uploading' ? 'Uploading...' : mediaState.cover === 'uploaded' ? 'Uploaded' : 'Choose a cover image'}</p>
                </div>
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Contact details</CardTitle><CardDescription>Give visitors a simple way to reach you and find your work.</CardDescription></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField label="Email" htmlFor="contactEmail" error={errors['contact.email']}><div className="relative"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" id="contactEmail" type="email" value={profile.contact.email} onChange={(event) => updateNestedField('contact', 'email', event.target.value)} placeholder="hello@example.com" /></div></FormField>
              <FormField label="Phone" htmlFor="contactPhone"><div className="relative"><Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" id="contactPhone" type="tel" value={profile.contact.phone} onChange={(event) => updateNestedField('contact', 'phone', event.target.value)} placeholder="+91 98765 43210" /></div></FormField>
              <FormField label="WhatsApp" htmlFor="contactWhatsapp"><div className="relative"><MessageCircle className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" id="contactWhatsapp" type="tel" value={profile.contact.whatsapp} onChange={(event) => updateNestedField('contact', 'whatsapp', event.target.value)} placeholder="+91 98765 43210" /></div></FormField>
              <FormField label="Website" htmlFor="website" error={errors['contact.website']}><div className="relative"><Link2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" id="website" type="url" value={profile.contact.website} onChange={(event) => updateNestedField('contact', 'website', event.target.value)} placeholder="https://yourwebsite.com" /></div></FormField>
              <FormField label="Location" htmlFor="location"><div className="relative"><MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" id="location" value={profile.contact.location} onChange={(event) => updateNestedField('contact', 'location', event.target.value)} placeholder="City, country" /></div></FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0"><div><CardTitle>Quick actions</CardTitle><CardDescription>Pin up to four important destinations above your links.</CardDescription></div><Button type="button" variant="outline" size="sm" onClick={addCta} disabled={profile.ctaButtons.length >= 4}><Plus /> Add</Button></CardHeader>
            <CardContent className="flex flex-col gap-3">
              {profile.ctaButtons.length === 0 && <p className="rounded-md border border-dashed p-5 text-center text-sm text-muted-foreground">No quick actions yet.</p>}
              {profile.ctaButtons.map((cta, index) => (
                <div key={`${cta.order}-${index}`} className="flex gap-2 rounded-lg border p-3">
                  <GripVertical className="mt-2 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[1fr_1fr_110px]">
                    <FormField label="Label" htmlFor={`cta-label-${index}`} error={errors[`cta.${index}.label`]}><Input id={`cta-label-${index}`} value={cta.label} onChange={(event) => updateCta(index, 'label', event.target.value)} maxLength={40} placeholder="Shop products" /></FormField>
                    <FormField label="Destination" htmlFor={`cta-url-${index}`} error={errors[`cta.${index}.url`]}><Input id={`cta-url-${index}`} type="url" value={cta.url} onChange={(event) => updateCta(index, 'url', event.target.value)} placeholder="https://..." /></FormField>
                    <FormField label="Type" htmlFor={`cta-type-${index}`}><select id={`cta-type-${index}`} value={cta.type} onChange={(event) => updateCta(index, 'type', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"><option value="custom">Custom</option><option value="contact">Contact</option><option value="shop">Shop</option><option value="whatsapp">WhatsApp</option><option value="booking">Booking</option></select></FormField>
                  </div>
                  <div className="flex shrink-0 flex-col items-center gap-2 pt-1"><Switch checked={cta.isActive} onCheckedChange={(checked) => updateCta(index, 'isActive', checked)} aria-label={`${cta.label || 'CTA'} enabled`} /><Button type="button" variant="ghost" size="icon" onClick={() => removeCta(index)} aria-label={`Remove ${cta.label || 'quick action'}`}><Trash2 /></Button></div>
                </div>
              ))}
            </CardContent>
            {saveState === 'error' && <CardFooter><p className="text-sm font-medium text-destructive" role="alert">{saveError || 'Fix the highlighted fields before saving.'}</p></CardFooter>}
          </Card>
        </form>

        <Card className="overflow-hidden lg:sticky lg:top-6">
          <CardHeader><div className="flex items-center justify-between gap-3"><div><CardTitle>Live preview</CardTitle><CardDescription>Updates as you edit.</CardDescription></div><a href={`/${profile.slug || 'demo'}`} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground" aria-label="Open public profile"><ExternalLink size={16} /></a></div></CardHeader>
          <ProfileThemeProvider theme={{ settings: profile.appliedTheme?.settings || DEFAULT_THEME_SETTINGS }} themeOverrides={profile.themeOverrides || null} className="mx-4 mb-4 overflow-hidden rounded-xl border">
            <div className="flex min-h-[520px] flex-col items-center px-5 py-6" style={{ maxWidth: 'var(--profile-max-width)' }}>
              <div className="relative mb-4 w-full overflow-hidden rounded-lg" style={{ height: profile.media.coverImageUrl ? '92px' : '16px' }}>
                <div className="h-full w-full" style={{ backgroundImage: profile.media.coverImageUrl ? `url(${profile.media.coverImageUrl})` : 'linear-gradient(135deg, var(--profile-accent), transparent)', backgroundSize: 'cover', backgroundPosition: `${profile.media.coverImagePosition.x}% ${profile.media.coverImagePosition.y}%`, transform: profile.media.coverImageUrl ? `scale(${profile.media.coverImagePosition.scale ?? 1})` : undefined, transformOrigin: `${profile.media.coverImagePosition.x}% ${profile.media.coverImagePosition.y}%` }} />
                <div className="absolute inset-0 bg-black/10" />
              </div>
              <Avatar className="-mt-12 h-20 w-20 border-4 border-[var(--profile-bg)]"><AvatarImage src={profile.media.profilePhotoUrl} alt={profile.displayName} style={{ objectPosition: `${profile.media.profilePhotoPosition.x}% ${profile.media.profilePhotoPosition.y}%`, transform: `scale(${profile.media.profilePhotoPosition.scale ?? 1})`, transformOrigin: `${profile.media.profilePhotoPosition.x}% ${profile.media.profilePhotoPosition.y}%` }} /><AvatarFallback>{getInitials(profile.displayName)}</AvatarFallback></Avatar>
              <p className="mt-3 text-center text-lg font-semibold" style={{ fontFamily: 'var(--profile-heading-font)' }}>{profile.displayName || 'Your name'}</p>
              {profile.bio && <p className="mt-2 text-center text-xs opacity-75">{profile.bio}</p>}
              <div className="mt-5 flex w-full flex-col gap-3">{activeCtas.map((cta, index) => <ProfileLinkButton key={`${cta.label}-${index}`} link={{ title: cta.label, url: cta.url, isFeatured: index === 0 }} />)}{!activeCtas.length && <p className="py-5 text-center text-xs opacity-60">Your active quick actions will appear here.</p>}</div>
              <div className="mt-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-8 text-[11px] opacity-70">{profile.contact.email && <span className="inline-flex items-center gap-1"><Mail size={12} /> Email</span>}{profile.contact.phone && <span className="inline-flex items-center gap-1"><Phone size={12} /> Call</span>}{profile.contact.whatsapp && <span className="inline-flex items-center gap-1"><MessageCircle size={12} /> WhatsApp</span>}{profile.contact.website && <span className="inline-flex items-center gap-1"><Link2 size={12} /> Website</span>}{profile.contact.location && <span className="inline-flex items-center gap-1"><MapPin size={12} /> {profile.contact.location}</span>}</div>
            </div>
          </ProfileThemeProvider>
        </Card>
      </div>

      <Dialog open={Boolean(adjustingMedia)} onOpenChange={(open) => { if (!open) setAdjustingMedia(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust {adjustingMedia?.kind === 'avatar' ? 'profile photo' : 'cover image'}</DialogTitle>
            <DialogDescription>Pan and zoom to frame your image.</DialogDescription>
          </DialogHeader>
          {adjustingMedia && (
            <div className="space-y-4">
              <div className="flex justify-center">
                {adjustingMedia.kind === 'avatar' ? (
                  <Avatar className="h-36 w-36 border">
                    <AvatarImage
                      src={adjustingMedia.previewUrl}
                      alt="Adjust preview"
                      style={{
                        objectPosition: `${adjustingMedia.position.x}% ${adjustingMedia.position.y}%`,
                        transform: `scale(${adjustingMedia.position.scale})`,
                        transformOrigin: `${adjustingMedia.position.x}% ${adjustingMedia.position.y}%`,
                      }}
                    />
                  </Avatar>
                ) : (
                  <div className="h-32 w-full overflow-hidden rounded-lg border bg-muted">
                    <div
                      className="h-full w-full bg-cover"
                      style={{
                        backgroundImage: `url(${adjustingMedia.previewUrl})`,
                        backgroundPosition: `${adjustingMedia.position.x}% ${adjustingMedia.position.y}%`,
                        transform: `scale(${adjustingMedia.position.scale})`,
                        transformOrigin: `${adjustingMedia.position.x}% ${adjustingMedia.position.y}%`,
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {['x', 'y'].map((axis) => (
                  <label key={axis} className="text-xs text-muted-foreground">
                    {axis === 'x' ? 'Horizontal' : 'Vertical'}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={adjustingMedia.position[axis]}
                      onChange={(e) => setAdjustingMedia((curr) => ({ ...curr, position: { ...curr.position, [axis]: Number(e.target.value) } }))}
                      className="mt-1 block w-full accent-primary"
                    />
                  </label>
                ))}
                <label className="text-xs text-muted-foreground">
                  Zoom ({adjustingMedia.position.scale.toFixed(2)}x)
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={adjustingMedia.position.scale}
                    onChange={(e) => setAdjustingMedia((curr) => ({ ...curr, position: { ...curr.position, scale: Number(e.target.value) } }))}
                    className="mt-1 block w-full accent-primary"
                  />
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAdjustingMedia(null)}>Cancel</Button>
            <Button
              type="button"
              onClick={() => {
                const posField = adjustingMedia.kind === 'avatar' ? 'profilePhotoPosition' : 'coverImagePosition';
                updateNestedField('media', posField, adjustingMedia.position);
                setAdjustingMedia(null);
              }}
            >
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
