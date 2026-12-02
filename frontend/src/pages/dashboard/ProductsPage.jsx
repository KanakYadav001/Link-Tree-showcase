import { useEffect, useMemo, useState } from 'react';
import { Archive, Box, Check, Eye, EyeOff, ImagePlus, Layers3, MoreHorizontal, PackageCheck, Pencil, Plus, Search, ShoppingBag, Sparkles, Tag, Trash2, UploadCloud, WandSparkles, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';

const PRODUCT_TYPES = [
  { value: 'all', label: 'All products' },
  { value: 'physical', label: 'Physical' },
  { value: 'digital', label: 'Digital' },
  { value: 'service', label: 'Services' },
];

const TYPE_META = {
  physical: { label: 'Physical', icon: Box, className: 'bg-orange-50 text-orange-700 border-orange-200' },
  digital: { label: 'Digital', icon: WandSparkles, className: 'bg-sky-50 text-sky-700 border-sky-200' },
  service: { label: 'Service', icon: Sparkles, className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

function createEmptyProduct() {
  return { title: '', sku: '', description: '', type: 'physical', price: '', discountPrice: '', currency: 'INR', tags: [], tagInput: '', images: [], imagePreview: '', imageUrl: '', imagePosition: { x: 50, y: 50, scale: 1 }, stock: '1', actionType: 'checkout', isHidden: false };
}

function normalizeImagePosition(position) {
  return { x: position?.x ?? 50, y: position?.y ?? 50, scale: position?.scale ?? 1 };
}

function formatMoney(product, value = product.discountPrice || product.price) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: product.currency || 'INR', maximumFractionDigits: 0 }).format(value);
}

function updateImagePosition(axis, value) {
  updateForm('imagePosition', { ...normalizeImagePosition(form.imagePosition), [axis]: Number(value) });
}

function stockState(product) {
  if (product.type !== 'physical') return { label: 'Unlimited', className: 'text-slate-500' };
  if (product.stock === 0) return { label: 'Out of stock', className: 'text-red-600' };
  if (product.stock <= 5) return { label: `${product.stock} left`, className: 'text-amber-600' };
  return { label: `${product.stock} in stock`, className: 'text-emerald-600' };
}

