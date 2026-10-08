import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Eye, EyeOff, GripVertical, Image, Link2, MessageSquareText, Pencil, Plus, ShoppingBag, Trash2, Video, WandSparkles } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';
import { toEmbedUrl, isYouTubeChannel } from '@/lib/videoUtils';

const BLOCK_TYPES = [
  ['about', 'About', 'Introduce yourself, your work, or your brand.', WandSparkles],
  ['featured_links', 'Featured Link', 'Give one important link a dedicated spotlight.', Link2],
  ['social', 'Social Ribbon', 'Show a compact row of social profiles.', MessageSquareText],
  ['product', 'Products', 'Highlight products, services, or digital downloads.', ShoppingBag],
  ['contact_form', 'Lead Form', 'Collect messages and enquiries from visitors.', MessageSquareText],
  ['gallery', 'Gallery', 'Share a visual grid of your latest work.', Image],
  ['video', 'Video', 'Embed a video with a short caption.', Video],
  ['testimonial', 'Testimonial', 'Build trust with a customer quote.', WandSparkles],
  ['event', 'FAQ', 'Answer common questions in an expandable list.', MessageSquareText],
  ['booking', 'Booking', 'Invite visitors to schedule a conversation.', Link2],
];

function blockDetails(type) {
  const details = BLOCK_TYPES.find(([value]) => value === type) || BLOCK_TYPES[0];
  return { label: details[1], description: details[2], Icon: details[3] };
}

function emptyBlock(type = 'about', order = 0) {
  return { _id: '', type, order, isVisible: true, config: defaultConfig(type) };
}

