import { useState } from 'react';
import { Check, CircleAlert, Globe2, Layers3, Pencil, Plus, Rocket, Tag, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const INITIAL_CATEGORIES = [
  { id: 'cat-editorial', name: 'Editorial', description: 'Story-led layouts for writers and publishers.', themes: 18, published: 15, status: 'Active' },
  { id: 'cat-business', name: 'Business', description: 'Clear, conversion-focused systems for teams.', themes: 24, published: 22, status: 'Active' },
  { id: 'cat-lifestyle', name: 'Lifestyle', description: 'Image-forward themes for makers and creators.', themes: 31, published: 28, status: 'Active' },
  { id: 'cat-seasonal', name: 'Seasonal', description: 'Limited collections for timely campaigns.', themes: 9, published: 6, status: 'Draft' },
];

const INITIAL_BUNDLES = [
  { id: 'bundle-india', name: 'India Pack', region: 'India', description: 'Regional collection with INR pricing and local creator picks.', price: '799', currency: 'INR', availability: true, promotion: true, promoLabel: 'Diwali launch offer', promoDiscount: '20', status: 'Published', updatedAt: 'Today, 10:12 AM', validation: [{ label: 'Theme assets', ok: true }, { label: 'INR pricing', ok: true }, { label: 'Regional availability', ok: true }] },
  { id: 'bundle-global', name: 'Global Bundle', region: 'Global', description: 'Curated collection available to creators in every supported market.', price: '12', currency: 'USD', availability: true, promotion: false, promoLabel: '', promoDiscount: '0', status: 'Published', updatedAt: 'Yesterday, 4:18 PM', validation: [{ label: 'Theme assets', ok: true }, { label: 'USD pricing', ok: true }, { label: 'Regional availability', ok: true }] },
];

function validationState(bundle) {
  const checks = [...bundle.validation];
  checks[1] = { label: `${bundle.currency} pricing`, ok: Number(bundle.price) > 0 };
  checks[2] = { label: 'Regional availability', ok: bundle.availability };
  return checks;
}

/** /admin/marketplace — Theme marketplace management: theme bundles, regional pricing, and categories. */
export default function MarketplaceAdminPage() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [bundles, setBundles] = useState(INITIAL_BUNDLES);
  const [categoryDialog, setCategoryDialog] = useState(null);
  const [publishTarget, setPublishTarget] = useState(null);
  const [notice, setNotice] = useState('');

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
      setCategories((current) => [...current, { id: `cat-${Date.now()}`, name, description, themes: 0, published: 0, status: 'Draft' }]);
      showNotice('Category added as a draft.');
    }
    setCategoryDialog(null);
  }

  return <div className="min-w-0 space-y-6 overflow-hidden">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-primary">Super Admin / Marketplace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Theme marketplace</h1><p className="mt-1 text-sm text-muted-foreground">Organize theme collections and control how regional bundles reach creators.</p></div><div className="flex gap-4 text-sm text-muted-foreground"><span><strong className="text-foreground">{categories.reduce((sum, category) => sum + category.published, 0)}</strong> published themes</span><span><strong className="text-foreground">{bundles.filter((bundle) => bundle.status === 'Published').length}</strong> live bundles</span></div></div>
    {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check className="h-4 w-4" />{notice}</div>}
    <Card><CardHeader className="flex-row items-center justify-between border-b pb-4"><div><CardTitle className="text-base">Theme categories</CardTitle><CardDescription className="mt-1">Group themes into storefront collections before bundling them.</CardDescription></div><Button size="sm" onClick={() => setCategoryDialog({ mode: 'add', category: { name: '', description: '' } })}><Plus />Add category</Button></CardHeader><CardContent className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">{categories.map((category) => <div key={category.id} className="flex min-w-0 items-start justify-between gap-3 rounded-lg border p-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-medium">{category.name}</h2><Badge variant={category.status === 'Active' ? 'success' : 'warning'}>{category.status}</Badge></div><p className="mt-1 text-sm text-muted-foreground">{category.description}</p><p className="mt-3 text-xs text-muted-foreground">{category.published} published · {category.themes - category.published} in review</p></div><Button variant="ghost" size="icon" onClick={() => setCategoryDialog({ mode: 'edit', category })} aria-label={`Edit ${category.name} category`}><Pencil /></Button></div>)}</CardContent></Card>
    <div className="flex items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Regional bundles</h2><p className="mt-1 text-sm text-muted-foreground">Configure pricing, availability, promotions, and publishing state.</p></div><Badge variant="outline" className="gap-1"><Globe2 className="h-3.5 w-3.5" />Regional pricing</Badge></div>
    <div className="grid gap-5 xl:grid-cols-2">{bundles.map((bundle) => <BundleCard key={bundle.id} bundle={bundle} onUpdate={updateBundle} onPublish={() => setPublishTarget(bundle)} />)}</div>
    <Dialog open={Boolean(categoryDialog)} onOpenChange={(open) => !open && setCategoryDialog(null)}><DialogContent><DialogHeader><DialogTitle>{categoryDialog?.mode === 'edit' ? 'Edit category' : 'Add theme category'}</DialogTitle><DialogDescription>Categories organize themes in the marketplace and bundle editor.</DialogDescription></DialogHeader><form id="category-form" onSubmit={saveCategory} className="grid gap-4"><label className="grid gap-2 text-sm font-medium">Category name<Input name="name" defaultValue={categoryDialog?.category.name} placeholder="For example, Wellness" required /></label><label className="grid gap-2 text-sm font-medium">Description<Input name="description" defaultValue={categoryDialog?.category.description} placeholder="Short storefront description" required /></label></form><DialogFooter><Button variant="outline" onClick={() => setCategoryDialog(null)}>Cancel</Button><Button type="submit" form="category-form">Save category</Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={Boolean(publishTarget)} onOpenChange={(open) => !open && setPublishTarget(null)}><DialogContent><DialogHeader><DialogTitle>{publishTarget?.status === 'Published' ? 'Unpublish bundle?' : 'Publish bundle?'}</DialogTitle><DialogDescription>{publishTarget?.status === 'Published' ? `${publishTarget?.name} will be removed from the marketplace for new buyers.` : `${publishTarget?.name} will become visible to creators in its configured region.`}</DialogDescription></DialogHeader><div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />Confirm the pricing, promotion, and validation checks before changing marketplace visibility.</div><DialogFooter><Button variant="outline" onClick={() => setPublishTarget(null)}>Cancel</Button><Button variant={publishTarget?.status === 'Published' ? 'destructive' : 'default'} onClick={confirmPublish}>{publishTarget?.status === 'Published' ? 'Unpublish bundle' : 'Publish bundle'}</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