/** /dashboard/products — Live products from /api/products with skeleton loading. */
export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [productType, setProductType] = useState('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adjustingImage, setAdjustingImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(createEmptyProduct);
  const [errors, setErrors] = useState({});
  const [hasPremiumAccess] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMock, setIsUsingMock] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    async function fetchProducts() {
      try {
        const data = await api.products.getProducts();
        if (!isCurrent) return;
        if (Array.isArray(data) && data.length) {
          setProducts(
            data.map((p) => ({
              ...p,
              images: p.images || (p.imageUrl ? [p.imageUrl] : []),
              tags: p.tags || [],
              salesCount: p.salesCount || 0,
            }))
          );
          setIsUsingMock(false);
        } else if (Array.isArray(data)) {
          setProducts([]);
          setIsUsingMock(false);
        }
      } catch {
        if (!isCurrent) return;
        setProducts([]);
        setIsUsingMock(false);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchProducts();
    return () => {
      isCurrent = false;
    };
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [product.title, product.sku, product.description, ...(product.tags || [])].join(' ').toLowerCase().includes(query);
    return matchesSearch && (productType === 'all' || product.type === productType);
  }), [productType, products, search]);

  const stats = {
    listed: products.filter((product) => !product.isHidden).length,
    sales: products.reduce((total, product) => total + (product.salesCount || 0), 0),
    revenue: products.reduce((total, product) => total + (product.discountPrice || product.price || 0) * (product.salesCount || 0), 0),
  };

  function openCreate() {
    setEditingId(null);
    setForm(createEmptyProduct());
    setErrors({});
    setDialogOpen(true);
  }

  function openEdit(product) {
    setEditingId(product._id);
    setForm({
      ...createEmptyProduct(),
      ...product,
      imagePosition: normalizeImagePosition(product.imagePosition),
      stock: product.stock ?? '',
      tags: [...(product.tags || [])],
      tagInput: '',
      imagePreview: product.images?.[0] || '',
      imageUrl: product.images?.[0] || '',
    });
    setErrors({});
    setDialogOpen(true);
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  }

  function addTag(event) {
    if (event.key !== 'Enter' || !form.tagInput.trim()) return;
    event.preventDefault();
    const nextTag = form.tagInput.trim();
    if (!form.tags.includes(nextTag)) updateForm('tags', [...form.tags, nextTag]);
    updateForm('tagInput', '');
  }

  function handleImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((current) => ({ ...current, image: 'Choose an image file.' }));
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    updateForm('imagePreview', previewUrl);
    updateForm('imageFile', file);
    setAdjustingImage({ previewUrl, position: normalizeImagePosition(form.imagePosition) });
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Add a product title.';
    if (!form.price || Number(form.price) <= 0) nextErrors.price = 'Enter a price greater than zero.';
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) nextErrors.discountPrice = 'Sale price must be lower than the regular price.';
    if (form.type === 'physical' && form.stock === '') nextErrors.stock = 'Add stock or choose another product type.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: form.title.trim(),
      sku: form.sku?.trim() || '',
      description: form.description?.trim() || '',
      type: form.type,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      currency: form.currency || 'INR',
      stock: form.type === 'physical' ? Number(form.stock) : 0,
      tags: form.tags || [],
      actionType: form.actionType,
      isHidden: !!form.isHidden,
      imagePosition: normalizeImagePosition(form.imagePosition),
    };

    if (!isUsingMock) {
      try {
        if (editingId && !editingId.startsWith('prod-') && !editingId.startsWith('draft-')) {
          const updated = await api.products.updateProduct(editingId, payload);
          if (form.imageFile) {
            await api.products.uploadProductImage(editingId, form.imageFile).catch(() => {});
          }
          setProducts((curr) => curr.map((p) => p._id === editingId ? { ...p, ...updated, images: form.imagePreview ? [form.imagePreview] : p.images } : p));
        } else {
          const created = await api.products.createProduct(payload);
          if (created?._id && form.imageFile) {
            await api.products.uploadProductImage(created._id, form.imageFile).catch(() => {});
          }
          const finalItem = {
            ...created,
            images: form.imagePreview ? [form.imagePreview] : [],
            salesCount: 0,
          };
          setProducts((curr) => [finalItem, ...curr]);
        }
        setDialogOpen(false);
        return;
      } catch (err) {
        console.warn('Backend product mutation failed, falling back to local state:', err);
      }
    }

    const existing = products.find((product) => product._id === editingId);
    const nextProduct = {
      ...form,
      _id: editingId || `draft-${Date.now()}`,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      stock: form.type === 'physical' ? Number(form.stock) : null,
      images: form.imagePreview ? [form.imagePreview] : [],
      salesCount: existing?.salesCount || 0,
      isHidden: form.isHidden,
    };
    setProducts((current) => editingId ? current.map((product) => product._id === editingId ? { ...product, ...nextProduct } : product) : [nextProduct, ...current]);
    setDialogOpen(false);
  }

  async function toggleVisibility(id) {
    const product = products.find((p) => p._id === id);
    if (!product) return;
    const nextHidden = !product.isHidden;

    if (!isUsingMock && !id.startsWith('prod-') && !id.startsWith('draft-')) {
      try {
        await api.products.updateProduct(id, { isHidden: nextHidden });
      } catch (err) {
        console.warn('Product visibility update error:', err);
      }
    }
    setProducts((current) => current.map((p) => p._id === id ? { ...p, isHidden: nextHidden } : p));
  }

  async function removeProduct(id) {
    if (!isUsingMock && !id.startsWith('prod-') && !id.startsWith('draft-')) {
      try {
        await api.products.deleteProduct(id);
      } catch (err) {
        console.warn('Product delete API error:', err);
      }
    }
    setProducts((current) => current.filter((product) => product._id !== id));
  }

  if (!hasPremiumAccess) {
    return (
      <Card className="mx-auto max-w-2xl border-amber-200 bg-[linear-gradient(135deg,#fffaf0,#fff)]">
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Sparkles />
          </div>
          <h1 className="text-2xl font-semibold">Turn your profile into a storefront</h1>
          <p className="max-w-md text-sm text-muted-foreground">Product listings are included with Premium. Sell downloads, services, and physical goods directly from your public page.</p>
          <Button><Sparkles /> Explore Premium</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Storefront</p>
            {isUsingMock && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-dashed">
                Mock / Offline Mode
              </Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Products</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Curate a small, clear catalog your audience can actually shop.</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={openCreate} disabled={isLoading}>
          <Plus /> Add product
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Listed</p><p className="mt-1 text-2xl font-semibold">{stats.listed}</p></div><div className="rounded-xl bg-sky-50 p-3 text-sky-700"><ShoppingBag size={19} /></div></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total sales</p><p className="mt-1 text-2xl font-semibold">{stats.sales}</p></div><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><PackageCheck size={19} /></div></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Catalog revenue</p><p className="mt-1 text-2xl font-semibold">{formatMoney({ currency: 'INR' }, stats.revenue)}</p></div><div className="rounded-xl bg-amber-50 p-3 text-amber-700"><Tag size={19} /></div></CardContent></Card>
      </div>

      <Card className="border-border">
        <CardHeader className="gap-4 pb-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Catalog</CardTitle>
              <CardDescription>{filteredProducts.length} of {products.length} products shown</CardDescription>
            </div>
            <div className="flex rounded-lg border bg-muted/50 p-1">
              <Button size="sm" variant={view === 'grid' ? 'default' : 'ghost'} onClick={() => setView('grid')} aria-label="Grid view"><Layers3 size={15} /></Button>
              <Button size="sm" variant={view === 'table' ? 'default' : 'ghost'} onClick={() => setView('table')} aria-label="Table view"><MoreHorizontal size={15} /></Button>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="pl-9" />
            </div>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_TYPES.map((type) => (
                <Button key={type.value} size="sm" variant={productType === type.value ? 'default' : 'outline'} onClick={() => setProductType(type.value)}>
                  {type.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="overflow-hidden rounded-xl border p-4 space-y-3">
                  <Skeleton className="aspect-[1.55] w-full rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
              <Search className="text-muted-foreground" />
              <h3 className="font-semibold">No products found</h3>
              <p className="text-sm text-muted-foreground">Try another search or add your first product.</p>
            </div>
          ) : null}
          {!isLoading && view === 'grid' && filteredProducts.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const typeMeta = TYPE_META[product.type] || TYPE_META.physical;
                const TypeIcon = typeMeta.icon;
                const stock = stockState(product);
                return (
                  <div key={product._id} className={`group overflow-hidden rounded-xl border transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg ${product.isHidden ? 'opacity-65' : ''}`}>
                    <div className="relative aspect-[1.55] overflow-hidden bg-muted">
                      {product.images?.[0] ? (
                        <img src={product.images[0]} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: `${normalizeImagePosition(product.imagePosition).x}% ${normalizeImagePosition(product.imagePosition).y}%`, transform: `scale(${normalizeImagePosition(product.imagePosition).scale})`, transformOrigin: `${normalizeImagePosition(product.imagePosition).x}% ${normalizeImagePosition(product.imagePosition).y}%` }} />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground"><ImagePlus /></div>
                      )}
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <Badge className={typeMeta.className}><TypeIcon size={11} /> {typeMeta.label}</Badge>
                        {product.isHidden && <Badge variant="outline" className="bg-white/90"><EyeOff size={11} /> Archived</Badge>}
                      </div>
                      <Button size="icon" variant="secondary" className="absolute right-3 top-3 opacity-0 shadow-sm transition-opacity group-hover:opacity-100" onClick={() => openEdit(product)} aria-label={`Edit ${product.title}`}>
                        <Pencil size={15} />
                      </Button>
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-semibold leading-tight">{product.title}</h3>
                          <span className="shrink-0 text-xs text-muted-foreground">{product.sku}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{product.description}</p>
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <span className="text-lg font-semibold">{formatMoney(product)}</span>
                          {product.discountPrice && <span className="ml-2 text-xs text-muted-foreground line-through">{formatMoney(product, product.price)}</span>}
                        </div>
                        <span className={`text-xs font-medium ${stock.className}`}>{stock.label}</span>
                      </div>
                      <div className="flex items-center justify-between border-t pt-3">
                        <span className="text-xs text-muted-foreground">{product.salesCount || 0} sold</span>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => toggleVisibility(product._id)} aria-label={product.isHidden ? `Show ${product.title}` : `Archive ${product.title}`} title={product.isHidden ? 'Show product' : 'Archive product'}>
                            {product.isHidden ? <Eye /> : <Archive />}
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => removeProduct(product._id)} aria-label={`Delete ${product.title}`} title="Delete product">
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {!isLoading && view === 'table' && filteredProducts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-170 text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="pb-3 font-medium">Product</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Price</th>
                    <th className="pb-3 font-medium">Stock</th>
                    <th className="pb-3 font-medium">Sales</th>
                    <th className="pb-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const stock = stockState(product);
                    return (
                      <tr key={product._id} className="border-b last:border-0">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 overflow-hidden rounded-lg bg-muted">
                              {product.images?.[0] && <img src={product.images[0]} alt="" className="h-full w-full object-cover" style={{ objectPosition: `${normalizeImagePosition(product.imagePosition).x}% ${normalizeImagePosition(product.imagePosition).y}%`, transform: `scale(${normalizeImagePosition(product.imagePosition).scale})`, transformOrigin: `${normalizeImagePosition(product.imagePosition).x}% ${normalizeImagePosition(product.imagePosition).y}%` }} />}
                            </div>
                            <div>
                              <p className="font-medium">{product.title}</p>
                              <p className="text-xs text-muted-foreground">{product.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 capitalize">{product.type}</td>
                        <td className="py-3 font-medium">{formatMoney(product)}</td>
                        <td className={`py-3 font-medium ${stock.className}`}>{stock.label}</td>
                        <td className="py-3">{product.salesCount || 0}</td>
                        <td className="py-3 text-right">
                          <Button size="icon" variant="ghost" onClick={() => openEdit(product)} aria-label={`Edit ${product.title}`}><Pencil /></Button>
                          <Button size="icon" variant="ghost" onClick={() => toggleVisibility(product._id)} aria-label="Toggle product visibility">{product.isHidden ? <Eye /> : <EyeOff />}</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit product' : 'Add a product'}</DialogTitle>
            <DialogDescription>Set up the details customers will see on your public page.</DialogDescription>
          </DialogHeader>
          <form id="product-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Title" htmlFor="product-title" error={errors.title} required>
                <Input id="product-title" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="Studio Starter Kit" autoFocus />
              </FormField>
              <FormField label="SKU" htmlFor="product-sku" hint="Optional internal reference">
                <Input id="product-sku" value={form.sku} onChange={(event) => updateForm('sku', event.target.value)} placeholder="STUDIO-001" />
              </FormField>
            </div>
            <FormField label="Description" htmlFor="product-description" hint={`${form.description.length}/180 characters`}>
              <Textarea id="product-description" value={form.description} onChange={(event) => updateForm('description', event.target.value)} maxLength={180} rows={3} placeholder="What makes this product useful?" />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Product type" htmlFor="product-type" required>
                <select id="product-type" value={form.type} onChange={(event) => updateForm('type', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {PRODUCT_TYPES.slice(1).map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
              </FormField>
              <FormField label="Regular price" htmlFor="product-price" error={errors.price} required>
                <Input id="product-price" type="number" min="0" value={form.price} onChange={(event) => updateForm('price', event.target.value)} placeholder="2499" />
              </FormField>
              <FormField label="Sale price" htmlFor="product-sale-price" error={errors.discountPrice}>
                <Input id="product-sale-price" type="number" min="0" value={form.discountPrice} onChange={(event) => updateForm('discountPrice', event.target.value)} placeholder="1999" />
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Currency" htmlFor="product-currency">
                <select id="product-currency" value={form.currency} onChange={(event) => updateForm('currency', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="INR">INR - Indian Rupee</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </FormField>
              <FormField label="Stock" htmlFor="product-stock" error={errors.stock} hint={form.type === 'physical' ? 'Set to 0 when unavailable.' : 'Unlimited for digital products and services.'}>
                <Input id="product-stock" type="number" min="0" value={form.stock} disabled={form.type !== 'physical'} onChange={(event) => updateForm('stock', event.target.value)} placeholder="18" />
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Action type" htmlFor="product-action">
                <select id="product-action" value={form.actionType} onChange={(event) => updateForm('actionType', event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="checkout">Buy now</option>
                  <option value="download">Download</option>
                  <option value="booking">Book a session</option>
                  <option value="contact">Contact to order</option>
                </select>
              </FormField>
              <FormField label="Tags" htmlFor="product-tags" hint="Press Enter after each tag">
                <Input id="product-tags" value={form.tagInput} onChange={(event) => updateForm('tagInput', event.target.value)} onKeyDown={addTag} placeholder="Featured" />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {form.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                      <button type="button" className="ml-1" onClick={() => updateForm('tags', form.tags.filter((item) => item !== tag))} aria-label={`Remove ${tag}`}>
                        <X size={11} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </FormField>
            </div>
            <FormField label="Product image" htmlFor="product-image" error={errors.image}>
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                  {form.imagePreview ? <img src={form.imagePreview} alt="Preview" className="h-full w-full object-cover" style={{ objectPosition: `${normalizeImagePosition(form.imagePosition).x}% ${normalizeImagePosition(form.imagePosition).y}%`, transform: `scale(${normalizeImagePosition(form.imagePosition).scale})`, transformOrigin: `${normalizeImagePosition(form.imagePosition).x}% ${normalizeImagePosition(form.imagePosition).y}%` }} /> : <UploadCloud className="text-muted-foreground" size={18} />}
                </div>
                <Input id="product-image" type="file" accept="image/*" onChange={handleImage} className="h-auto cursor-pointer px-2 py-2 text-xs" />
              </div>
              <Input value={form.imageUrl} onChange={(event) => { updateForm('imageUrl', event.target.value); updateForm('imagePreview', event.target.value); }} placeholder="Or paste an image URL" className="mt-2" />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!form.isHidden} onChange={(event) => updateForm('isHidden', !event.target.checked)} className="h-4 w-4 accent-primary" />
              Show this product on my public page
            </label>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" form="product-form"><Check /> {editingId ? 'Save changes' : 'Add product'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(adjustingImage)} onOpenChange={(open) => { if (!open) setAdjustingImage(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust product image</DialogTitle>
            <DialogDescription>Pan and zoom to frame your product image.</DialogDescription>
          </DialogHeader>
          {adjustingImage && (
            <div className="space-y-4">
              <div className="mx-auto aspect-[1.55] w-full max-w-xs overflow-hidden rounded-lg border bg-muted">
                <img
                  src={adjustingImage.previewUrl}
                  alt="Adjust preview"
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${adjustingImage.position.x}% ${adjustingImage.position.y}%`,
                    transform: `scale(${adjustingImage.position.scale})`,
                    transformOrigin: `${adjustingImage.position.x}% ${adjustingImage.position.y}%`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {['x', 'y'].map((axis) => (
                  <label key={axis} className="text-xs text-muted-foreground">
                    {axis === 'x' ? 'Horizontal' : 'Vertical'}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={adjustingImage.position[axis]}
                      onChange={(e) => setAdjustingImage((curr) => ({ ...curr, position: { ...curr.position, [axis]: Number(e.target.value) } }))}
                      className="mt-1 block w-full accent-primary"
                    />
                  </label>
                ))}
                <label className="text-xs text-muted-foreground">
                  Zoom ({adjustingImage.position.scale.toFixed(2)}x)
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={adjustingImage.position.scale}
                    onChange={(e) => setAdjustingImage((curr) => ({ ...curr, position: { ...curr.position, scale: Number(e.target.value) } }))}
                    className="mt-1 block w-full accent-primary"
                  />
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAdjustingImage(null)}>Cancel</Button>
            <Button
              type="button"
              onClick={() => {
                updateForm('imagePosition', adjustingImage.position);
                setAdjustingImage(null);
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
