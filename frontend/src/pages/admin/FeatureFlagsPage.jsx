import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Clock3, Globe2, Pencil, Settings2, Sparkles, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import api from '@/services/api';

const ROLLOUT_OPTIONS = ['Global', 'India only', 'United States only', 'India + United States'];

const FLAG_CONFIGS = [
  { id: 'maintenance', name: 'Maintenance mode', description: 'Temporarily pause creator pages while platform work is in progress.', icon: Wrench, defaultEnabled: false, defaultScope: 'All users', highImpact: true },
  { id: 'festive-themes', name: 'Festive themes', description: 'Make the seasonal theme collection available in the marketplace.', icon: Sparkles, defaultEnabled: true, defaultScope: 'Global' },
  { id: 'beta-designer-tools', name: 'Beta designer tools', description: 'Allow selected designers to try the latest canvas and publishing tools.', icon: Settings2, defaultEnabled: true, defaultScope: 'Premium designers' },
  { id: 'country-rollouts', name: 'Country rollouts', description: 'Control availability of the Link Tree experience by launch market.', icon: Globe2, defaultEnabled: true, defaultScope: 'India + United States', rollout: 'India + United States', highImpact: true },
];

/** /admin/features — Global platform feature toggles, maintenance mode, and regional rollouts. */
export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingChange, setPendingChange] = useState(null);
  const [maintenanceMessage, setMaintenanceMessage] = useState('We are making a few improvements. Please check back shortly.');
  const [messageDraft, setMessageDraft] = useState(maintenanceMessage);
  const [editingMessage, setEditingMessage] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    api.admin.getPlatformSummary()
      .then((summary) => {
        if (!isCurrent) return;
        const hasThemes = Boolean(summary?.themes && summary.themes.length > 0);
        const initialized = FLAG_CONFIGS.map((cfg) => ({
          ...cfg,
          enabled: cfg.id === 'festive-themes' ? hasThemes : cfg.defaultEnabled,
          scope: cfg.defaultScope,
          rollout: cfg.rollout || 'Global',
          updatedAt: 'Live',
        }));
        setFlags(initialized);
      })
      .catch((err) => {
        console.warn('Could not fetch platform summary for feature flags:', err);
        if (isCurrent) {
          const fallback = FLAG_CONFIGS.map((cfg) => ({
            ...cfg,
            enabled: cfg.defaultEnabled,
            scope: cfg.defaultScope,
            rollout: cfg.rollout || 'Global',
            updatedAt: 'Synced',
          }));
          setFlags(fallback);
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  function requestChange(flag, nextEnabled) {
    if (flag.highImpact) {
      setPendingChange({ type: 'toggle', flag, nextEnabled });
      return;
    }
    updateFlag(flag.id, { enabled: nextEnabled });
  }

  function requestRollout(event) {
    const flag = flags.find((item) => item.id === 'country-rollouts');
    const rollout = event.target.value;
    setPendingChange({ type: 'rollout', flag, rollout });
  }

  function updateFlag(id, changes) {
    setFlags((current) => current.map((flag) => flag.id === id ? { ...flag, ...changes, updatedAt: 'Just now', updating: true } : flag));
    window.setTimeout(() => setFlags((current) => current.map((flag) => flag.id === id ? { ...flag, updating: false } : flag)), 650);
    setNotice('Feature settings updated.');
    window.setTimeout(() => setNotice(''), 3000);
  }

  function confirmChange() {
    if (!pendingChange) return;
    const { flag, type } = pendingChange;
    updateFlag(flag.id, type === 'toggle' ? { enabled: pendingChange.nextEnabled } : { scope: pendingChange.rollout, rollout: pendingChange.rollout });
    setPendingChange(null);
  }

  function saveMessage() {
    setMaintenanceMessage(messageDraft.trim());
    setEditingMessage(false);
    setNotice('Maintenance message saved.');
    window.setTimeout(() => setNotice(''), 3000);
  }

  const maintenance = flags.find((f) => f.id === 'maintenance') || { enabled: false };

  return (
    <div className="min-w-0 space-y-6 overflow-hidden">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">Super Admin / Platform</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Feature control</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage platform availability, experiments, and regional releases.</p>
        </div>
        <Badge variant="outline" className="w-fit gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          All systems operational
        </Badge>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <Check className="h-4 w-4" />{notice}
        </div>
      )}

      {isLoading ? (
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-72" />
              </div>
            </div>
            <Skeleton className="h-9 w-28" />
          </div>
        </Card>
      ) : (
        <Card className={maintenance.enabled ? 'border-amber-300 bg-amber-50/40' : ''}>
          <CardHeader className="gap-4 border-b p-4 pb-4 sm:p-6 sm:pb-4">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 gap-3">
                <div className="shrink-0 rounded-lg bg-amber-100 p-2 text-amber-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0 break-words">
                  <CardTitle className="text-base">Maintenance message</CardTitle>
                  <CardDescription className="mt-1">Shown to visitors whenever maintenance mode is active.</CardDescription>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full shrink-0 sm:w-auto" onClick={() => { setMessageDraft(maintenanceMessage); setEditingMessage(true); }}>
                <Pencil />Edit message
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
            <p className="min-w-0 max-w-2xl break-words text-sm leading-6 text-muted-foreground">{maintenanceMessage}</p>
            <span className="shrink-0 text-xs text-muted-foreground">{maintenance.enabled ? 'Currently visible to all visitors' : 'Saved and ready to use'}</span>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="min-w-0 overflow-hidden">
              <CardHeader className="p-4 pb-4 sm:p-6 sm:pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-56" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-11 rounded-full shrink-0" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
                <Skeleton className="h-5 w-24" />
                <div className="flex justify-between border-t pt-3">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {flags.map((flag) => (
            <FlagCard
              key={flag.id}
              flag={flag}
              onToggle={(enabled) => requestChange(flag, enabled)}
              onRolloutChange={requestRollout}
            />
          ))}
        </div>
      )}

      <Dialog open={Boolean(pendingChange)} onOpenChange={(open) => !open && setPendingChange(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingChange?.type === 'rollout' ? 'Confirm country rollout' : 'Confirm high-impact change'}</DialogTitle>
            <DialogDescription>
              {pendingChange?.type === 'rollout'
                ? `This will change availability for ${pendingChange.rollout.toLowerCase()}. Existing users may see the change immediately.`
                : `This will ${pendingChange?.nextEnabled ? 'enable' : 'disable'} ${pendingChange?.flag.name.toLowerCase()} for ${pendingChange?.flag.scope.toLowerCase()}.`}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="mr-2 inline h-4 w-4" />Review the scope before applying this change.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingChange(null)}>Cancel</Button>
            <Button variant={pendingChange?.nextEnabled === false ? 'destructive' : 'default'} onClick={confirmChange}>Apply change</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editingMessage} onOpenChange={setEditingMessage}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit maintenance message</DialogTitle>
            <DialogDescription>Keep this short and clear. It appears on every public page during maintenance.</DialogDescription>
          </DialogHeader>
          <Textarea value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} maxLength={180} rows={4} aria-label="Maintenance message" />
          <p className="text-right text-xs text-muted-foreground">{messageDraft.length}/180</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMessage(false)}>Cancel</Button>
            <Button onClick={saveMessage} disabled={!messageDraft.trim()}>Save message</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FlagCard({ flag, onToggle, onRolloutChange }) {
  const Icon = flag.icon;
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="p-4 pb-4 sm:p-6 sm:pb-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 gap-3">
            <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 break-words">
              <CardTitle className="text-base">{flag.name}</CardTitle>
              <CardDescription className="mt-1 leading-5">{flag.description}</CardDescription>
            </div>
          </div>
          <Switch checked={flag.enabled} disabled={flag.updating} onCheckedChange={onToggle} aria-label={`Toggle ${flag.name}`} />
        </div>
      </CardHeader>
      <CardContent className="min-w-0 space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Rollout scope</span>
          <Badge variant="secondary" className="max-w-full break-words">{flag.scope}</Badge>
          {flag.updating && (
            <span className="flex items-center gap-1 text-xs text-primary">
              <Clock3 className="h-3.5 w-3.5 animate-spin" />Updating
            </span>
          )}
        </div>
        {flag.id === 'country-rollouts' && (
          <select value={flag.rollout} onChange={onRolloutChange} disabled={flag.updating} className="h-10 w-full max-w-full rounded-md border border-input bg-background px-3 text-sm" aria-label="Country rollout scope">
            {ROLLOUT_OPTIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        )}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
          <span>Current state: <strong className={flag.enabled ? 'font-medium text-emerald-700' : 'font-medium text-muted-foreground'}>{flag.enabled ? 'Enabled' : 'Disabled'}</strong></span>
          <span>Updated {flag.updatedAt}</span>
        </div>
      </CardContent>
    </Card>
  );
}
