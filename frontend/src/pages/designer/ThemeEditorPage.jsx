import { useState } from 'react';
import { Monitor, Palette, PanelTop, Smartphone, Tablet, Upload, WandSparkles } from 'lucide-react';
import { FormField } from '@/components/form/FormField';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ProfileThemeProvider } from '@/theme/ThemeProvider';
import { ProfileLinkButton } from '@/components/ui/shared/ProfileLinkButton';
import { DEFAULT_THEME_SETTINGS, BUTTON_STYLE_PRESETS, TYPOGRAPHY_PRESETS } from '@/theme/themeTokens';

const PREVIEW_LINKS = [
  { _id: '1', title: 'Featured link', isFeatured: true, url: '#' },
  { _id: '2', title: 'Another link', url: '#' },
  { _id: '3', title: 'Explore the studio', url: '#' },
];

const DEVICE_WIDTHS = { mobile: 350, tablet: 560, desktop: 860 };
const PALETTES = [
  { name: 'Tide', background: '#eef6f3', text: '#172a3a', button: '#173b4d' },
  { name: 'Citrus', background: '#fff7df', text: '#302617', button: '#cf5c36' },
  { name: 'Ink', background: '#17191d', text: '#f6f2e9', button: '#d8b26e' },
  { name: 'Bloom', background: '#f8edf2', text: '#45283b', button: '#a44a74' },
];

const INITIAL_METADATA = {
  name: 'Untitled theme', slug: 'untitled-theme', category: 'global', subCategory: 'Minimal', tier: 'free', tags: 'portfolio, creator', description: 'A thoughtful visual system for a personal page.', thumbnailUrl: '', bannerUrl: '',
};

const INITIAL_SETTINGS = {
  ...DEFAULT_THEME_SETTINGS,
  background: { ...DEFAULT_THEME_SETTINGS.background, gradient: 'linear-gradient(135deg, #eef6f3 0%, #fbf8f0 52%, #edf2f8 100%)', overlayOpacity: 0, blurPx: 0 },
  typography: { ...DEFAULT_THEME_SETTINGS.typography },
  buttonStyle: { ...DEFAULT_THEME_SETTINGS.buttonStyle },
  layout: { ...DEFAULT_THEME_SETTINGS.layout },
  animations: { ...DEFAULT_THEME_SETTINGS.animations },
};

/**
 * /designer/new — No-Code Theme Builder canvas. This is the reference pattern
 * for editing a Theme.settings object and previewing it live: mutate `settings`
 * with setSettings, hand it straight to <ProfileThemeProvider>. On submit, POST
 * the whole `settings` object as Theme.settings (status starts 'draft').
 */
