import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, Copy, Download, Globe2, Link2, Mail, MapPin, MessageCircle, Music2, Phone, Play, QrCode, Send, Share2, ShoppingBag, Sparkles } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ProfileThemeProvider, useProfileTheme } from '@/theme/ThemeProvider';
import { ProfileLinkButton } from '@/components/ui/shared/ProfileLinkButton';
import { publicApi } from '@/services/api';
import { toEmbedUrl, isYouTubeChannel } from '@/lib/videoUtils';

const SOCIAL_ICONS = { instagram: Link2, facebook: Link2, youtube: Play, linkedin: Link2, x: Link2, pinterest: Link2, telegram: Send, whatsapp: MessageCircle, email: Mail, phone: Phone, website: Globe2, spotify: Music2, github: Link2 };

function getAnalyticsSessionId() {
  const key = 'linktree-analytics-session';
  const existing = window.sessionStorage.getItem(key);
  if (existing) return existing;
  const created = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.sessionStorage.setItem(key, created);
  return created;
}

function isLinkActive(link, now = new Date()) {
  const starts = !link.scheduledStart || new Date(link.scheduledStart) <= now;
  const ends = !link.scheduledEnd || new Date(link.scheduledEnd) >= now;
  return starts && ends && !link.isHidden;
}

function getPublicSocials(data) {
  const socials = [...(data.socialLinks || [])];
  const contact = data.profile.contact || {};
  const contactSocials = [
    ['email', contact.email],
    ['phone', contact.phone],
    ['whatsapp', contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}` : ''],
    ['website', contact.website],
  ];

  contactSocials.forEach(([platform, handleOrUrl]) => {
    if (handleOrUrl && !socials.some((social) => social.platform === platform)) {
      socials.push({ _id: `contact-${platform}`, platform, handleOrUrl, isVisible: true, isHighlighted: false });
    }
  });

  return socials;
}

function priceLabel(product) {
  const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: product.currency, maximumFractionDigits: 0 });
  return <><span>{currency.format(product.discountPrice || product.price)}</span>{product.discountPrice && <span className="ml-2 text-xs line-through opacity-60">{currency.format(product.price)}</span>}</>;
}

function PublicSection({ children, className = '', id, eyebrow }) {
  return <section id={id} className={`w-full ${className}`}><div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] opacity-55">{eyebrow && <><span className="h-px w-5" style={{ background: 'var(--profile-accent)' }} />{eyebrow}</>}</div>{children}</section>;
}

function ProductGrid({ products, profileSlug, onTrack }) {
  return <div className="grid gap-4 sm:grid-cols-2">{products.map((product) => <article key={product._id} className="group overflow-hidden rounded-(--profile-button-radius) border shadow-[0_14px_35px_rgb(23_42_58/7%)] transition-transform hover:-translate-y-1" style={{ borderColor: 'color-mix(in srgb, var(--profile-fg) 12%, transparent)', background: 'color-mix(in srgb, var(--profile-bg) 88%, white)' }}><div className="relative overflow-hidden" style={{ background: 'color-mix(in srgb, var(--profile-accent) 12%, var(--profile-bg))' }}>{product.images?.[0] ? <img src={product.images[0]} alt={product.title} className="aspect-[1.7] w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: `${product.imagePosition?.x ?? 50}% ${product.imagePosition?.y ?? 50}%` }} /> : <div className="flex aspect-[1.7] items-center justify-center"><ShoppingBag size={34} className="opacity-35" /></div>}<Badge className="absolute left-3 top-3 capitalize">{product.type}</Badge></div><div className="flex flex-col gap-3 p-4"><div><div className="flex items-start justify-between gap-2"><h3 className="font-semibold leading-tight">{product.title}</h3><ArrowUpRight size={16} className="shrink-0 opacity-45" /></div><p className="mt-1 text-sm leading-5 opacity-70">{product.description || 'Quality product from this creator.'}</p>{product.tags?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{product.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full border px-2 py-1 text-[10px] font-medium uppercase tracking-wide opacity-70" style={{ borderColor: 'color-mix(in srgb, var(--profile-fg) 15%, transparent)' }}>{tag}</span>)}</div>}</div><div className="flex items-center justify-between gap-3"><p className="font-semibold">{priceLabel(product)}</p><div className="w-28 shrink-0"><ProfileLinkButton link={{ title: product.actionType === 'booking' ? 'Book' : product.actionType === 'download' ? 'Get it' : 'Buy now', url: product.actionType === 'booking' ? '#booking' : `/checkout?profile=${profileSlug}&product=${product._id}`, isFeatured: false }} onClick={() => onTrack('product', product._id)} /></div></div></div></article>)}</div>;
}

function SocialBar({ socials, onTrack }) {
  return <div className="flex flex-wrap items-center justify-center gap-3">{socials.filter((social) => social.isVisible).map((social) => { const Icon = SOCIAL_ICONS[social.platform] || Send; const href = social.platform === 'email' ? `mailto:${social.handleOrUrl}` : social.platform === 'phone' ? `tel:${social.handleOrUrl}` : social.handleOrUrl; return <a key={social._id} href={href} target={['email', 'phone'].includes(social.platform) ? undefined : '_blank'} rel="noreferrer" onClick={() => onTrack('social', social._id)} className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform hover:-translate-y-0.5" style={{ borderColor: social.isHighlighted ? 'var(--profile-accent)' : 'color-mix(in srgb, var(--profile-fg) 14%, transparent)' }} aria-label={`Open ${social.platform}`}><Icon size={17} /></a>; })}</div>;
}

function LeadForm({ config, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function submit(event) { event.preventDefault(); onSubmit(form); setSubmitted(true); }
  if (submitted) return <div className="rounded-(--profile-button-radius) border p-5 text-center" style={{ borderColor: 'color-mix(in srgb, var(--profile-fg) 14%, transparent)' }}><Sparkles className="mx-auto mb-2" /><p className="font-semibold">Message received</p><p className="mt-1 text-sm opacity-75">Thanks, {form.name || 'there'}. This demo form is ready for the lead endpoint.</p></div>;
  return <form onSubmit={submit} className="flex flex-col gap-3"><p className="text-sm opacity-75">{config.description}</p><Input required value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your name" className="border-current/20 bg-transparent" /><Input required type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="Email address" className="border-current/20 bg-transparent" /><Textarea required value={form.message} onChange={(event) => update('message', event.target.value)} placeholder="How can I help?" rows={4} className="border-current/20 bg-transparent" /><Button type="submit" className="w-full">Send message</Button></form>;
}

function ContentBlock({ block, products, profileSlug, onTrack, onLead }) {
  const { config } = block;
  if (block.type === 'about') return <PublicSection eyebrow="About"><div className="rounded-(--profile-button-radius) p-5 shadow-[0_10px_30px_rgb(23_42_58/5%)]" style={{ background: 'color-mix(in srgb, var(--profile-bg) 72%, white)' }}><h2 className="text-lg font-semibold">{config.heading}</h2><p className="mt-2 whitespace-pre-line text-sm leading-6 opacity-75">{config.body}</p></div></PublicSection>;
  if (block.type === 'product') {
    const heading = (!config.heading || config.heading.toLowerCase().includes('work with me')) ? 'Products' : config.heading;
    return (
      <PublicSection id="products" eyebrow="Shop">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} />
            <div>
              <h2 className="text-lg font-semibold">{heading}</h2>
              <p className="mt-0.5 text-xs opacity-60">
                {products.length} {products.length === 1 ? 'product' : 'products'}
              </p>
            </div>
          </div>
        </div>
        <ProductGrid
          products={config.productIds?.length ? products.filter((product) => config.productIds.includes(product._id)) : products}
          profileSlug={profileSlug}
          onTrack={onTrack}
        />
      </PublicSection>
    );
  }
  if (block.type === 'gallery') return <PublicSection eyebrow="Studio life"><h2 className="mb-3 text-lg font-semibold">{config.heading}</h2><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{config.images.map((image) => <img key={image} src={image} alt="Studio gallery" className="aspect-square w-full rounded-(--profile-button-radius) object-cover shadow-sm" loading="lazy" />)}</div></PublicSection>;
  if (block.type === 'video') {
    const rawUrl = config.videoUrl || '';
    const embedUrl = toEmbedUrl(rawUrl);
    const isChannel = isYouTubeChannel(rawUrl);

    return (
      <PublicSection eyebrow="Watch">
        <h2 className="mb-3 text-lg font-semibold">{config.heading}</h2>
        <div
          className="overflow-hidden rounded-(--profile-button-radius) shadow-[0_10px_30px_rgb(23_42_58/7%)]"
          style={{ background: 'color-mix(in srgb, var(--profile-fg) 8%, transparent)' }}
        >
          {isChannel ? (
            <a
              href={rawUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex aspect-video w-full flex-col items-center justify-center gap-3 p-6 text-center transition-all hover:opacity-90 group"
              style={{ background: 'color-mix(in srgb, var(--profile-accent) 15%, var(--profile-bg))' }}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg group-hover:scale-105 transition-transform">
                <svg className="h-7 w-7 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-600/15 px-3 py-0.5 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
                  YouTube Channel
                </span>
                <p className="font-semibold text-base">
                  {config.heading || 'Watch on YouTube'}
                </p>
                <p className="text-xs opacity-75 truncate max-w-xs mt-0.5">
                  {rawUrl}
                </p>
              </div>
              <span className="text-xs font-semibold underline underline-offset-4">
                Visit Channel on YouTube ↗
              </span>
            </a>
          ) : (
            <div className="aspect-video w-full bg-black/10 dark:bg-white/10">
              {embedUrl ? (
                <iframe
                  className="h-full w-full border-0"
                  src={embedUrl}
                  title={config.heading || 'Video'}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs opacity-50">
                  Video link not configured
                </div>
              )}
            </div>
          )}
          {config.caption && (
            <p className="flex items-center gap-2 p-3 text-sm opacity-75">
              <Play size={14} /> {config.caption}
            </p>
          )}
        </div>
      </PublicSection>
    );
  }
  if (block.type === 'testimonial') return <PublicSection eyebrow="Kind words"><figure className="rounded-(--profile-button-radius) p-6 text-center shadow-[0_10px_30px_rgb(23_42_58/5%)]" style={{ background: 'color-mix(in srgb, var(--profile-accent) 8%, var(--profile-bg))' }}><blockquote className="text-lg leading-7">“{config.quote}”</blockquote><figcaption className="mt-4 text-sm opacity-65">{config.name} · {config.role}</figcaption></figure></PublicSection>;
  if (block.type === 'event') return <PublicSection eyebrow="FAQ"><h2 className="mb-3 text-lg font-semibold">{config.heading}</h2><div className="flex flex-col gap-2">{config.items.map((item) => <details key={item.question} className="group rounded-(--profile-button-radius) border p-4 transition-colors open:bg-white/40" style={{ borderColor: 'color-mix(in srgb, var(--profile-fg) 14%, transparent)' }}><summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">{item.question}<ChevronDown size={16} className="transition-transform group-open:rotate-180" /></summary><p className="pt-3 text-sm leading-6 opacity-75">{item.answer}</p></details>)}</div></PublicSection>;
  if (block.type === 'contact_form') return <PublicSection eyebrow="Contact"><h2 className="mb-3 text-lg font-semibold">{config.heading}</h2><LeadForm config={config} onSubmit={onLead} /></PublicSection>;
  if (block.type === 'booking') return <PublicSection id="booking" eyebrow="Work together"><div className="rounded-(--profile-button-radius) p-5 shadow-[0_10px_30px_rgb(23_42_58/7%)]" style={{ background: 'color-mix(in srgb, var(--profile-accent) 12%, var(--profile-bg))' }}><div className="flex items-start gap-3"><CalendarDays className="mt-1 shrink-0" /><div><h2 className="text-lg font-semibold">{config.heading}</h2><p className="mt-1 text-sm opacity-75">{config.description}</p><div className="mt-4"><ProfileLinkButton link={{ title: config.buttonLabel, url: config.url, isFeatured: true }} onClick={() => onTrack('booking', block._id)} /></div></div></div></div></PublicSection>;
  return null;
}

function ProfileQrCard({ profile }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  const slug = profile.slug || '';
  const displayName = profile.displayName || slug;

  // Fully-qualified URL so phone cameras scanning it directly open the profile
  const fullProfileUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/${slug}`
    : `/${slug}`;

  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      setCanShare(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!slug) return;

    QRCode.toDataURL(fullProfileUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.warn('QR code generation error:', err);
      });

    return () => {
      active = false;
    };
  }, [fullProfileUrl, slug]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullProfileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard copy error:', err);
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const anchor = document.createElement('a');
    anchor.href = qrDataUrl;
    anchor.download = `${slug}-profile-qr.png`;
    anchor.click();
  };

  const handleShare = async () => {
    if (canShare) {
      try {
        await navigator.share({
          title: `${displayName}'s Profile`,
          text: `Check out ${displayName}'s profile and links on Link Tree:`,
          url: fullProfileUrl,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <PublicSection eyebrow="Scan & Connect">
      <div
        className="group relative flex w-full flex-col items-center gap-4 rounded-(--profile-button-radius) border p-6 text-center shadow-[0_12px_32px_rgb(23_42_58/5%)] transition-all"
        style={{
          borderColor: 'color-mix(in srgb, var(--profile-fg) 14%, transparent)',
          background: 'color-mix(in srgb, var(--profile-bg) 85%, white)',
        }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] opacity-80">
          <QrCode size={16} style={{ color: 'var(--profile-accent)' }} />
          <span>Profile QR Code</span>
        </div>

        {/* High contrast QR card container for reliable scanning in any ambient lighting */}
        <div className="relative rounded-2xl border bg-white p-3 shadow-md transition-transform duration-300 group-hover:scale-[1.02]">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code redirecting to ${displayName}'s profile at /${slug}`}
              className="h-36 w-36 sm:h-40 sm:w-40 object-contain"
              loading="lazy"
            />
          ) : (
            <div className="flex h-36 w-36 sm:h-40 sm:w-40 items-center justify-center text-xs opacity-60">
              Generating QR...
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-semibold leading-tight">
            Scan to view <span className="opacity-90">@{slug}</span>
          </p>
          <p className="max-w-xs text-xs opacity-70">
            Point your camera or QR scanner to open this profile directly on your device.
          </p>
        </div>

        {/* Interactive Action Badges */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          <a
            href={`/${slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-85"
            style={{
              borderColor: 'color-mix(in srgb, var(--profile-fg) 16%, transparent)',
              background: 'color-mix(in srgb, var(--profile-fg) 6%, transparent)',
            }}
          >
            <Globe2 size={13} />
            <span>/{slug}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
            style={{
              borderColor: 'color-mix(in srgb, var(--profile-fg) 16%, transparent)',
              background: 'color-mix(in srgb, var(--profile-fg) 6%, transparent)',
            }}
          >
            {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
            <span>{copied ? 'Copied URL' : 'Copy link'}</span>
          </button>

          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                borderColor: 'color-mix(in srgb, var(--profile-fg) 16%, transparent)',
                background: 'color-mix(in srgb, var(--profile-fg) 6%, transparent)',
              }}
            >
              <Share2 size={13} />
              <span>Share</span>
            </button>
          )}

          {qrDataUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition hover:opacity-85 cursor-pointer"
              style={{
                borderColor: 'color-mix(in srgb, var(--profile-fg) 16%, transparent)',
                background: 'color-mix(in srgb, var(--profile-fg) 6%, transparent)',
              }}
            >
              <Download size={13} />
              <span>Save QR</span>
            </button>
          )}
        </div>
      </div>
    </PublicSection>
  );
}

function PublicProfileContent({ data }) {
  const { layout } = useProfileTheme();
  const [trackedClicks, setTrackedClicks] = useState(0);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const now = useMemo(() => new Date(), []);
  const socials = useMemo(() => getPublicSocials(data), [data]);
  const visibleLinks = useMemo(() => data.links.filter((link) => isLinkActive(link, now)).sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || a.order - b.order), [data.links, now]);
  const activeCtas = data.profile.ctaButtons.filter((cta) => cta.isActive && cta.url);
  const blocks = (data.contentBlocks || []).filter((block) => block.isVisible).sort((a, b) => a.order - b.order);
  const hasProductBlock = blocks.some((block) => block.type === 'product');

  useEffect(() => {
    const common = { profileSlug: data.profile.slug, sessionId: getAnalyticsSessionId(), referrer: document.referrer || null, device: window.innerWidth < 640 ? 'mobile' : 'desktop' };
    void publicApi.recordAnalyticsEvent({ ...common, type: 'page_view' }).catch(() => {});
    data.products.forEach((product) => {
      void publicApi.recordAnalyticsEvent({ ...common, type: 'product_view', productId: product._id }).catch(() => {});
    });
  }, [data.profile.slug, data.products]);

  function trackClick(type, id) {
    setTrackedClicks((count) => count + 1);
    const eventType = type === 'link' ? 'link_click' : type === 'product' ? 'product_click' : type === 'lead' ? 'lead_submitted' : null;
    if (eventType) {
      const payload = { profileSlug: data.profile.slug, type: eventType, sessionId: getAnalyticsSessionId(), referrer: document.referrer || null, device: window.innerWidth < 640 ? 'mobile' : 'desktop' };
      if (type === 'link') payload.linkId = id;
      if (type === 'product') payload.productId = id;
      void publicApi.recordAnalyticsEvent(payload).catch(() => {});
    }
  }

  const resolvedMaxWidth = typeof layout?.maxWidth === 'number' ? `${layout.maxWidth}px` : (layout?.maxWidth || '600px');

  return (
    <div
      className="mx-auto flex min-h-svh w-full max-w-xl flex-col items-center gap-7 px-4 py-6 sm:py-12"
      style={{ maxWidth: resolvedMaxWidth }}
    >
      <div
        className="relative w-full overflow-hidden rounded-2xl border border-black/10 shadow-sm dark:border-white/10"
        style={{
          height: data.profile.media?.coverImageUrl ? '180px' : '72px',
          backgroundImage: data.profile.media?.coverImageUrl
            ? `url(${data.profile.media.coverImageUrl})`
            : 'linear-gradient(135deg, var(--profile-accent), transparent)',
          backgroundSize: 'cover',
          backgroundPosition: `${data.profile.media?.coverImagePosition?.x ?? 50}% ${data.profile.media?.coverImagePosition?.y ?? 50}%`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
        <div
          className="absolute bottom-4 left-5 flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-white shadow-sm backdrop-blur-md"
          style={{ background: 'rgba(0, 0, 0, 0.45)' }}
        >
          <BriefcaseBusiness size={13} /> Open to meaningful work
        </div>
      </div>
      <Avatar className="-mt-16 h-24 w-24 border-4 shadow-lg ring-2 ring-black/5" style={{ borderColor: 'var(--profile-bg)' }}>
        <AvatarImage src={data.profile.media?.profilePhotoUrl} alt={data.profile.displayName} style={{ objectPosition: `${data.profile.media?.profilePhotoPosition?.x ?? 50}% ${data.profile.media?.profilePhotoPosition?.y ?? 50}%` }} />
        <AvatarFallback>{data.profile.displayName?.slice(0, 2).toUpperCase() ?? '?'}</AvatarFallback>
      </Avatar>
      <div className="-mt-3 flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight" style={{ fontFamily: 'var(--profile-heading-font)' }}>
          {data.profile.displayName}
          {data.profile.isVerified && <Badge className="ml-2 align-middle" variant="secondary">Verified</Badge>}
        </h1>
        {data.profile.bio && <p className="max-w-xl text-sm leading-6 opacity-80">{data.profile.bio}</p>}
        {data.profile.contact?.location && (
          <p className="flex items-center gap-1 text-xs opacity-70">
            <MapPin size={13} /> {data.profile.contact.location}
          </p>
        )}
        <div className="mt-1 flex items-center gap-2 text-xs opacity-55">
          <span>{visibleLinks.length} links</span>
          <span>·</span>
          <span>{data.products.length} {data.products.length === 1 ? 'product' : 'products'}</span>
        </div>
      </div>
    <SocialBar socials={socials} onTrack={trackClick} />
    <div className="flex w-full flex-col gap-3">{activeCtas.map((cta) => <ProfileLinkButton key={cta.order} link={{ title: cta.label, url: cta.url, isFeatured: cta.order === 0 }} onClick={() => trackClick('cta', cta.order)} />)}</div>
    {visibleLinks.length > 0 && <PublicSection eyebrow="Published links"><div className="flex w-full flex-col gap-3">{visibleLinks.map((link) => <ProfileLinkButton key={link._id} link={link} onClick={() => trackClick('link', link._id)} />)}</div></PublicSection>}
    <div className="flex w-full flex-col gap-8">{blocks.map((block) => <ContentBlock key={block._id} block={block} products={data.products} profileSlug={data.profile.slug} onTrack={trackClick} onLead={() => { setLeadSubmitted(true); trackClick('lead', block._id); }} />)}{data.products.length > 0 && !hasProductBlock && <ContentBlock block={{ _id: 'fetched-products', type: 'product', order: blocks.length, isVisible: true, config: { heading: 'Products' } }} products={data.products} profileSlug={data.profile.slug} onTrack={trackClick} onLead={() => {}} />}</div>
    
    {/* QR code at bottom side for every profile redirecting to /username */}
    <ProfileQrCard profile={data.profile} />

    <p className="sr-only" aria-live="polite">{trackedClicks} interactions tracked in this session. {leadSubmitted ? 'Your message was received.' : ''}</p>
    <footer className="pt-2 text-center text-xs opacity-55">Made with Link Tree</footer>
    </div>
  );
}

function PublicProfileState({ children }) {
  return <div className="flex min-h-svh items-center justify-center px-6 text-center"><div className="max-w-md">{children}</div></div>;
}

/** linktree.bio/:slug — loads the published profile and its public content from the API. */
export default function PublicProfilePage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setData(null);
    setError('');

    Promise.all([publicApi.getProfileBySlug(slug), publicApi.getProductsBySlug(slug)])
      .then(([profileResponse, products]) => {
        if (!isCurrent) return;
        setData({ ...profileResponse, products });
      })
      .catch((requestError) => {
        if (!isCurrent) return;
        setError(requestError.status === 404 ? 'This profile does not exist or has not been published yet.' : 'Unable to load this profile right now.');
      });

    return () => {
      isCurrent = false;
    };
  }, [slug]);

  if (error) return <PublicProfileState><h1 className="text-xl font-semibold">Profile unavailable</h1><p className="mt-2 text-sm text-muted-foreground">{error}</p></PublicProfileState>;
  if (!data) return <PublicProfileState><p className="text-sm text-muted-foreground">Loading profile...</p></PublicProfileState>;

  return <ProfileThemeProvider theme={data.theme} themeOverrides={data.profile.themeOverrides || null} className="min-h-svh w-full"><PublicProfileContent data={data} /></ProfileThemeProvider>;
}


