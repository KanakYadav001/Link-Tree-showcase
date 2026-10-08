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
import { Skeleton } from '@/components/ui/skeleton';

const CATEGORIES = [{ value: 'india', label: 'India', icon: MapPinned }, { value: 'global', label: 'Global', icon: Globe2 }];
const PREVIEW_LINKS = [{ _id: 'preview-1', title: 'Featured link', url: '#', isFeatured: true }, { _id: 'preview-2', title: 'Explore the latest work', url: '#' }, { _id: 'preview-3', title: 'Book a conversation', url: '#' }];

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
  const [allThemes, setAllThemes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState('india');
  const [tier, setTier] = useState('all');
  const [subCategory, setSubCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [currentThemeSlug, setCurrentThemeSlug] = useState('monsoon-studio');
  const [notice, setNotice] = useState('');
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function loadThemes() {
      setIsLoading(true);
      try {
        const [themesData, profileData] = await Promise.all([
          api.themes.getPublishedThemes(),
          api.profile.getProfile().catch(() => null),
        ]);
        if (!isCurrent) return;

        const list = Array.isArray(themesData) ? themesData : (themesData?.themes || []);
        setAllThemes(list);

        if (profileData?.profile) {
          const tier = profileData.profile.owner?.subscription?.tier || profileData.profile.subscription?.tier || 'free';
          setHasPremiumAccess(['premium', 'business', 'enterprise'].includes(tier));
          if (profileData.profile.appliedTheme?.slug) {
            setCurrentThemeSlug(profileData.profile.appliedTheme.slug);
          }
        }
      } catch {
        if (!isCurrent) return;
        setAllThemes([]);
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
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

    if (theme._id) {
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

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border bg-card p-4 space-y-4">
              <Skeleton className="aspect-[1.35] w-full rounded-lg" />
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <Skeleton className="h-8 w-20 rounded-md" />
                <Skeleton className="h-8 w-24 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : themes.length === 0 ? (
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