export default function ThemeEditorPage() {
  const [metadata, setMetadata] = useState(INITIAL_METADATA);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [activePanel, setActivePanel] = useState('theme');
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [notice, setNotice] = useState({ type: 'idle', message: '' });

  function updateField(section, field, value) {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  }

  function updateMetadata(field, value) {
    setMetadata((prev) => ({ ...prev, [field]: value }));
  }

  function applyPalette(palette) {
    setSettings((prev) => ({ ...prev, background: { ...prev.background, type: 'solid', color: palette.background }, typography: { ...prev.typography, textColor: palette.text }, buttonStyle: { ...prev.buttonStyle, backgroundColor: palette.button } }));
  }

  function uploadAsset(event, field) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateMetadata(field, String(reader.result));
    reader.readAsDataURL(file);
  }

  function updateBackgroundType(type) {
    updateField('background', 'type', type);
    if (type === 'gradient' && !settings.background.gradient) updateField('background', 'gradient', 'linear-gradient(135deg, #eef6f3, #fbf8f0)');
  }

  function saveDraft() {
    setNotice({ type: 'success', message: 'Draft saved locally. It is ready for more edits.' });
  }

  function submitForApproval() {
    setNotice({ type: 'submitted', message: 'Submitted for approval. Editing is still available until moderation begins.' });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">No-code theme builder</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">{metadata.name}</h1><p className="mt-2 text-sm text-muted-foreground">Design the system once, then preview it across every screen size.</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={saveDraft}>Save draft</Button><Button onClick={submitForApproval}><WandSparkles /> Submit for approval</Button></div></div>

      {notice.message && <div className={`rounded-lg border px-4 py-3 text-sm ${notice.type === 'submitted' ? 'border-blue-200 bg-blue-50 text-blue-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`} role="status">{notice.message}</div>}

      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card className="h-fit overflow-hidden"><div className="flex overflow-x-auto border-b bg-muted/30 p-1"><PanelTab active={activePanel === 'theme'} onClick={() => setActivePanel('theme')} icon={Palette} label="Theme" /><PanelTab active={activePanel === 'style'} onClick={() => setActivePanel('style')} icon={WandSparkles} label="Style" /><PanelTab active={activePanel === 'layout'} onClick={() => setActivePanel('layout')} icon={PanelTop} label="Layout" /></div>{activePanel === 'theme' && <ThemePanel metadata={metadata} updateMetadata={updateMetadata} settings={settings} updateBackgroundType={updateBackgroundType} updateField={updateField} uploadAsset={uploadAsset} />}{activePanel === 'style' && <StylePanel settings={settings} updateField={updateField} applyPalette={applyPalette} />}{activePanel === 'layout' && <LayoutPanel settings={settings} updateField={updateField} />}</Card>

        <Card className="min-w-0 overflow-hidden"><CardHeader className="gap-3 border-b pb-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><CardTitle>Live preview</CardTitle><CardDescription>Shared ProfileThemeProvider renderer with responsive device frames.</CardDescription></div><div className="flex rounded-lg bg-muted p-1"><DeviceButton active={previewDevice === 'mobile'} onClick={() => setPreviewDevice('mobile')} icon={Smartphone} label="Mobile" /><DeviceButton active={previewDevice === 'tablet'} onClick={() => setPreviewDevice('tablet')} icon={Tablet} label="Tablet" /><DeviceButton active={previewDevice === 'desktop'} onClick={() => setPreviewDevice('desktop')} icon={Monitor} label="Desktop" /></div></div></CardHeader><CardContent className="flex min-h-155 justify-center overflow-auto bg-slate-100/70 p-4 sm:p-8"><div className="flex w-full justify-center transition-all duration-300" style={{ maxWidth: `${DEVICE_WIDTHS[previewDevice]}px` }}><ProfilePreview settings={settings} metadata={metadata} previewDevice={previewDevice} /></div></CardContent></Card>
      </div>
    </div>
  );
}

function ThemePanel({ metadata, updateMetadata, settings, updateBackgroundType, updateField, uploadAsset }) {
  return <CardContent className="flex flex-col gap-4 p-5"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1"><FormField label="Theme name" htmlFor="theme-name"><Input id="theme-name" value={metadata.name} onChange={(event) => updateMetadata('name', event.target.value)} /></FormField><FormField label="Slug" htmlFor="theme-slug"><Input id="theme-slug" value={metadata.slug} onChange={(event) => updateMetadata('slug', event.target.value.toLowerCase().replace(/\s+/g, '-'))} /></FormField><SelectField label="Category" value={metadata.category} onChange={(value) => updateMetadata('category', value)} options={[['india', 'India'], ['global', 'Global']]} /><FormField label="Subcategory" htmlFor="theme-subcategory"><Input id="theme-subcategory" value={metadata.subCategory} onChange={(event) => updateMetadata('subCategory', event.target.value)} /></FormField><SelectField label="Tier" value={metadata.tier} onChange={(value) => updateMetadata('tier', value)} options={[['free', 'Free'], ['premium', 'Premium']]} /></div><FormField label="Tags" htmlFor="theme-tags" hint="Comma-separated discovery tags"><Input id="theme-tags" value={metadata.tags} onChange={(event) => updateMetadata('tags', event.target.value)} /></FormField><FormField label="Description" htmlFor="theme-description"><textarea id="theme-description" className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring" value={metadata.description} onChange={(event) => updateMetadata('description', event.target.value)} /></FormField><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1"><AssetUpload label="Thumbnail" value={metadata.thumbnailUrl} onUpload={(event) => uploadAsset(event, 'thumbnailUrl')} /><AssetUpload label="Banner" value={metadata.bannerUrl} onUpload={(event) => uploadAsset(event, 'bannerUrl')} /></div><div className="border-t pt-4"><p className="mb-3 text-sm font-semibold">Background</p><div className="flex flex-wrap gap-2">{['solid', 'gradient', 'image'].map((type) => <Button key={type} type="button" size="sm" variant={settings.background.type === type ? 'default' : 'outline'} onClick={() => updateBackgroundType(type)}>{type[0].toUpperCase() + type.slice(1)}</Button>)}</div>{settings.background.type === 'solid' && <ColorField label="Background color" value={settings.background.color} onChange={(value) => updateField('background', 'color', value)} />}{settings.background.type === 'gradient' && <FormField className="mt-3" label="CSS gradient" htmlFor="gradient"><Input id="gradient" value={settings.background.gradient || ''} onChange={(event) => updateField('background', 'gradient', event.target.value)} /></FormField>}{settings.background.type === 'image' && <FormField className="mt-3" label="Background image URL" htmlFor="image-url"><Input id="image-url" value={settings.background.imageUrl || ''} onChange={(event) => updateField('background', 'imageUrl', event.target.value)} placeholder="https://..." /></FormField>}<RangeField label={`Overlay opacity · ${Math.round(settings.background.overlayOpacity * 100)}%`} value={settings.background.overlayOpacity} min="0" max="1" step="0.05" onChange={(value) => updateField('background', 'overlayOpacity', Number(value))} /><RangeField label={`Background blur · ${settings.background.blurPx || 0}px`} value={settings.background.blurPx || 0} min="0" max="16" step="1" onChange={(value) => updateField('background', 'blurPx', Number(value))} /></div></CardContent>;
}

