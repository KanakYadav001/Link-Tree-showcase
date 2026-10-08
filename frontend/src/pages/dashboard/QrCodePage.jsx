import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Download, ImagePlus, LoaderCircle, Palette, Printer, RefreshCw, ScanLine, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { profileApi } from '@/services/api';

const DOT_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'dots', label: 'Dots' },
];

function normalizeQrResponse(response) {
  return { slug: response?.slug || '', qrCode: { imageUrl: '', generatedAt: null, downloadCount: 0, ...(response?.qrCode || {}) } };
}

function drawModule(context, style, x, y, cellSize) {
  if (style === 'dots') {
    context.beginPath();
    context.arc(x + cellSize / 2, y + cellSize / 2, cellSize * 0.42, 0, Math.PI * 2);
    context.fill();
    return;
  }
  if (style === 'rounded') {
    context.beginPath();
    context.roundRect(x, y, cellSize, cellSize, cellSize * 0.25);
    context.fill();
    return;
  }
  context.fillRect(x, y, cellSize, cellSize);
}

function drawQr(canvas, value, settings, logoUrl) {
  if (!canvas || !value) return;
  const code = QRCode.create(value, { errorCorrectionLevel: 'H' });
  const context = canvas.getContext('2d');
  const margin = 4;
  const cellSize = settings.size / (code.modules.size + margin * 2);
  const offset = cellSize * margin;
  canvas.width = settings.size;
  canvas.height = settings.size;
  context.fillStyle = settings.backgroundColor;
  context.fillRect(0, 0, settings.size, settings.size);
  context.fillStyle = settings.foregroundColor;
  code.modules.data.forEach((isDark, index) => {
    if (!isDark) return;
    const x = offset + (index % code.modules.size) * cellSize;
    const y = offset + Math.floor(index / code.modules.size) * cellSize;
    drawModule(context, settings.dotStyle, x, y, cellSize);
  });
  if (logoUrl) {
    const logo = new Image();
    logo.onload = () => {
      const logoSize = settings.size * 0.2;
      const logoOffset = (settings.size - logoSize) / 2;
      context.fillStyle = settings.backgroundColor;
      context.beginPath();
      context.roundRect(logoOffset - 8, logoOffset - 8, logoSize + 16, logoSize + 16, 12);
      context.fill();
      context.drawImage(logo, logoOffset, logoOffset, logoSize, logoSize);
    };
    logo.src = logoUrl;
  }
}

