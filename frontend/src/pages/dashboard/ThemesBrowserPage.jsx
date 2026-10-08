import { useEffect, useMemo, useState } from 'react';
import { Check, Crown, Eye, Globe2, LockKeyhole, MapPinned, Palette, Search, Sparkles, WandSparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ProfileThemeProvider } from '@/theme/ThemeProvider';
import { ProfileLinkButton } from '@/components/ui/shared/ProfileLinkButton';
import api from '@/services/api';

const CATEGORIES = [{ value: 'india', label: 'India', icon: MapPinned }, { value: 'global', label: 'Global', icon: Globe2 }];
const PREVIEW_LINKS = [{ _id: 'preview-1', title: 'Featured link', url: '#', isFeatured: true }, { _id: 'preview-2', title: 'Explore the latest work', url: '#' }, { _id: 'preview-3', title: 'Book a conversation', url: '#' }];

const MOCK_THEMES = [
  // --- INDIA REGION ---
  {
    _id: 'theme-monsoon',
    name: 'Monsoon Studio',
    slug: 'monsoon-studio',
    category: 'india',
    subCategory: 'Creator',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=600&q=80',
    usageCount: 284,
    settings: {
      background: { type: 'gradient', color: '#e8f3f1', gradient: 'linear-gradient(145deg, #d9f0ed, #f6efe3)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#183c3b' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#166b67', textColor: '#ffffff', border: 'none' },
      accentColor: '#166b67',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    _id: 'theme-jaipur',
    name: 'Jaipur Terracotta',
    slug: 'jaipur-terracotta',
    category: 'india',
    subCategory: 'Artisan',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=600&q=80',
    usageCount: 312,
    settings: {
      background: { type: 'gradient', color: '#fbf3e8', gradient: 'linear-gradient(145deg, #fdf6ee, #f7d6be)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#3d2419' },
      buttonStyle: { shape: 'pill', backgroundColor: '#bd6c3b', textColor: '#ffffff', border: 'none' },
      accentColor: '#bd6c3b',
      layout: { maxWidth: 600, spacing: 'spacious' },
      animations: { pageEnter: 'slide-up', buttonHover: 'scale', speedMs: 240 },
    },
  },
  {
    _id: 'theme-varanasi',
    name: 'Varanasi Silk',
    slug: 'varanasi-silk',
    category: 'india',
    subCategory: 'Festive',
    tier: 'premium',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    usageCount: 195,
    settings: {
      background: { type: 'gradient', color: '#1a0b2e', gradient: 'linear-gradient(140deg, #1f0b2e 0%, #2e1047 50%, #0c2b33 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#fdf0d5' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#00b4d8', textColor: '#0f172a', border: 'none' },
      accentColor: '#00b4d8',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    _id: 'theme-himalayan',
    name: 'Himalayan Mist',
    slug: 'himalayan-mist',
    category: 'india',
    subCategory: 'Nature',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    usageCount: 228,
    settings: {
      background: { type: 'gradient', color: '#f4f7f4', gradient: 'linear-gradient(150deg, #f4f7f4 0%, #e1ebe2 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#193322' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#20402c', textColor: '#ffffff', border: 'none' },
      accentColor: '#20402c',
      layout: { maxWidth: 560, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },

  // --- GLOBAL REGION ---
  {
    _id: 'theme-cyberpunk',
    name: 'Cyberpunk Neon',
    slug: 'cyberpunk-neon',
    category: 'global',
    subCategory: 'Tech',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=600&q=80',
    usageCount: 420,
    settings: {
      background: { type: 'gradient', color: '#090a0f', gradient: 'linear-gradient(135deg, #090a0f 0%, #150d2a 50%, #0d1b2a 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#f8fafc' },
      buttonStyle: { shape: 'pill', backgroundColor: '#06b6d4', textColor: '#090a0f', border: 'none' },
      accentColor: '#06b6d4',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
  {
    _id: 'theme-obsidian-gold',
    name: 'Obsidian & Gold',
    slug: 'obsidian-gold',
    category: 'global',
    subCategory: 'Luxury',
    tier: 'premium',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    usageCount: 388,
    settings: {
      background: { type: 'gradient', color: '#0d0f12', gradient: 'linear-gradient(180deg, #0a0b0d 0%, #17191e 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#f5eedc' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#d4af37', textColor: '#111315', border: 'none' },
      accentColor: '#d4af37',
      layout: { maxWidth: 600, spacing: 'spacious' },
      animations: { pageEnter: 'fade', buttonHover: 'scale', speedMs: 240 },
    },
  },
  {
    _id: 'theme-sunset',
    name: 'Sunset Boulevard',
    slug: 'sunset-boulevard',
    category: 'global',
    subCategory: 'Lifestyle',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    usageCount: 462,
    settings: {
      background: { type: 'gradient', color: '#ff9a9e', gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #a1c4fd 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#2d1537' },
      buttonStyle: { shape: 'pill', backgroundColor: '#2d1537', textColor: '#ffffff', border: 'none' },
      accentColor: '#ff6b8b',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 220 },
    },
  },
  {
    _id: 'theme-matcha',
    name: 'Matcha & Sage',
    slug: 'matcha-sage',
    category: 'global',
    subCategory: 'Wellness',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    usageCount: 295,
    settings: {
      background: { type: 'gradient', color: '#0f241d', gradient: 'linear-gradient(160deg, #0f241d 0%, #1a382e 60%, #0c1a15 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#e8f5e9' },
      buttonStyle: { shape: 'pill', backgroundColor: '#40916c', textColor: '#ffffff', border: 'none' },
      accentColor: '#52b788',
      layout: { maxWidth: 580, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
  {
    _id: 'theme-coastline',
    name: 'Coastline Notes',
    slug: 'coastline-notes',
    category: 'global',
    subCategory: 'Minimal',
    tier: 'free',
    status: 'published',
    isFeatured: false,
    thumbnailUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80',
    usageCount: 512,
    settings: {
      background: { type: 'solid', color: '#f3f7f7' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Inter', sans-serif", textColor: '#17252a' },
      buttonStyle: { shape: 'rounded', backgroundColor: '#17252a', textColor: '#ffffff', border: 'none' },
      accentColor: '#17252a',
      layout: { maxWidth: 620, spacing: 'compact' },
      animations: { pageEnter: 'fade', buttonHover: 'scale', speedMs: 180 },
    },
  },
  {
    _id: 'theme-lavender',
    name: 'Aesthetic Lavender',
    slug: 'aesthetic-lavender',
    category: 'global',
    subCategory: 'Beauty',
    tier: 'free',
    status: 'published',
    isFeatured: true,
    thumbnailUrl: 'https://images.unsplash.com/photo-1528722828814-77b9b83aafb2?auto=format&fit=crop&w=600&q=80',
    usageCount: 341,
    settings: {
      background: { type: 'gradient', color: '#f3e8ff', gradient: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 50%, #fce7f3 100%)' },
      typography: { fontFamily: "'Inter', sans-serif", headingFontFamily: "'Playfair Display', serif", textColor: '#3b185f' },
      buttonStyle: { shape: 'pill', backgroundColor: '#7c3aed', textColor: '#ffffff', border: 'none' },
      accentColor: '#7c3aed',
      layout: { maxWidth: 560, spacing: 'comfortable' },
      animations: { pageEnter: 'fade', buttonHover: 'lift', speedMs: 200 },
    },
  },
];

function ThemePreview({ theme, compact = false }) {
  return (
    <ProfileThemeProvider theme={theme} themeOverrides={null} className={`flex min-h-full justify-center ${compact ? 'p-4' : 'p-8 sm:p-12'}`}>
      <div className={`flex w-full flex-col items-center text-center ${compact ? 'max-w-[170px] gap-2' : 'max-w-xs gap-4'}`}>
        <div className={`overflow-hidden rounded-full bg-black/10 ${compact ? 'h-12 w-12' : 'h-20 w-20'}`}>
          {theme.thumbnailUrl && <img src={theme.thumbnailUrl} alt="" className="h-full w-full object-cover" />}
        </div>
        <div>
          <p className={`${compact ? 'text-xs' : 'text-sm'} font-semibold`} style={{ fontFamily: 'var(--profile-heading-font)' }}>Your profile</p>
          {!compact && <p className="mt-1 text-xs opacity-70">A live preview of {theme.name}</p>}
        </div>
        <div className="flex w-full flex-col gap-2">
          {PREVIEW_LINKS.slice(0, compact ? 2 : 3).map((link) => <ProfileLinkButton key={link._id} link={link} />)}
        </div>
      </div>
    </ProfileThemeProvider>
  );
}

function ThemeCard({ theme, isCurrent, hasPremiumAccess, onPreview, onApply }) {
  const locked = theme.tier === 'premium' && !hasPremiumAccess;
  return (
    <article className={`group overflow-hidden rounded-xl border bg-card transition-all ${isCurrent ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50 hover:shadow-lg'}`}>
      <div className="relative aspect-[1.35] overflow-hidden bg-muted">
        <ThemePreview theme={theme} compact />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {theme.isFeatured && <Badge className="gap-1 bg-white/90 text-slate-800 hover:bg-white"><Sparkles size={11} /> Featured</Badge>}
          {theme.tier === 'premium' && <Badge className="gap-1 bg-amber-100 text-amber-800 hover:bg-amber-100"><Crown size={11} /> Premium</Badge>}
        </div>
        {locked && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45 text-white">
            <div className="flex flex-col items-center gap-2 text-center">
              <LockKeyhole size={22} />
              <span className="text-xs font-semibold">Premium theme</span>
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{theme.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{theme.subCategory} · {theme.category === 'india' ? 'India' : 'Global'}</p>
          </div>
          {isCurrent && <Badge variant="secondary" className="shrink-0 gap-1"><Check size={12} /> Current</Badge>}
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button size="sm" variant="outline" onClick={() => onPreview(theme)}><Eye /> Preview</Button>
          {locked ? (
            <Button size="sm" onClick={() => onApply(theme)}><Crown /> Upgrade to unlock</Button>
          ) : (
            <Button size="sm" variant={isCurrent ? 'secondary' : 'default'} onClick={() => onApply(theme)} disabled={isCurrent}>
              {isCurrent ? 'Applied' : 'Apply theme'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

/** /dashboard/themes — Theme library browser: preview and apply India and Global themes. */
export default function ThemesBrowserPage() {
  const [allThemes, setAllThemes] = useState(MOCK_THEMES);
  const [category, setCategory] = useState('india');
  const [tier, setTier] = useState('all');
  const [subCategory, setSubCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [currentThemeSlug, setCurrentThemeSlug] = useState('monsoon-studio');
  const [notice, setNotice] = useState('');
  const [isUsingMock, setIsUsingMock] = useState(false);
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadThemes() {
      try {
        const [themesData, profileData] = await Promise.all([
          api.themes.getPublishedThemes(),
          api.profile.getProfile().catch(() => null),
        ]);
        if (!isCurrent) return;

        if (Array.isArray(themesData) && themesData.length > 0) {
          const dbSlugMap = new Map(themesData.map((t) => [t.slug, t]));
          const merged = themesData.map((theme) => {
            const mock = MOCK_THEMES.find((m) => m.slug === theme.slug);
            return {
              ...mock,
              ...theme,
              settings: {
                ...(mock?.settings || {}),
                ...(theme.settings || {}),
              },
            };
          });

          MOCK_THEMES.forEach((mock) => {
            if (!dbSlugMap.has(mock.slug)) {
              merged.push(mock);
            }
          });

          setAllThemes(merged);
          setIsUsingMock(false);
        } else {
          setAllThemes(MOCK_THEMES);
          setIsUsingMock(true);
        }

        if (profileData?.profile) {
          const tier = profileData.profile.owner?.subscription?.tier || profileData.profile.subscription?.tier || 'free';
          setHasPremiumAccess(['premium', 'business', 'enterprise'].includes(tier));
          if (profileData.profile.appliedTheme?.slug) {
            setCurrentThemeSlug(profileData.profile.appliedTheme.slug);
          }
        }
      } catch {
        if (!isCurrent) return;
        setAllThemes(MOCK_THEMES);
        setIsUsingMock(true);
      }
    }

    loadThemes();
    return () => {
      isCurrent = false;
    };
  }, []);

  const subCategories = useMemo(
    () => [...new Set(allThemes.filter((theme) => theme.category === category).map((theme) => theme.subCategory))],
    [allThemes, category]
  );

  const themes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allThemes.filter((theme) => {
      const matchCategory = theme.category === category;
      const matchStatus = !theme.status || theme.status === 'published';
      const matchTier = tier === 'all' || theme.tier === tier;
      const matchSub = subCategory === 'all' || theme.subCategory === subCategory;
      const matchQuery = !query || [theme.name, theme.subCategory, theme.slug].join(' ').toLowerCase().includes(query);
      return matchCategory && matchStatus && matchTier && matchSub && matchQuery;
    });
  }, [allThemes, category, search, subCategory, tier]);

  function changeCategory(value) {
    setCategory(value);
    setSubCategory('all');
  }

  async function applyTheme(theme) {
    if (theme.tier === 'premium' && !hasPremiumAccess) {
      setNotice('Premium access is required for this theme.');
      window.setTimeout(() => setNotice(''), 3000);
      return;
    }

    if (!isUsingMock && theme._id && !theme._id.startsWith('theme-')) {
      try {
        await api.profile.updateProfile({ appliedTheme: theme._id });
      } catch (err) {
        console.warn('Backend apply theme error, applied locally:', err);
      }
    }

    setCurrentThemeSlug(theme.slug);
    setSelectedTheme(null);
    setNotice(`${theme.name} is now your current theme.`);
    window.setTimeout(() => setNotice(''), 3000);
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Marketplace</p>
            {isUsingMock && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-dashed">
                Mock / Offline Mode
              </Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Theme library</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Find a visual starting point for your public profile, then make it yours.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground">
          <WandSparkles size={15} className="text-primary" /> Free plan preview
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <Check size={16} /> {notice}
        </div>
      )}

      <Card>
        <CardHeader className="gap-4 pb-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <Button key={item.value} variant={category === item.value ? 'default' : 'outline'} onClick={() => changeCategory(item.value)}>
                  <Icon /> {item.label}
                </Button>
              );
            })}
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search themes" className="pl-9" />
            </div>
            <select aria-label="Filter by category" value={subCategory} onChange={(event) => setSubCategory(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="all">All categories</option>
              {subCategories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <select aria-label="Filter by tier" value={tier} onChange={(event) => setTier(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="all">All tiers</option>
              <option value="free">Free themes</option>
              <option value="premium">Premium themes</option>
            </select>
          </div>
        </CardHeader>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">{category === 'india' ? 'India collection' : 'Global collection'}</h2>
          <p className="text-sm text-muted-foreground">{themes.length} published theme{themes.length === 1 ? '' : 's'} available</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Palette size={15} /> {hasPremiumAccess ? 'Premium access enabled' : 'Free plan access'}
        </div>
      </div>

      {themes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <Search className="text-muted-foreground" />
            <h3 className="font-semibold">No themes found</h3>
            <p className="text-sm text-muted-foreground">Try another search or filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {themes.map((theme) => (
            <ThemeCard
              key={theme._id}
              theme={theme}
              isCurrent={currentThemeSlug === theme.slug}
              hasPremiumAccess={hasPremiumAccess}
              onPreview={setSelectedTheme}
              onApply={applyTheme}
            />
          ))}
        </div>
      )}

      <Dialog open={Boolean(selectedTheme)} onOpenChange={(open) => !open && setSelectedTheme(null)}>
        <DialogContent className="top-1/2 max-h-[72dvh] w-[calc(100%-2rem)] -translate-y-1/2 overflow-y-auto overscroll-contain p-4 sm:top-1/2 sm:max-h-[90dvh] sm:w-full sm:max-w-2xl sm:-translate-y-1/2 sm:p-6">
          <DialogHeader>
            <DialogTitle>{selectedTheme?.name}</DialogTitle>
            <DialogDescription>{selectedTheme?.subCategory} · {selectedTheme?.tier === 'premium' ? 'Premium theme' : 'Free theme'} · Live settings preview</DialogDescription>
          </DialogHeader>
          {selectedTheme && (
            <div className="overflow-hidden rounded-xl border">
              <ThemePreview theme={selectedTheme} compact />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTheme(null)}>Close</Button>
            <Button onClick={() => applyTheme(selectedTheme)} disabled={selectedTheme?.tier === 'premium' && !hasPremiumAccess}>
              {selectedTheme?.tier === 'premium' && !hasPremiumAccess ? 'Upgrade to unlock' : currentThemeSlug === selectedTheme?.slug ? 'Applied' : 'Apply theme'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