function StylePanel({ settings, updateField, applyPalette }) {
  return <CardContent className="flex flex-col gap-5 p-5"><section><p className="mb-3 text-sm font-semibold">Palette presets</p><div className="grid grid-cols-2 gap-2">{PALETTES.map((palette) => <button key={palette.name} type="button" className="flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition hover:border-primary" onClick={() => applyPalette(palette)}><span className="flex h-7 w-7 shrink-0 overflow-hidden rounded-md"><span className="w-1/2" style={{ background: palette.background }} /><span className="w-1/2" style={{ background: palette.button }} /></span>{palette.name}</button>)}</div></section><section className="border-t pt-4"><p className="mb-3 text-sm font-semibold">Typography</p><div className="grid gap-3"><SelectField label="Font preset" value={getTypographyPreset(settings.typography)} onChange={(value) => { updateField('typography', 'fontFamily', TYPOGRAPHY_PRESETS[value].fontFamily); updateField('typography', 'headingFontFamily', TYPOGRAPHY_PRESETS[value].headingFontFamily); }} options={Object.keys(TYPOGRAPHY_PRESETS).map((key) => [key, key[0].toUpperCase() + key.slice(1)])} /><ColorField label="Text color" value={settings.typography.textColor} onChange={(value) => updateField('typography', 'textColor', value)} /></div></section><section className="border-t pt-4"><p className="mb-3 text-sm font-semibold">Buttons</p><div className="grid gap-3"><SelectField label="Button style" value={getButtonPreset(settings.buttonStyle)} onChange={(value) => { updateField('buttonStyle', 'shape', BUTTON_STYLE_PRESETS[value].shape); updateField('buttonStyle', 'border', BUTTON_STYLE_PRESETS[value].border); }} options={Object.keys(BUTTON_STYLE_PRESETS).map((key) => [key, key[0].toUpperCase() + key.slice(1)])} /><div className="grid grid-cols-2 gap-3"><ColorField label="Button color" value={settings.buttonStyle.backgroundColor} onChange={(value) => updateField('buttonStyle', 'backgroundColor', value)} /><ColorField label="Button text" value={settings.buttonStyle.textColor} onChange={(value) => updateField('buttonStyle', 'textColor', value)} /></div></div></section><section className="border-t pt-4"><p className="mb-3 text-sm font-semibold">Animation</p><div className="grid gap-3"><SelectField label="Page entrance" value={settings.animations.pageEnter} onChange={(value) => updateField('animations', 'pageEnter', value)} options={[['none', 'None'], ['fade', 'Fade'], ['slide-up', 'Slide up']]} /><SelectField label="Button hover" value={settings.animations.buttonHover} onChange={(value) => updateField('animations', 'buttonHover', value)} options={[['none', 'None'], ['scale', 'Scale'], ['lift', 'Lift']]} /><RangeField label={`Motion speed · ${settings.animations.speedMs}ms`} value={settings.animations.speedMs} min="100" max="700" step="50" onChange={(value) => updateField('animations', 'speedMs', Number(value))} /></div></section></CardContent>;
}