function BundleCard({ bundle, onUpdate, onPublish }) {
  const checks = validationState(bundle);
  const isValid = checks.every((check) => check.ok);
  return <Card className="min-w-0 overflow-hidden"><CardHeader className="border-b pb-4"><div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="flex min-w-0 gap-3"><div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">{bundle.region === 'India' ? <Tag className="h-5 w-5" /> : <Globe2 className="h-5 w-5" />}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><CardTitle className="text-base">{bundle.name}</CardTitle><Badge variant={bundle.status === 'Published' ? 'success' : 'outline'}>{bundle.status}</Badge></div><CardDescription className="mt-1">{bundle.description}</CardDescription></div></div><Button variant={bundle.status === 'Published' ? 'outline' : 'default'} size="sm" className="w-full shrink-0 sm:w-auto" onClick={onPublish}>{bundle.status === 'Published' ? <X /> : <Rocket />}{bundle.status === 'Published' ? 'Unpublish' : 'Publish'}</Button></div></CardHeader><CardContent className="space-y-5 p-4 sm:p-5"><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-medium">Region<select value={bundle.region} onChange={(event) => onUpdate(bundle.id, { region: event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 font-normal"><option>India</option><option>Global</option><option>United States</option><option>Europe</option></select></label><label className="grid gap-2 text-sm font-medium">Price<div className="flex"><select value={bundle.currency} onChange={(event) => onUpdate(bundle.id, { currency: event.target.value })} className="h-9 rounded-l-md border border-r-0 border-input bg-muted px-2 text-sm"><option>INR</option><option>USD</option><option>EUR</option></select><Input value={bundle.price} onChange={(event) => onUpdate(bundle.id, { price: event.target.value })} className="rounded-l-none" inputMode="decimal" aria-label={`${bundle.name} price`} /></div></label></div><div className="flex items-center justify-between gap-3 rounded-lg border p-3"><div className="flex min-w-0 gap-3"><Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><p className="text-sm font-medium">Available in marketplace</p><p className="text-xs text-muted-foreground">Allow creators in this region to discover the bundle.</p></div></div><Switch checked={bundle.availability} onCheckedChange={(availability) => onUpdate(bundle.id, { availability })} aria-label={`Toggle ${bundle.name} availability`} /></div><div className="space-y-3 rounded-lg border p-3"><div className="flex items-center justify-between gap-3"><div className="flex min-w-0 gap-3"><Tag className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" /><div><p className="text-sm font-medium">Promotion</p><p className="text-xs text-muted-foreground">Show a promotional offer on the bundle card.</p></div></div><Switch checked={bundle.promotion} onCheckedChange={(promotion) => onUpdate(bundle.id, { promotion })} aria-label={`Toggle ${bundle.name} promotion`} /></div>{bundle.promotion && <div className="grid gap-2 sm:grid-cols-[1fr_100px]"><Input value={bundle.promoLabel} onChange={(event) => onUpdate(bundle.id, { promoLabel: event.target.value })} placeholder="Promotion label" aria-label="Promotion label" /><div className="relative"><Input value={bundle.promoDiscount} onChange={(event) => onUpdate(bundle.id, { promoDiscount: event.target.value })} className="pr-7" inputMode="numeric" aria-label="Promotion discount" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span></div></div>}</div><div className="border-t pt-4"><div className="mb-2 flex items-center justify-between gap-2"><p className="text-sm font-medium">Marketplace validation</p><Badge variant={isValid ? 'success' : 'warning'}>{isValid ? 'Ready' : 'Needs review'}</Badge></div><div className="grid gap-2 sm:grid-cols-3">{checks.map((check) => <div key={check.label} className="flex items-center gap-2 text-xs text-muted-foreground"><span className={`rounded-full p-1 ${check.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{check.ok ? <Check className="h-3 w-3" /> : <CircleAlert className="h-3 w-3" />}</span>{check.label}</div>)}</div></div><p className="text-right text-xs text-muted-foreground">Updated {bundle.updatedAt}</p></CardContent></Card>;
}