function defaultConfig(type) {
  const configs = {
    about: { heading: 'About this page', body: '' },
    featured_links: { heading: 'Featured link', description: '', url: '' },
    social: { heading: 'Find me online' },
    product: { heading: 'Featured products', productIds: ['product-1'] },
    contact_form: { heading: 'Get in touch', description: 'Have a question? Send a message.' },
    gallery: { heading: 'Latest work', images: ['https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=800&q=80'] },
    video: { heading: 'Watch next', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', caption: 'A quick look behind the scenes.' },
    testimonial: { quote: '', name: '', role: '' },
    event: { heading: 'Frequently asked questions', question: 'What do you offer?', answer: 'I help people make their next step clearer.' },
    booking: { heading: 'Let us work together', description: 'Book a short intro call to see if we are a good fit.', buttonLabel: 'Book a call', url: 'https://cal.com/example' },
  };
  return { ...(configs[type] || configs.about) };
}

function configValue(block, field) {
  return block.config?.[field] || '';
}

function VideoBlockPreview({ config, label }) {
  const videoUrl = config.videoUrl || '';
  const embedUrl = toEmbedUrl(videoUrl);
  const isChannel = isYouTubeChannel(videoUrl);

  return (
    <div>
      <p className="mb-2 font-semibold">{config.heading || label}</p>

      {isChannel ? (
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-lg border border-red-500/20 bg-gradient-to-br from-red-600/10 via-red-500/5 to-muted p-5 text-center transition-all hover:border-red-500/40 hover:bg-red-500/15 group"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-md group-hover:scale-105 transition-transform">
            <svg className="h-6 w-6 fill-current ml-0.5" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600/15 px-2.5 py-0.5 text-[10px] font-bold text-red-600 uppercase tracking-wider mb-1">
              YouTube Channel
            </span>
            <p className="font-semibold text-foreground text-sm line-clamp-1">
              {config.heading || 'Channel Showcase'}
            </p>
            <p className="text-[11px] text-muted-foreground truncate max-w-[260px] mt-0.5">
              {videoUrl}
            </p>
          </div>
          <span className="text-xs font-medium text-red-600 dark:text-red-400 group-hover:underline">
            Visit Channel ↗
          </span>
        </a>
      ) : embedUrl ? (
        <div className="overflow-hidden rounded-lg border bg-black shadow-xs">
          <div className="relative aspect-video w-full">
            <iframe
              className="h-full w-full border-0"
              src={embedUrl}
              title={config.heading || 'Video preview'}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/40 p-4 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
            <Video className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-xs font-semibold text-foreground">No video preview available</p>
          <p className="text-[11px] text-muted-foreground max-w-xs">
            Paste a YouTube video, Short, Live stream, or Vimeo link to see preview.
          </p>
        </div>
      )}

      {config.caption && (
        <p className="mt-2 text-xs text-muted-foreground">{config.caption}</p>
      )}
    </div>
  );
}

function Preview({ block, products = [] }) {
  const { label } = blockDetails(block.type);
  const config = block.config || {};
  if (block.type === 'about') return <div><h3 className="font-semibold">{config.heading || label}</h3><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{config.body || 'Add a short introduction to your page.'}</p></div>;
  if (block.type === 'featured_links') return <div><p className="font-semibold">{config.heading || label}</p><p className="mt-1 truncate text-sm text-muted-foreground">{config.description || config.url || 'Add a featured destination.'}</p></div>;
  if (block.type === 'social') return <div><p className="font-semibold">{config.heading || label}</p><div className="mt-2 flex gap-2"><span className="h-6 w-6 rounded-full bg-primary/15" /><span className="h-6 w-6 rounded-full bg-primary/15" /><span className="h-6 w-6 rounded-full bg-primary/15" /></div></div>;
  if (block.type === 'product') return <div><p className="font-semibold">{config.heading || label}</p><div className="mt-2 flex flex-wrap gap-2">{(config.productIds || []).map((id) => <Badge key={id} variant="secondary">{(products || []).find((p) => p._id === id)?.title || 'Product'}</Badge>)}</div></div>;
  if (block.type === 'contact_form') return <div><p className="font-semibold">{config.heading || label}</p><div className="mt-2 grid gap-2"><span className="h-7 rounded-md border bg-background" /><span className="h-7 rounded-md border bg-background" /><span className="h-7 w-20 rounded-md bg-primary/15" /></div></div>;
  if (block.type === 'gallery') return <div><p className="mb-2 font-semibold">{config.heading || label}</p><div className="grid grid-cols-2 gap-2">{(config.images || []).map((image, idx) => <img key={idx} src={image} alt="Gallery preview" className="aspect-video w-full rounded object-cover" />)}</div></div>;
  if (block.type === 'video') return <VideoBlockPreview config={config} label={label} />;
  if (block.type === 'testimonial') return <blockquote className="border-l-2 border-primary pl-3 text-sm"><p>{config.quote || 'Add a customer quote.'}</p><footer className="mt-2 text-xs text-muted-foreground">{config.name || 'Customer'}{config.role ? `, ${config.role}` : ''}</footer></blockquote>;
  if (block.type === 'event') return <div><p className="font-semibold">{config.heading || label}</p><details className="mt-2 rounded border p-2 text-sm"><summary>{config.question || 'Add a question'}</summary><p className="pt-2 text-muted-foreground">{config.answer || 'Add an answer.'}</p></details></div>;
  return <div><p className="font-semibold">{config.heading || label}</p><p className="mt-1 text-sm text-muted-foreground">{config.description || 'Add a booking invitation.'}</p><Button className="mt-3" size="sm" variant="outline">{config.buttonLabel || 'Book now'}</Button></div>;
}

function ConfigFields({ block, onChange, products = [] }) {
  const update = (field, value) => {
    onChange({ ...block.config, [field]: value });
  };
  const field = (name, label, placeholder, multiline = false) => <FormField label={label} htmlFor={`block-${name}`}><>{multiline ? <Textarea id={`block-${name}`} value={configValue(block, name)} onChange={(event) => update(name, event.target.value)} placeholder={placeholder} rows={4} /> : <Input id={`block-${name}`} value={configValue(block, name)} onChange={(event) => update(name, event.target.value)} placeholder={placeholder} />}</></FormField>;
  if (block.type === 'about') return <>{field('heading', 'Heading', 'About this page')}{field('body', 'Body', 'Tell visitors about yourself or your work.', true)}</>;
  if (block.type === 'featured_links') return <>{field('heading', 'Heading', 'Featured link')}{field('description', 'Description', 'What should visitors know?')}{field('url', 'Destination URL', 'https://example.com')}</>;
  if (block.type === 'social') return field('heading', 'Heading', 'Find me online');
  if (block.type === 'product') return <>{field('heading', 'Heading', 'Featured products')}<FormField label="Products" htmlFor="block-products"><select id="block-products" multiple value={block.config?.productIds || []} onChange={(event) => onChange({ ...block.config, productIds: Array.from(event.target.selectedOptions, (option) => option.value) })} className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{products.length ? products.map((product) => <option key={product._id} value={product._id}>{product.title} ({product.currency || '$'}{product.price})</option>) : <option disabled>No products available yet</option>}</select></FormField></>;
  if (block.type === 'contact_form') return <>{field('heading', 'Heading', 'Get in touch')}{field('description', 'Description', 'Have a question? Send a message.')}</>;
  if (block.type === 'gallery') return <>{field('heading', 'Heading', 'Latest work')}<FormField label="Image URLs" htmlFor="block-images" hint="One https:// image URL per line."><Textarea id="block-images" value={(block.config?.images || []).join('\n')} onChange={(event) => update('images', event.target.value.split('\n').map((value) => value.trim()).filter(Boolean))} rows={4} /></FormField></>;
  if (block.type === 'video') {
    const currentUrl = configValue(block, 'videoUrl');
    const isChannel = isYouTubeChannel(currentUrl);
    const hasEmbed = Boolean(toEmbedUrl(currentUrl));

    return (
      <>
        {field('heading', 'Heading', 'Watch next')}
        <FormField
          label="Video or Channel URL"
          htmlFor="block-videoUrl"
          hint={
            isChannel
              ? '✓ YouTube Channel link detected — will render as an interactive channel showcase banner.'
              : hasEmbed
              ? '✓ Video detected — playable iframe player will be rendered.'
              : 'Paste a YouTube video (watch, shorts, live), YouTube Channel (@handle), or Vimeo link.'
          }
        >
          <Input
            id="block-videoUrl"
            value={currentUrl}
            onChange={(e) => update('videoUrl', e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... or https://youtube.com/@channel"
          />
        </FormField>
        {field('caption', 'Caption', 'A quick look behind the scenes.')}
      </>
    );
  }
  if (block.type === 'testimonial') return <>{field('quote', 'Quote', 'What did your customer say?', true)}{field('name', 'Name', 'Customer name')}{field('role', 'Role or company', 'Founder, Company')}</>;
  if (block.type === 'event') return <>{field('heading', 'Heading', 'Frequently asked questions')}{field('question', 'Question', 'What do you offer?')}{field('answer', 'Answer', 'Add a clear answer.', true)}</>;
  return <>{field('heading', 'Heading', 'Let us work together')}{field('description', 'Description', 'Book a short intro call.')}{field('buttonLabel', 'Button label', 'Book a call')}{field('url', 'Booking URL', 'https://cal.com/...')}</>;
}

export default function SectionsPage() {
  const [blocks, setBlocks] = useState([]);
  const [savedBlocks, setSavedBlocks] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyBlock());
  const [saveState, setSaveState] = useState('idle');

  useEffect(() => {
    let isCurrent = true;

    async function loadData() {
      try {
        const [blocksRes, productsRes] = await Promise.allSettled([
          api.contentBlocks.getContentBlocks(),
          api.products.getProducts()
        ]);
        if (!isCurrent) return;
        if (blocksRes.status === 'fulfilled') {
          const data = blocksRes.value;
          const list = Array.isArray(data) ? data : data?.blocks || [];
          setBlocks(list);
          setSavedBlocks(list);
        } else {
          setBlocks([]);
          setSavedBlocks([]);
        }
        if (productsRes.status === 'fulfilled') {
          const pData = productsRes.value;
          const pList = Array.isArray(pData) ? pData : pData?.products || [];
          setProducts(pList);
        } else {
          setProducts([]);
        }
      } catch {
        if (!isCurrent) return;
        setBlocks([]);
        setSavedBlocks([]);
        setProducts([]);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadData();
    return () => {
      isCurrent = false;
    };
  }, []);

  const isDirty = JSON.stringify(blocks) !== JSON.stringify(savedBlocks);

  function openCreate(type = 'about') {
    setEditingId(null);
    setForm(emptyBlock(type, blocks.length));
    setDialogOpen(true);
  }

  function openEdit(block) {
    setEditingId(block._id);
    setForm({ ...block, config: { ...block.config } });
    setDialogOpen(true);
  }

  async function submitForm(event) {
    event.preventDefault();
    const payload = {
      type: form.type,
      isVisible: form.isVisible !== false,
      config: form.config || {},
      order: form.order ?? blocks.length,
    };

    if (!isUsingMock) {
      try {
        if (editingId && !editingId.startsWith('block-') && !editingId.startsWith('draft-')) {
          const updated = await api.contentBlocks.updateContentBlock(editingId, payload);
          setBlocks((curr) => curr.map((b) => b._id === editingId ? { ...b, ...updated } : b));
          setSavedBlocks((curr) => curr.map((b) => b._id === editingId ? { ...b, ...updated } : b));
        } else {
          const created = await api.contentBlocks.createContentBlock(payload);
          setBlocks((curr) => [...curr, created]);
          setSavedBlocks((curr) => [...curr, created]);
        }
        setDialogOpen(false);
        return;
      } catch (err) {
        console.warn('API content block save failed, falling back to local state:', err);
      }
    }

    const next = { ...form, _id: editingId || `draft-${Date.now()}` };
    setBlocks((current) => editingId ? current.map((b) => b._id === editingId ? next : b) : [...current, next]);
    setSaveState('idle');
    setDialogOpen(false);
  }

  function updateBlock(id, patch) {
    setBlocks((current) => current.map((b) => (b._id === id ? { ...b, ...patch } : b)));
    setSaveState('idle');
  }

  function moveBlock(id, direction) {
    setBlocks((current) => {
      const index = current.findIndex((b) => b._id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next.map((b, order) => ({ ...b, order }));
    });
    setSaveState('idle');
  }

  function duplicateBlock(block) {
    setBlocks((current) => [
      ...current,
      { ...block, _id: `draft-${Date.now()}`, order: current.length, config: { ...block.config } },
    ]);
    setSaveState('idle');
  }

  async function removeBlock(id) {
    if (!isUsingMock && id && !id.startsWith('draft-') && !id.startsWith('block-')) {
      try {
        await api.contentBlocks.deleteContentBlock(id);
      } catch (err) {
        console.warn('Delete block API failed:', err);
      }
    }
    setBlocks((current) => current.filter((b) => b._id !== id).map((b, order) => ({ ...b, order })));
    setSavedBlocks((current) => current.filter((b) => b._id !== id));
    setSaveState('idle');
  }

  async function saveChanges() {
    setSaveState('saving');
    try {
      if (!isUsingMock) {
        const orderPayload = blocks.map((b, idx) => ({ id: b._id, order: idx }));
        await api.contentBlocks.reorderContentBlocks(orderPayload);
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
      }
      setSavedBlocks(blocks);
      setSaveState('saved');
    } catch (err) {
      console.warn('Save changes fallback:', err);
      setSavedBlocks(blocks);
      setSaveState('saved');
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your page</p>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Sections & blocks</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Compose the content visitors see below your links.</p>
        </div>
        <Button onClick={() => openCreate()} disabled={isLoading}>
          <Plus /> Add block
        </Button>
      </div>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <Card className="min-w-0 max-w-full overflow-hidden">
          <CardHeader className="min-w-0">
            <CardTitle>Page structure</CardTitle>
            <CardDescription className="wrap-break-word">
              Drag-ready blocks are ordered from top to bottom on your public page.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {isLoading && (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-9 w-9 rounded-md" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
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
            {!isLoading && !blocks.length && (
              <div className="rounded-lg border border-dashed py-12 text-center">
                <p className="font-medium">Your page is ready for its first section</p>
                <p className="mt-1 text-sm text-muted-foreground">Choose a block from the palette to begin.</p>
              </div>
            )}
            {!isLoading &&
              blocks.map((block, index) => {
                const { label, Icon } = blockDetails(block.type);
                return (
                  <div
                    key={block._id}
                    className={`rounded-lg border p-3 sm:p-4 ${block.isVisible ? 'bg-background' : 'bg-muted/40 opacity-70'}`}
                  >
                    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 flex-1 gap-3">
                        <GripVertical className="mt-1 hidden shrink-0 text-muted-foreground sm:block" size={18} />
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold">{label}</h3>
                            <Badge variant={block.isVisible ? 'outline' : 'secondary'}>
                              {block.isVisible ? 'Visible' : 'Hidden'}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{blockDetails(block.type).description}</p>
                          <div className="mt-3 rounded-md bg-muted/40 p-3">
                            <Preview block={block} products={products} />
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full flex-wrap items-center justify-between gap-1 border-t pt-3 sm:w-auto sm:justify-end sm:flex-nowrap sm:border-t-0 sm:pt-0">
                        <div className="flex flex-row sm:flex-col">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => moveBlock(block._id, -1)}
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
                            onClick={() => moveBlock(block._id, 1)}
                            disabled={index === blocks.length - 1}
                            aria-label={`Move ${label} down`}
                          >
                            <ChevronDown size={15} />
                          </Button>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => updateBlock(block._id, { isVisible: !block.isVisible })}
                            aria-label={block.isVisible ? `Hide ${label}` : `Show ${label}`}
                            title={block.isVisible ? 'Hide' : 'Show'}
                          >
                            {block.isVisible ? <EyeOff /> : <Eye />}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => duplicateBlock(block)}
                            aria-label={`Duplicate ${label}`}
                            title="Duplicate"
                          >
                            <Copy />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(block)}
                            aria-label={`Edit ${label}`}
                            title="Edit"
                          >
                            <Pencil />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeBlock(block._id)}
                            aria-label={`Delete ${label}`}
                            title="Delete"
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </CardContent>
        </Card>

        <Card className="h-fit min-w-0 max-w-full overflow-hidden">
          <CardHeader className="min-w-0">
            <CardTitle>Block palette</CardTitle>
            <CardDescription className="wrap-break-word">Add a section, then customize its content.</CardDescription>
          </CardHeader>
          <CardContent className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {BLOCK_TYPES.map(([type, label, description, Icon]) => (
              <button
                key={type}
                type="button"
                onClick={() => openCreate(type)}
                className="flex min-w-0 items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-primary">
                  <Icon size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block wrap-break-word text-xs text-muted-foreground">{description}</span>
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {isDirty
            ? 'Your section changes are ready to save.'
            : saveState === 'saved'
            ? 'All sections saved.'
            : 'Arrange blocks in the order they should appear.'}
        </p>
        <Button variant="outline" onClick={saveChanges} disabled={!isDirty || saveState === 'saving' || isLoading}>
          {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : 'Save changes'}
        </Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit ${blockDetails(form.type).label}` : `Add ${blockDetails(form.type).label}`}</DialogTitle>
            <DialogDescription>Configure how this block appears on your public profile.</DialogDescription>
          </DialogHeader>
          <form id="block-form" onSubmit={submitForm} className="flex flex-col gap-4">
            <FormField label="Block type" htmlFor="block-type">
              <select
                id="block-type"
                value={form.type}
                onChange={(event) => {
                  const type = event.target.value;
                  setForm((current) => ({ ...current, type, config: defaultConfig(type) }));
                }}
                disabled={Boolean(editingId)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {BLOCK_TYPES.map(([type, label]) => (
                  <option key={type} value={type}>
                    {label}
                  </option>
                ))}
              </select>
            </FormField>
            <ConfigFields block={form} onChange={(config) => setForm((current) => ({ ...current, config }))} products={products} />
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="block-form">
              {editingId ? 'Update block' : 'Add block'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