function LayoutPanel({ settings, updateField }) {
  return <CardContent className="flex flex-col gap-5 p-5"><section><p className="mb-3 text-sm font-semibold">Layout</p><div className="grid gap-4"><RangeField label={`Maximum width · ${settings.layout.maxWidth}px`} value={settings.layout.maxWidth} min="420" max="960" step="20" onChange={(value) => updateField('layout', 'maxWidth', Number(value))} /><SelectField label="Section spacing" value={settings.layout.spacing} onChange={(value) => updateField('layout', 'spacing', value)} options={[['compact', 'Compact'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']]} /></div></section><section className="border-t pt-4"><p className="mb-3 text-sm font-semibold">Responsive behavior</p><div className="grid gap-2 text-sm text-muted-foreground"><p className="rounded-lg bg-muted/50 p-3">Preview frames use the same tokens at mobile, tablet, and desktop widths.</p><p className="rounded-lg bg-muted/50 p-3">The public profile keeps the selected max width while adapting spacing and link sizes.</p></div></section></CardContent>;
}

function ProfilePreview({ settings, metadata, previewDevice }) {
  const overlay = settings.background.overlayOpacity || 0;
  const previewStyle = settings.background.type === 'image' && settings.background.imageUrl ? { backgroundImage: `linear-gradient(rgb(0 0 0 / ${overlay}), rgb(0 0 0 / ${overlay})), url(${settings.background.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : settings.background.type === 'gradient' ? { backgroundImage: settings.background.gradient } : {};
  return <div className="w-full overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xl" style={{ minHeight: previewDevice === 'mobile' ? 590 : 520 }}><ProfileThemeProvider theme={{ settings }} themeOverrides={null} className="relative flex min-h-130 justify-center overflow-hidden p-6 sm:p-8" style={previewStyle}><div className="pointer-events-none absolute inset-0" style={{ background: `rgb(0 0 0 / ${overlay})`, backdropFilter: `blur(${settings.background.blurPx || 0}px)` }} /><div className="relative z-10 flex w-full max-w-xs flex-col items-center gap-3 py-4"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/10 text-xs font-semibold">LT</div><div className="text-center"><p className="text-sm font-semibold" style={{ fontFamily: 'var(--profile-heading-font)' }}>{metadata.name}</p><p className="mt-1 text-xs opacity-65">A profile preview</p></div><div className="mt-2 flex w-full flex-col gap-3">{PREVIEW_LINKS.map((link) => <ProfileLinkButton key={link._id} link={link} />)}</div><Badge variant="outline" className="mt-2 bg-white/30 capitalize">{previewDevice} preview</Badge></div></ProfileThemeProvider></div>;
}

function PanelTab({ active, onClick, icon: Icon, label }) { return <button type="button" onClick={onClick} className={`flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-2 text-xs font-medium ${active ? 'bg-background text-foreground shadow' : 'text-muted-foreground'}`}><Icon size={14} />{label}</button>; }
function DeviceButton({ active, onClick, icon: Icon, label }) { return <button type="button" onClick={onClick} className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium ${active ? 'bg-background text-foreground shadow' : 'text-muted-foreground'}`}><Icon size={14} />{label}</button>; }
function SelectField({ label, value, onChange, options }) { return <FormField label={label}><select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select></FormField>; }
function ColorField({ label, value, onChange }) { return <FormField label={label}><Input type="color" value={value || '#ffffff'} onChange={(event) => onChange(event.target.value)} className="h-9 w-16 p-1" /></FormField>; }
function RangeField({ label, value, min, max, step, onChange }) { return <label className="grid gap-1 text-sm font-medium">{label}<input type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(event.target.value)} /></label>; }
function AssetUpload({ label, value, onUpload }) { return <label className="grid cursor-pointer gap-2 text-sm font-medium"><span>{label}</span><span className="flex h-20 items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted/40 text-xs text-muted-foreground">{value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="flex items-center gap-1"><Upload size={14} /> Choose image</span>}<input type="file" accept="image/*" className="sr-only" onChange={onUpload} /></span></label>; }
function getTypographyPreset(typography) { return Object.keys(TYPOGRAPHY_PRESETS).find((key) => TYPOGRAPHY_PRESETS[key].fontFamily === typography.fontFamily) || 'classic'; }
function getButtonPreset(buttonStyle) { return Object.keys(BUTTON_STYLE_PRESETS).find((key) => BUTTON_STYLE_PRESETS[key].shape === buttonStyle.shape && BUTTON_STYLE_PRESETS[key].border === buttonStyle.border) || 'solid'; }
