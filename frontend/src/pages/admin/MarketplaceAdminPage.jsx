import { useEffect, useState } from 'react';
import { Check, CircleAlert, Globe2, Layers3, Pencil, Plus, Rocket, Tag, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import api from '@/services/api';

const DEFAULT_CATEGORY_SEEDS = [
  { id: 'cat-editorial', name: 'Editorial', description: 'Story-led layouts for writers and publishers.' },
  { id: 'cat-business', name: 'Business', description: 'Clear, conversion-focused systems for teams.' },
  { id: 'cat-lifestyle', name: 'Lifestyle', description: 'Image-forward themes for makers and creators.' },
  { id: 'cat-seasonal', name: 'Seasonal', description: 'Limited collections for timely campaigns.' },
];

function validationState(bundle) {
  const checks = [...(bundle.validation || [])];
  if (checks[1]) checks[1] = { label: `${bundle.currency} pricing`, ok: Number(bundle.price) > 0 };
  if (checks[2]) checks[2] = { label: 'Regional availability', ok: bundle.availability };
  return checks;
}

/** /admin/marketplace — Theme marketplace management: theme bundles, regional pricing, and categories. */
export default function MarketplaceAdminPage() {
  const [categories, setCategories] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryDialog, setCategoryDialog] = useState(null);
  const [publishTarget, setPublishTarget] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);

    Promise.all([
      api.themes.getPublishedThemes().catch(() => []),
      api.admin.getPendingThemesQueue().catch(() => []),
      api.admin.getPlans().catch(() => []),
    ])
      .then(([publishedThemes, pendingThemes, plansData]) => {
        if (!isCurrent) return;

        const pubList = Array.isArray(publishedThemes) ? publishedThemes : [];
        const pendList = Array.isArray(pendingThemes) ? pendingThemes : [];
        const plans = Array.isArray(plansData) ? plansData : (plansData?.plans || []);

        // Aggregate category stats dynamically from live themes
        const catMap = new Map();
        DEFAULT_CATEGORY_SEEDS.forEach((seed) => {
          catMap.set(seed.name.toLowerCase(), {
            ...seed,
            themes: 0,
            published: 0,
            status: 'Active',
          });
        });

        // Tally published themes
        pubList.forEach((theme) => {
          const catKey = (theme.subCategory || theme.category || 'Lifestyle').toLowerCase();
          if (catMap.has(catKey)) {
            const entry = catMap.get(catKey);
            entry.published += 1;
            entry.themes += 1;
          } else {
            catMap.set(catKey, {
              id: `cat-${theme.category || 'custom'}-${theme._id || Date.now()}`,
              name: theme.subCategory || (theme.category === 'india' ? 'India' : 'Global'),
              description: `Theme collection for ${theme.subCategory || theme.category}`,
              themes: 1,
              published: 1,
              status: 'Active',
            });
          }
        });

        // Tally pending themes
        pendList.forEach((theme) => {
          const catKey = (theme.subCategory || theme.category || 'Lifestyle').toLowerCase();
          if (catMap.has(catKey)) {
            const entry = catMap.get(catKey);
            entry.themes += 1;
          }
        });

        setCategories(Array.from(catMap.values()));

        // Aggregate live regional bundles from plans and theme inventory
        const indiaPlan = plans.find((p) => p.region === 'IN' || p.tier === 'premium');
        const globalPlan = plans.find((p) => p.region === 'global' || p.tier === 'business');

        const inrPrice = indiaPlan?.billingOptions?.find((b) => b.currency === 'INR')?.price || '799';
        const usdPrice = globalPlan?.billingOptions?.find((b) => b.currency === 'USD')?.price || '12';

        const indiaThemesCount = pubList.filter((t) => t.category === 'india').length;
        const globalThemesCount = pubList.length;

        setBundles([
          {
            id: 'bundle-india',
            name: 'India Pack',
            region: 'India',
            description: 'Regional collection with INR pricing and local creator picks.',
            price: String(inrPrice),
            currency: 'INR',
            availability: true,
            promotion: true,
            promoLabel: 'Special launch offer',
            promoDiscount: '20',
            status: 'Published',
            updatedAt: 'Live',
            validation: [
              { label: 'Theme assets', ok: indiaThemesCount > 0 || pubList.length > 0 },
              { label: 'INR pricing', ok: Number(inrPrice) > 0 },
              { label: 'Regional availability', ok: true },
            ],
          },
          {
            id: 'bundle-global',
            name: 'Global Bundle',
            region: 'Global',
            description: 'Curated collection available to creators in every supported market.',
            price: String(usdPrice),
            currency: 'USD',
            availability: true,
            promotion: false,
            promoLabel: '',
            promoDiscount: '0',
            status: 'Published',
            updatedAt: 'Live',
            validation: [
              { label: 'Theme assets', ok: globalThemesCount > 0 },
              { label: 'USD pricing', ok: Number(usdPrice) > 0 },
              { label: 'Regional availability', ok: true },
            ],
          },
        ]);
      })
      .catch((err) => {
        console.warn('Error loading marketplace data:', err);
        if (isCurrent) {
          setCategories(DEFAULT_CATEGORY_SEEDS.map((s) => ({ ...s, themes: 0, published: 0, status: 'Active' })));
          setBundles([]);
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => { isCurrent = false; };
  }, []);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3000);
  }

  function updateBundle(id, changes) {
    setBundles((current) => current.map((bundle) => bundle.id === id ? { ...bundle, ...changes, updatedAt: 'Just now' } : bundle));
  }

  function confirmPublish() {
    if (!publishTarget) return;
    const nextStatus = publishTarget.status === 'Published' ? 'Unpublished' : 'Published';
    updateBundle(publishTarget.id, { status: nextStatus });
    showNotice(`${publishTarget.name} is now ${nextStatus.toLowerCase()}.`);
    setPublishTarget(null);
  }

  function saveCategory(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    const description = String(form.get('description')).trim();
    if (!name || !description) return;
    if (categoryDialog.mode === 'edit') {
      setCategories((current) => current.map((category) => category.id === categoryDialog.category.id ? { ...category, name, description } : category));
      showNotice('Category updated.');
    } else {
      setCategories((current) => [...current, { id: `cat-${Date.now()}`, name, description, themes: 0, published: 0, status: 'Active' }]);
      showNotice('Category created.');
    }
    setCategoryDialog(null);
  }

  const totalPublished = categories.reduce((sum, category) => sum + (category.published || 0), 0);
  const liveBundlesCount = bundles.filter((bundle) => bundle.status === 'Published').length;

  return (
    <div className="min-w-0 space-y-6 overflow-hidden">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Super Admin / Marketplace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Theme marketplace</h1>
          <p className="mt-1 text-sm text-muted-foreground">Organize theme collections and control how regional bundles reach creators.</p>
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          {isLoading ? (
            <Skeleton className="h-5 w-48" />
          ) : (
            <>
              <span><strong className="text-foreground">{totalPublished}</strong> published themes</span>
              <span><strong className="text-foreground">{liveBundlesCount}</strong> live bundles</span>
            </>
          )}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <Check className="h-4 w-4" />{notice}
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between border-b pb-4">
          <div>
            <CardTitle className="text-base">Theme categories</CardTitle>
            <CardDescription className="mt-1">Group themes into storefront collections before bundling them.</CardDescription>
          </div>
          <Button size="sm" onClick={() => setCategoryDialog({ mode: 'add', category: { name: '', description: '' } })}>
            <Plus />Add category
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex min-w-0 items-start justify-between gap-3 rounded-lg border p-4">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-12 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-36" />
                </div>
              </div>
            ))
          ) : categories.length === 0 ? (
            <div className="col-span-2 py-8 text-center text-sm text-muted-foreground">
              No categories configured yet.
            </div>
          ) : (
            categories.map((category) => (
              <div key={category.id} className="flex min-w-0 items-start justify-between gap-3 rounded-lg border p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium">{category.name}</h2>
                    <Badge variant={category.status === 'Active' ? 'success' : 'warning'}>{category.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {category.published} published · {Math.max(0, category.themes - category.published)} in review
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setCategoryDialog({ mode: 'edit', category })} aria-label={`Edit ${category.name} category`}>
                  <Pencil />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Regional bundles</h2>
          <p className="mt-1 text-sm text-muted-foreground">Configure pricing, availability, promotions, and publishing state.</p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Globe2 className="h-3.5 w-3.5" />Regional pricing
        </Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="min-w-0 overflow-hidden">
              <CardHeader className="border-b pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg" />
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-3 w-48" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardHeader>
              <CardContent className="space-y-5 p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </CardContent>
            </Card>
          ))
        ) : bundles.length === 0 ? (
          <div className="col-span-2 py-8 text-center text-sm text-muted-foreground">
            No regional bundles created yet.
          </div>
        ) : (
          bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} onUpdate={updateBundle} onPublish={() => setPublishTarget(bundle)} />
          ))
        )}
      </div>

      <Dialog open={Boolean(categoryDialog)} onOpenChange={(open) => !open && setCategoryDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{categoryDialog?.mode === 'edit' ? 'Edit category' : 'Add theme category'}</DialogTitle>
            <DialogDescription>Categories organize themes in the marketplace and bundle editor.</DialogDescription>
          </DialogHeader>
          <form id="category-form" onSubmit={saveCategory} className="grid gap-4">
            <label className="grid gap-2 text-sm font-medium">
              Category name
              <Input name="name" defaultValue={categoryDialog?.category?.name} placeholder="For example, Wellness" required />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Description
              <Input name="description" defaultValue={categoryDialog?.category?.description} placeholder="Short storefront description" required />
            </label>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCategoryDialog(null)}>Cancel</Button>
            <Button type="submit" form="category-form">Save category</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(publishTarget)} onOpenChange={(open) => !open && setPublishTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{publishTarget?.status === 'Published' ? 'Unpublish bundle?' : 'Publish bundle?'}</DialogTitle>
            <DialogDescription>
              {publishTarget?.status === 'Published'
                ? `${publishTarget?.name} will be removed from the marketplace for new buyers.`
                : `${publishTarget?.name} will become visible to creators in its configured region.`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Confirm the pricing, promotion, and validation checks before changing marketplace visibility.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishTarget(null)}>Cancel</Button>
            <Button variant={publishTarget?.status === 'Published' ? 'destructive' : 'default'} onClick={confirmPublish}>
              {publishTarget?.status === 'Published' ? 'Unpublish bundle' : 'Publish bundle'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BundleCard({ bundle, onUpdate, onPublish }) {
  const checks = validationState(bundle);
  const isValid = checks.every((check) => check.ok);
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="border-b pb-4">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-3">
            <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
              {bundle.region === 'India' ? <Tag className="h-5 w-5" /> : <Globe2 className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">{bundle.name}</CardTitle>
                <Badge variant={bundle.status === 'Published' ? 'success' : 'outline'}>{bundle.status}</Badge>
              </div>
              <CardDescription className="mt-1">{bundle.description}</CardDescription>
            </div>
          </div>
          <Button variant={bundle.status === 'Published' ? 'outline' : 'default'} size="sm" className="w-full shrink-0 sm:w-auto" onClick={onPublish}>
            {bundle.status === 'Published' ? <X /> : <Rocket />}
            {bundle.status === 'Published' ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">
            Region
            <select value={bundle.region} onChange={(event) => onUpdate(bundle.id, { region: event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 font-normal">
              <option>India</option>
              <option>Global</option>
              <option>United States</option>
              <option>Europe</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Price
            <div className="flex">
              <select value={bundle.currency} onChange={(event) => onUpdate(bundle.id, { currency: event.target.value })} className="h-9 rounded-l-md border border-r-0 border-input bg-muted px-2 text-sm">
                <option>INR</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
              <Input value={bundle.price} onChange={(event) => onUpdate(bundle.id, { price: event.target.value })} className="rounded-l-none" inputMode="decimal" aria-label={`${bundle.name} price`} />
            </div>
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div className="flex min-w-0 gap-3">
            <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-sm font-medium">Available in marketplace</p>
              <p className="text-xs text-muted-foreground">Allow creators in this region to discover the bundle.</p>
            </div>
          </div>
          <Switch checked={bundle.availability} onCheckedChange={(availability) => onUpdate(bundle.id, { availability })} aria-label={`Toggle ${bundle.name} availability`} />
        </div>
        <div className="space-y-3 rounded-lg border p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 gap-3">
              <Tag className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Promotion</p>
                <p className="text-xs text-muted-foreground">Show a promotional offer on the bundle card.</p>
              </div>
            </div>
            <Switch checked={bundle.promotion} onCheckedChange={(promotion) => onUpdate(bundle.id, { promotion })} aria-label={`Toggle ${bundle.name} promotion`} />
          </div>
          {bundle.promotion && (
            <div className="grid gap-2 sm:grid-cols-[1fr_100px]">
              <Input value={bundle.promoLabel} onChange={(event) => onUpdate(bundle.id, { promoLabel: event.target.value })} placeholder="Promotion label" aria-label="Promotion label" />
              <div className="relative">
                <Input value={bundle.promoDiscount} onChange={(event) => onUpdate(bundle.id, { promoDiscount: event.target.value })} className="pr-7" inputMode="numeric" aria-label="Promotion discount" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
            </div>
          )}
        </div>
        <div className="border-t pt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Marketplace validation</p>
            <Badge variant={isValid ? 'success' : 'warning'}>{isValid ? 'Ready' : 'Needs review'}</Badge>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {checks.map((check) => (
              <div key={check.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className={`rounded-full p-1 ${check.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {check.ok ? <Check className="h-3 w-3" /> : <CircleAlert className="h-3 w-3" />}
                </span>
                {check.label}
              </div>
            ))}
          </div>
        </div>
        <p className="text-right text-xs text-muted-foreground">Updated {bundle.updatedAt}</p>
      </CardContent>
    </Card>
  );
}
