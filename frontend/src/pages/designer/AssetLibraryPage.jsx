import { useMemo, useRef, useState } from 'react';
import { Brush, Check, CheckCircle2, Copy, FileImage, ImagePlus, Info, LayoutTemplate, MoreHorizontal, Palette, Pencil, Plus, Smartphone, Trash2, Type, UploadCloud, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

const TABS = [
  { id: 'backgrounds', label: 'Backgrounds', icon: ImagePlus },
  { id: 'buttons', label: 'Button templates', icon: LayoutTemplate },
  { id: 'typography', label: 'Typography packs', icon: Type },
  { id: 'palettes', label: 'Palettes', icon: Palette },
  { id: 'icons', label: 'Icons', icon: Brush },
];

const UPLOAD_RULES = {
  backgrounds: { label: 'background image', accept: 'image/jpeg,image/png,image/webp', types: ['image/jpeg', 'image/png', 'image/webp'], maxBytes: 8 * 1024 * 1024, maxLabel: '8 MB', dimensions: { desktop: [1600, 1000], tablet: [1024, 768], mobile: [768, 1000] } },
  buttons: { label: 'button template', accept: 'image/jpeg,image/png,image/webp,application/json', types: ['image/jpeg', 'image/png', 'image/webp', 'application/json'], maxBytes: 4 * 1024 * 1024, maxLabel: '4 MB', dimensions: { desktop: [320, 120] } },
  typography: { label: 'font file', accept: '.woff2,.woff,.ttf', types: ['font/woff2', 'font/woff', 'font/ttf', 'application/x-font-ttf'], maxBytes: 4 * 1024 * 1024, maxLabel: '4 MB' },
  palettes: { label: 'palette file', accept: 'application/json,.json', types: ['application/json'], maxBytes: 1 * 1024 * 1024, maxLabel: '1 MB' },
  icons: { label: 'icon file', accept: 'image/svg+xml,image/png', types: ['image/svg+xml', 'image/png'], maxBytes: 2 * 1024 * 1024, maxLabel: '2 MB', dimensions: { desktop: [16, 16], max: [512, 512] } },
};

const MOCK_ASSETS = {
  backgrounds: [
    { id: 'bg-quiet-tide', name: 'Quiet tide', kind: 'Gradient', description: 'Soft ocean blue with a warm paper lift.', preview: 'linear-gradient(135deg, #dcecf0 0%, #f7f1e8 100%)', variants: ['desktop', 'tablet', 'mobile'], updatedAt: '2026-09-28' },
    { id: 'bg-saffron-dusk', name: 'Saffron dusk', kind: 'Image', description: 'A sunlit field for editorial and travel themes.', preview: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=800&q=80', variants: ['desktop', 'tablet'], updatedAt: '2026-09-18' },
  ],
  buttons: [
    { id: 'button-soft', name: 'Soft outline', kind: 'Outline', description: 'Rounded outline with a quiet hover lift.', preview: 'outline', shape: 'rounded', updatedAt: '2026-09-24' },
    { id: 'button-signal', name: 'Signal pill', kind: 'Solid', description: 'High-contrast pill for featured links.', preview: 'solid', shape: 'pill', updatedAt: '2026-09-11' },
  ],
  typography: [
    { id: 'type-editorial', name: 'Editorial pair', kind: 'Playfair Display + Inter', description: 'Expressive headings with a highly readable body.', preview: 'Aa', headingFont: 'Georgia, serif', bodyFont: 'Inter, sans-serif', updatedAt: '2026-09-21' },
    { id: 'type-studio', name: 'Studio bold', kind: 'Poppins', description: 'Confident geometric type for product-led pages.', preview: 'Aa', headingFont: 'Trebuchet MS, sans-serif', bodyFont: 'Inter, sans-serif', updatedAt: '2026-08-30' },
  ],
  palettes: [
    { id: 'palette-citrus', name: 'Citrus desk', kind: '4 colors', description: 'Paper, ink, marigold, and clay.', preview: ['#fff7df', '#302617', '#e9a23b', '#cf5c36'], updatedAt: '2026-09-15' },
    { id: 'palette-ink', name: 'Ink and brass', kind: '4 colors', description: 'A dark editorial palette with a warm accent.', preview: ['#17191d', '#f6f2e9', '#d8b26e', '#52616b'], updatedAt: '2026-08-22' },
  ],
  icons: [
    { id: 'icons-social', name: 'Social essentials', kind: '24 icons', description: 'A compact set for profile links and contact actions.', preview: 'social', updatedAt: '2026-09-20' },
    { id: 'icons-arrow', name: 'Arrow marks', kind: '12 icons', description: 'Directional marks for buttons and navigation.', preview: 'arrow', updatedAt: '2026-08-17' },
  ],
};

const TAB_COPY = {
  backgrounds: 'Responsive image and gradient treatments for the full profile canvas.',
  buttons: 'Reusable button shapes, borders, and interaction treatments.',
  typography: 'Font pairings and type systems for consistent theme hierarchy.',
  palettes: 'Color relationships ready to apply to a theme in one click.',
  icons: 'Small, flexible marks for links, actions, and profile details.',
};

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export default function AssetLibraryPage() {
  const [activeTab, setActiveTab] = useState('backgrounds');
  const [assets, setAssets] = useState(MOCK_ASSETS);
  const [previewAsset, setPreviewAsset] = useState(null);
  const [renameAsset, setRenameAsset] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [notice, setNotice] = useState({ type: '', message: '' });
  const [uploadError, setUploadError] = useState('');
  const [variant, setVariant] = useState('desktop');
  const [uploadTarget, setUploadTarget] = useState(null);
  const uploadInputRef = useRef(null);

  const visibleAssets = useMemo(() => assets[activeTab], [activeTab, assets]);
  const activeRules = UPLOAD_RULES[activeTab];

  function showNotice(message, type = 'success') {
    setNotice({ type, message });
    window.setTimeout(() => setNotice({ type: '', message: '' }), 3200);
  }

  function renameSelectedAsset() {
    if (!renameValue.trim()) return;
    setAssets((current) => ({ ...current, [activeTab]: current[activeTab].map((asset) => asset.id === renameAsset.id ? { ...asset, name: renameValue.trim() } : asset) }));
    setRenameAsset(null);
    showNotice('Asset renamed.');
  }

  function deleteAsset(asset) {
    setAssets((current) => ({ ...current, [activeTab]: current[activeTab].filter((item) => item.id !== asset.id) }));
    setPreviewAsset(null);
    showNotice(`${asset.name} deleted.`);
  }

  function reuseAsset(asset) {
    showNotice(`${asset.name} is ready to use in the theme builder.`);
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const validationError = await validateFile(file, activeTab, variant);
    if (validationError) {
      setUploadError(validationError);
      return;
    }
    setUploadError('');
    const assetId = `uploaded-${Date.now()}`;
    const asset = { id: assetId, name: file.name.replace(/\.[^.]+$/, ''), kind: 'Uploaded', description: `${file.type || 'File'} · ${formatBytes(file.size)}`, updatedAt: new Date().toISOString(), fileName: file.name, variants: activeTab === 'backgrounds' ? [variant] : undefined };
    if (file.type.startsWith('image/')) {
      asset.preview = URL.createObjectURL(file);
    } else if (activeTab === 'palettes') {
      asset.preview = ['#f2eee5', '#233044', '#e07a5f', '#81b29a'];
    } else {
      asset.preview = activeTab === 'typography' ? 'Aa' : activeTab === 'icons' ? 'uploaded' : 'solid';
    }
    if (activeTab === 'backgrounds' && uploadTarget) {
      setAssets((current) => ({ ...current, backgrounds: current.backgrounds.map((item) => item.id === uploadTarget ? { ...item, preview: asset.preview, variants: [...new Set([...(item.variants || []), variant])], updatedAt: new Date().toISOString() } : item) }));
      setUploadTarget(null);
      showNotice(`${variant[0].toUpperCase()}${variant.slice(1)} variant added to the background.`);
      return;
    }
    setAssets((current) => ({ ...current, [activeTab]: [asset, ...current[activeTab]] }));
    showNotice(`${activeRules.label[0].toUpperCase()}${activeRules.label.slice(1)} uploaded.`);
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Designer studio</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Asset library</h1><p className="mt-2 text-sm text-muted-foreground">Keep the building blocks of your themes organized, validated, and ready to reuse.</p></div><Button onClick={() => uploadInputRef.current?.click()}><UploadCloud /> Upload asset</Button></div>
      <input ref={uploadInputRef} type="file" accept={activeRules.accept} className="sr-only" onChange={handleUpload} />
      {notice.message && <div className={`rounded-lg border px-4 py-3 text-sm ${notice.type === 'error' ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`} role="status">{notice.message}</div>}
      {uploadError && <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert"><X size={16} className="mt-0.5 shrink-0" />{uploadError}</div>}

      <Card className="overflow-hidden"><div className="flex overflow-x-auto border-b bg-muted/30 p-1">{TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => { setActiveTab(id); setUploadError(''); }} className={`flex shrink-0 items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-medium transition-colors sm:flex-1 ${activeTab === id ? 'bg-background text-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`}><Icon size={15} />{label}</button>)}</div><CardHeader className="gap-1 pb-4"><div className="flex items-start justify-between gap-4"><div><CardTitle>{TABS.find((tab) => tab.id === activeTab)?.label}</CardTitle><CardDescription className="mt-1">{TAB_COPY[activeTab]}</CardDescription></div><Badge variant="secondary">{visibleAssets.length} assets</Badge></div></CardHeader><CardContent className="space-y-5"><UploadRules tab={activeTab} variant={variant} setVariant={setVariant} rules={activeRules} onUpload={() => uploadInputRef.current?.click()} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleAssets.map((asset) => <AssetCard key={asset.id} asset={asset} tab={activeTab} onPreview={() => setPreviewAsset(asset)} onRename={() => { setRenameAsset(asset); setRenameValue(asset.name); }} onDelete={() => deleteAsset(asset)} onReuse={() => reuseAsset(asset)} onAddVariant={(nextVariant) => { setVariant(nextVariant); setUploadTarget(asset.id); window.setTimeout(() => uploadInputRef.current?.click(), 0); }} />)}</div></CardContent></Card>

      <Dialog open={previewAsset !== null} onOpenChange={(open) => !open && setPreviewAsset(null)}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{previewAsset?.name}</DialogTitle><DialogDescription>{previewAsset?.description}</DialogDescription></DialogHeader>{previewAsset && <AssetPreview asset={previewAsset} tab={activeTab} />}</DialogContent></Dialog>
      <Dialog open={renameAsset !== null} onOpenChange={(open) => !open && setRenameAsset(null)}><DialogContent className="max-w-md"><DialogHeader><DialogTitle>Rename asset</DialogTitle><DialogDescription>Use a clear name your future themes will be able to scan quickly.</DialogDescription></DialogHeader><Input autoFocus value={renameValue} onChange={(event) => setRenameValue(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && renameSelectedAsset()} /><DialogFooter><Button variant="outline" onClick={() => setRenameAsset(null)}>Cancel</Button><Button onClick={renameSelectedAsset}>Save name</Button></DialogFooter></DialogContent></Dialog>
    </div>
  );
}

function UploadRules({ tab, variant, setVariant, rules, onUpload }) {
  const imageRule = rules.dimensions?.[variant] || rules.dimensions?.desktop;
  return <div className="flex flex-col gap-3 rounded-xl border border-dashed bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><div className="rounded-lg bg-background p-2 text-primary shadow-sm"><Info size={17} /></div><div><p className="text-sm font-medium">Upload a {rules.label}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{rules.types.join(', ')} · max {rules.maxLabel}{imageRule && ` · minimum ${imageRule[0]} × ${imageRule[1]} px`}</p>{tab === 'backgrounds' && <div className="mt-2 flex flex-wrap gap-1.5">{Object.keys(rules.dimensions).filter((key) => key !== 'max').map((key) => <button key={key} type="button" onClick={() => setVariant(key)} className={`rounded-full border px-2 py-1 text-[11px] font-medium capitalize ${variant === key ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-muted-foreground'}`}>{key} variant</button>)}</div>}</div></div><Button variant="outline" size="sm" onClick={onUpload}><Plus /> Choose file</Button></div>;
}

function AssetCard({ asset, tab, onPreview, onRename, onDelete, onReuse, onAddVariant }) {
  const missingVariants = ['desktop', 'tablet', 'mobile'].filter((variant) => !(asset.variants || []).includes(variant));
  return <Card className="group overflow-hidden"><AssetVisual asset={asset} tab={tab} /><CardContent className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold">{asset.name}</h3><p className="mt-1 text-xs text-muted-foreground">{asset.kind} · Updated {formatDate(asset.updatedAt)}</p></div><button type="button" className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`More actions for ${asset.name}`}><MoreHorizontal size={17} /></button></div><p className="min-h-10 text-xs leading-5 text-muted-foreground">{asset.description}</p>{tab === 'backgrounds' && <div className="space-y-2 text-[11px] text-muted-foreground"><div className="flex items-center gap-1.5"><ResponsiveVariants variants={asset.variants || []} /></div>{missingVariants.length > 0 && <div className="flex flex-wrap gap-1.5">{missingVariants.map((missingVariant) => <button key={missingVariant} type="button" onClick={() => onAddVariant(missingVariant)} className="rounded-full border border-dashed px-2 py-1 capitalize hover:border-primary hover:text-primary">+ {missingVariant}</button>)}</div>}</div>}<div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={onPreview}><EyeIcon /> Preview</Button><Button size="sm" onClick={onReuse}><Copy /> Reuse</Button></div><div className="flex gap-1 border-t pt-3"><Button size="sm" variant="ghost" onClick={onRename}><Pencil /> Rename</Button><Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={onDelete}><Trash2 /> Delete</Button></div></CardContent></Card>;
}

function AssetVisual({ asset, tab }) {
  if (tab === 'backgrounds') return <div className="relative h-36 overflow-hidden bg-muted" style={{ background: asset.preview?.startsWith('linear-gradient') ? asset.preview : undefined }}>{asset.preview && !asset.preview.startsWith('linear-gradient') && <img src={asset.preview} alt="" className="h-full w-full object-cover" />}<Badge variant="outline" className="absolute left-3 top-3 bg-white/85">{asset.kind}</Badge></div>;
  if (tab === 'palettes') return <div className="flex h-36 overflow-hidden">{asset.preview.map((color) => <div key={color} className="flex-1" style={{ backgroundColor: color }} />)}</div>;
  if (tab === 'typography') return <div className="flex h-36 items-center justify-center bg-[#f4efe6] text-6xl text-[#26313d]" style={{ fontFamily: asset.headingFont }}>{asset.preview}</div>;
  if (tab === 'buttons') return <div className="flex h-36 items-center justify-center bg-[#f1f3f5]"><span className={`border-2 border-[#26313d] px-8 py-3 text-sm font-semibold text-[#26313d] ${asset.shape === 'pill' ? 'rounded-full' : 'rounded-lg'}`}>{asset.name}</span></div>;
  return <div className="flex h-36 items-center justify-center bg-[#eef3f4]"><div className="grid grid-cols-4 gap-3 text-[#26313d]"><span>↗</span><span>◎</span><span>＋</span><span>□</span><span>←</span><span>♡</span><span>⌁</span><span>↘</span></div></div>;
}

function AssetPreview({ asset, tab }) {
  return <div className="overflow-hidden rounded-xl border"><AssetVisual asset={asset} tab={tab} /><div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-4 py-3 text-xs text-muted-foreground"><span>{asset.fileName || 'Library asset'}</span>{asset.variants && <ResponsiveVariants variants={asset.variants} />}</div></div>;
}

function ResponsiveVariants({ variants }) {
  return <span className="inline-flex items-center gap-1.5"><Smartphone size={13} />{['desktop', 'tablet', 'mobile'].map((variant) => <span key={variant} className={variants.includes(variant) ? 'text-emerald-600' : 'text-muted-foreground/40'} title={`${variant} variant ${variants.includes(variant) ? 'available' : 'missing'}`}><CheckCircle2 size={13} /></span>)}</span>;
}

function validateFile(file, tab, variant) {
  const rules = UPLOAD_RULES[tab];
  const extension = file.name.toLowerCase().split('.').pop();
  const typeIsAllowed = rules.types.includes(file.type) || (tab === 'typography' && ['woff2', 'woff', 'ttf'].includes(extension)) || (tab === 'palettes' && extension === 'json');
  if (!typeIsAllowed) return `Choose a supported ${rules.label}: ${rules.accept.replaceAll(',', ', ')}.`;
  if (file.size > rules.maxBytes) return `This file is too large. ${rules.label[0].toUpperCase()}${rules.label.slice(1)}s must be ${rules.maxLabel} or smaller.`;
  const dimensions = rules.dimensions?.[variant] || rules.dimensions?.desktop;
  if (!dimensions || !file.type.startsWith('image/')) return '';
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(image.src); const maximum = rules.dimensions?.max; const belowMinimum = image.width < dimensions[0] || image.height < dimensions[1]; const aboveMaximum = maximum && (image.width > maximum[0] || image.height > maximum[1]); resolve(belowMinimum ? `This ${variant} asset is ${image.width} × ${image.height}px. It needs to be at least ${dimensions[0]} × ${dimensions[1]}px.` : aboveMaximum ? `This asset is ${image.width} × ${image.height}px. Icons must be no larger than ${maximum[0]} × ${maximum[1]}px.` : ''); };
    image.onerror = () => resolve('The selected image could not be read. Choose a valid image file.');
    image.src = URL.createObjectURL(file);
  });
}

function formatBytes(bytes) { return `${(bytes / 1024 / 1024).toFixed(1)} MB`; }
function EyeIcon() { return <FileImage size={15} />; }