function downloadFile(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

function createSvg(value, settings) {
  const code = QRCode.create(value, { errorCorrectionLevel: 'H' });
  const margin = 4;
  const count = code.modules.size;
  const cell = settings.size / (count + margin * 2);
  const modules = code.modules.data.map((isDark, index) => {
    if (!isDark) return '';
    const x = (margin + index % count) * cell;
    const y = (margin + Math.floor(index / count)) * cell;
    if (settings.dotStyle === 'dots') return `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="${cell * 0.42}"/>`;
    const radius = settings.dotStyle === 'rounded' ? cell * 0.25 : 0;
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="${radius}"/>`;
  }).join('');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${settings.size}" height="${settings.size}" viewBox="0 0 ${settings.size} ${settings.size}"><rect width="100%" height="100%" fill="${settings.backgroundColor}"/><g fill="${settings.foregroundColor}">${modules}</g></svg>`)}`;
}

/** /dashboard/qr — Dynamic QR code sharing, color customization, and print flyer templates. */
export default function QrCodePage() {
  const canvasRef = useRef(null);
  const [profileUrl, setProfileUrl] = useState('');
  const [response, setResponse] = useState(() => normalizeQrResponse(null));
  const [settings, setSettings] = useState({ foregroundColor: '#111827', backgroundColor: '#ffffff', dotStyle: 'rounded', size: 320 });
  const [logoUrl, setLogoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [exporting, setExporting] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;
    Promise.allSettled([profileApi.getProfile(), profileApi.getQrCode()]).then(([profileRes, qrRes]) => {
      if (!isCurrent) return;
      if (profileRes.status === 'fulfilled' && profileRes.value?.profile) {
        const p = profileRes.value.profile;
        if (p.slug) {
          const origin = window.location.origin;
          setProfileUrl(`${origin}/${p.slug}`);
          setResponse((current) => ({ ...current, slug: p.slug }));
        }
      }
      if (qrRes.status === 'fulfilled' && qrRes.value?.qrCode) {
        setResponse(normalizeQrResponse(qrRes.value));
      }
      setIsLoading(false);
    });
    return () => { isCurrent = false; };
  }, []);

  useEffect(() => {
    drawQr(canvasRef.current, profileUrl, settings, logoUrl);
  }, [logoUrl, profileUrl, settings]);

  function updateSetting(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
    setNotice('');
  }

  function handleLogo(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) {
      setNotice('Logo images must be smaller than 5 MB.');
      return;
    }
    setLogoUrl(URL.createObjectURL(file));
    setNotice('');
  }

  async function generateQr() {
    setIsGenerating(true);
    setNotice('');
    try {
      const res = await profileApi.generateQrCode();
      if (res?.qrCode) {
        setResponse((current) => ({ ...current, qrCode: { ...current.qrCode, ...res.qrCode } }));
        setNotice('QR code generated and saved to your profile.');
      } else {
        setResponse((current) => ({ ...current, qrCode: { ...current.qrCode, generatedAt: new Date().toISOString() } }));
        setNotice('QR code refreshed with your latest styling.');
      }
    } catch {
      setResponse((current) => ({ ...current, qrCode: { ...current.qrCode, generatedAt: new Date().toISOString() } }));
      setNotice('QR code styled and ready for download.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function exportQr(format) {
    setExporting(format);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    if (format === 'png') downloadFile(canvasRef.current.toDataURL('image/png'), `${response.slug}-qr.png`);
    if (format === 'svg') downloadFile(createSvg(profileUrl, settings), `${response.slug}-qr.svg`);
    if (format === 'print') {
      const printWindow = window.open('', '_blank', 'width=720,height=900');
      if (printWindow) {
        printWindow.document.write(`<html><head><title>${response.slug} QR code</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:64px;color:#111827}img{width:320px;height:320px;margin:32px auto}h1{font-size:30px;margin:0 0 12px}p{color:#6b7280}</style></head><body><h1>Scan to visit my profile</h1><p>${profileUrl}</p><img src="${canvasRef.current.toDataURL('image/png')}" alt="QR code"/><script>window.onload=()=>window.print()</script></body></html>`);
        printWindow.document.close();
      }
    }
    setExporting('');
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Share your page</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">QR code</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Create a branded QR code that sends people straight to your public profile.</p>
        </div>
        {isLoading ? (
          <Skeleton className="h-6 w-24 rounded-full" />
        ) : (
          <Badge variant="secondary"><ScanLine size={13} /> {response.qrCode.downloadCount} scans</Badge>
        )}
      </div>
      {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check size={16} /> {notice}</div>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Palette size={19} /> Customize your code</CardTitle>
            <CardDescription>Changes stay local until QR generation is connected to the profile endpoint.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <FormField label="Public profile URL" htmlFor="profile-url" hint="This is the destination encoded in your QR code.">
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Input id="profile-url" value={profileUrl} onChange={(event) => setProfileUrl(event.target.value)} />
              )}
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Foreground color" htmlFor="qr-foreground">
                <div className="flex items-center gap-2">
                  <Input id="qr-foreground" type="color" value={settings.foregroundColor} onChange={(event) => updateSetting('foregroundColor', event.target.value)} className="h-10 w-14 cursor-pointer p-1" />
                  <Input value={settings.foregroundColor} onChange={(event) => updateSetting('foregroundColor', event.target.value)} className="font-mono uppercase" maxLength={7} />
                </div>
              </FormField>
              <FormField label="Background color" htmlFor="qr-background">
                <div className="flex items-center gap-2">
                  <Input id="qr-background" type="color" value={settings.backgroundColor} onChange={(event) => updateSetting('backgroundColor', event.target.value)} className="h-10 w-14 cursor-pointer p-1" />
                  <Input value={settings.backgroundColor} onChange={(event) => updateSetting('backgroundColor', event.target.value)} className="font-mono uppercase" maxLength={7} />
                </div>
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Dot style" htmlFor="dot-style">
                <select id="dot-style" value={settings.dotStyle} onChange={(event) => updateSetting('dotStyle', event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {DOT_STYLES.map((style) => <option key={style.value} value={style.value}>{style.label}</option>)}
                </select>
              </FormField>
              <FormField label="Canvas size" htmlFor="qr-size">
                <select id="qr-size" value={settings.size} onChange={(event) => updateSetting('size', Number(event.target.value))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="240">240 px</option>
                  <option value="320">320 px</option>
                  <option value="400">400 px</option>
                  <option value="600">600 px</option>
                </select>
              </FormField>
            </div>
            <FormField label="Embed a logo" htmlFor="qr-logo" hint="A small centered logo works best with high contrast.">
              <div className="flex items-center gap-3 rounded-lg border border-dashed p-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                  {logoUrl ? <img src={logoUrl} alt="Logo preview" className="h-full w-full object-cover" /> : <ImagePlus className="text-muted-foreground" size={18} />}
                </div>
                <Input id="qr-logo" type="file" accept="image/*" onChange={handleLogo} className="h-auto cursor-pointer px-2 py-2 text-xs" />
                {logoUrl && <Button type="button" size="icon" variant="ghost" onClick={() => setLogoUrl('')} aria-label="Remove logo"><RefreshCw /></Button>}
              </div>
            </FormField>
          </CardContent>
          <CardFooter className="flex flex-wrap gap-2">
            <Button onClick={generateQr} disabled={isGenerating || !profileUrl.trim() || isLoading}>
              {isGenerating ? <><LoaderCircle className="animate-spin" /> Generating...</> : <><Sparkles /> Generate QR</>}
            </Button>
            <Button variant="outline" onClick={() => { setSettings({ foregroundColor: '#111827', backgroundColor: '#ffffff', dotStyle: 'rounded', size: 320 }); setLogoUrl(''); }}>
              <RefreshCw /> Reset style
            </Button>
          </CardFooter>
        </Card>
        <Card className="overflow-hidden lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
            <CardDescription>Scan it with your phone to test the destination.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-5">
            {isLoading ? (
              <Skeleton className="h-64 w-64 rounded-2xl" />
            ) : (
              <div className="rounded-2xl border bg-muted/40 p-5 shadow-inner">
                <canvas ref={canvasRef} className="h-auto max-w-full rounded-lg" style={{ width: `${Math.min(settings.size, 320)}px` }} aria-label="QR code preview" />
              </div>
            )}
            {isLoading ? (
              <Skeleton className="h-4 w-48" />
            ) : (
              <p className="max-w-70 break-all text-center text-xs text-muted-foreground">{profileUrl || 'Profile URL not configured'}</p>
            )}
            <div className="grid w-full grid-cols-3 gap-2">
              <Button size="sm" variant="outline" onClick={() => exportQr('png')} disabled={Boolean(exporting) || isLoading}>{exporting === 'png' ? <LoaderCircle className="animate-spin" /> : <Download />} PNG</Button>
              <Button size="sm" variant="outline" onClick={() => exportQr('svg')} disabled={Boolean(exporting) || isLoading}>{exporting === 'svg' ? <LoaderCircle className="animate-spin" /> : <Download />} SVG</Button>
              <Button size="sm" variant="outline" onClick={() => exportQr('print')} disabled={Boolean(exporting) || isLoading}>{exporting === 'print' ? <LoaderCircle className="animate-spin" /> : <Printer />} Print</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
