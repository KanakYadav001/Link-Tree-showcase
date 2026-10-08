import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Eye, Globe, Laptop, MousePointerClick, Package, RefreshCw, Smartphone, Tablet, TrendingUp, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { analyticsApi } from '@/services/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const METRICS = [
  { key: 'totalVisits', label: 'Total visits', icon: Eye, format: (value) => value.toLocaleString('en-IN') },
  { key: 'totalClicks', label: 'Total clicks', icon: MousePointerClick, format: (value) => value.toLocaleString('en-IN') },
  { key: 'uniqueVisitors', label: 'Unique visitors', icon: Users, format: (value) => value.toLocaleString('en-IN') },
  { key: 'ctr', label: 'Click-through rate', icon: TrendingUp, format: (value) => `${value.toFixed(1)}%` },
];

const DEVICE_ICONS = { Mobile: Smartphone, Desktop: Laptop, Tablet };
const PERIODS = ['Today', '7 Days', '30 Days', '90 Days'];

function dateLabel(value, options = { month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat('en-IN', options).format(new Date(`${value}T00:00:00`));
}

function compact(value) {
  return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

function VisitsChart({ points, selectedPoint, onSelect }) {
  const values = points.map((point) => point.totalVisits);
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  const range = Math.max(max - min, 1);
  const step = points.length > 1 ? 700 / (points.length - 1) : 700;
  const plotted = points.map((point, index) => ({ ...point, x: index * step, y: 220 - ((point.totalVisits - min) / range) * 165 }));
  const line = plotted.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="relative" onMouseLeave={() => onSelect(null)}>
      <svg viewBox="0 0 700 250" className="h-64 w-full overflow-visible" role="img" aria-label={`Daily visits chart from ${dateLabel(points[0].date)} to ${dateLabel(points[points.length - 1].date)}. Highest value ${max} visits.`}>
        <title>Daily profile visits</title>
        <defs><linearGradient id="analytics-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" /><stop offset="100%" stopColor="#2563eb" stopOpacity="0" /></linearGradient></defs>
        {[35, 80, 125, 170, 220].map((y) => <line key={y} x1="0" x2="700" y1={y} y2={y} stroke="currentColor" className="text-border" strokeDasharray="3 5" />)}
        <polygon points={`${line} 700,220 0,220`} fill="url(#analytics-area)" />
        <polyline points={line} fill="none" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {plotted.map((point) => <circle key={point.date} cx={point.x} cy={point.y} r={selectedPoint?.date === point.date ? 8 : 5} fill="#2563eb" stroke="white" strokeWidth="3" tabIndex="0" role="button" aria-label={`${dateLabel(point.date)}: ${point.totalVisits} visits`} onMouseEnter={() => onSelect(point)} onFocus={() => onSelect(point)} onBlur={() => onSelect(null)} />)}
      </svg>
      <div className="grid grid-cols-4 gap-2 text-xs text-muted-foreground sm:grid-cols-7">{points.map((point) => <span key={point.date} className="text-center">{dateLabel(point.date)}</span>)}</div>
      {selectedPoint && <div className="pointer-events-none absolute left-1/2 top-2 rounded-lg border bg-background px-3 py-2 text-xs shadow-lg"><p className="font-semibold">{dateLabel(selectedPoint.date, { weekday: 'short', month: 'short', day: 'numeric' })}</p><p className="mt-1 text-muted-foreground">{selectedPoint.totalVisits.toLocaleString('en-IN')} visits · {selectedPoint.totalClicks.toLocaleString('en-IN')} clicks</p></div>}
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-16 rounded-full" />
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </Card>
        <Card className="p-6 space-y-4">
          <Skeleton className="h-6 w-32" />
          <div className="space-y-3 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-10" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function AnalyticsState({ state, onRetry }) {
  if (state === 'error') return <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center"><p className="font-semibold">Analytics could not load</p><p className="max-w-sm text-sm text-muted-foreground">The analytics service did not return a usable response.</p><Button variant="outline" onClick={onRetry}><RefreshCw /> Try again</Button></div>;
  return <div className="flex min-h-80 flex-col items-center justify-center gap-3 text-center"><BarChart3 className="text-muted-foreground" /><p className="font-semibold">No analytics yet</p><p className="max-w-sm text-sm text-muted-foreground">Daily rollups will appear after visitors interact with your profile.</p></div>;
}

/** /dashboard/analytics — API-ready analytics overview backed by local rollup-shaped mocks. */
export default function AnalyticsPage() {
  const [period, setPeriod] = useState('30 Days');
  const [state, setState] = useState('loading');
  const [analytics, setAnalytics] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setState('loading');
    setSelectedPoint(null);
    Promise.all([analyticsApi.getOverview(period), analyticsApi.getDaily(period)])
      .then(([overview, daily]) => {
        if (!isCurrent) return;
        setAnalytics({ ...overview, daily: daily.daily || overview.daily || [] });
        setState('ready');
      })
      .catch(() => {
        if (isCurrent) setState('error');
      });
    return () => { isCurrent = false; };
  }, [period, refreshKey]);

  function refresh() {
    setRefreshKey((current) => current + 1);
  }

  const summary = useMemo(() => {
    if (!analytics?.daily?.length) return { highest: 0, average: 0 };
    const visits = analytics.daily.map((point) => point.totalVisits);
    return { highest: Math.max(...visits), average: Math.round(visits.reduce((total, value) => total + value, 0) / visits.length) };
  }, [analytics]);

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Insights</p><h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight">Analytics</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Understand how visitors find, explore, and convert through your profile.</p></div><div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="icon" onClick={refresh} aria-label="Refresh analytics" title="Refresh analytics"><RefreshCw /></Button>{PERIODS.map((item) => <Button key={item} size="sm" variant={period === item ? 'default' : 'outline'} onClick={() => setPeriod(item)}>{item}</Button>)}</div></div>
      {state === 'loading' ? (
        <AnalyticsSkeleton />
      ) : state !== 'ready' ? (
        <Card><CardContent><AnalyticsState state={state} onRetry={refresh} /></CardContent></Card>
      ) : (
        <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{METRICS.map((metric, index) => { const Icon = metric.icon; return <motion.div key={metric.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}><Card className="h-full"><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm text-muted-foreground">{metric.label}</p><p className="mt-2 text-2xl font-semibold">{metric.format(analytics.overview[metric.key])}</p><Badge className="mt-3 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">+{analytics.overview.change.toFixed(1)}%</Badge></div><div className="rounded-xl bg-primary/10 p-3 text-primary"><Icon size={19} /></div></CardContent></Card></motion.div>; })}</div>
        <div className="grid gap-6 xl:grid-cols-3"><Card className="xl:col-span-2"><CardHeader><div className="flex items-start justify-between gap-3"><div><CardTitle className="flex items-center gap-2"><BarChart3 size={19} /> Profile visits</CardTitle><CardDescription>Daily rollup from {dateLabel(analytics.daily[0].date)} to {dateLabel(analytics.daily[analytics.daily.length - 1].date)}</CardDescription></div><Badge variant="outline">{period}</Badge></div></CardHeader><CardContent><VisitsChart points={analytics.daily} selectedPoint={selectedPoint} onSelect={setSelectedPoint} /><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Highest day</p><p className="mt-1 text-lg font-semibold">{compact(summary.highest)}</p></div><div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Daily average</p><p className="mt-1 text-lg font-semibold">{compact(summary.average)}</p></div><div className="col-span-2 rounded-lg bg-muted/50 p-3 sm:col-span-1"><p className="text-xs text-muted-foreground">Growth</p><p className="mt-1 text-lg font-semibold text-emerald-600">+{analytics.performance.growth.toFixed(1)}%</p></div></div></CardContent></Card><Card><CardHeader><CardTitle>Traffic sources</CardTitle><CardDescription>Where your visitors came from</CardDescription></CardHeader><CardContent className="space-y-5">{analytics.trafficSources.map((source) => <div key={source.source} className="space-y-2"><div className="flex items-center justify-between text-sm"><span className="font-medium capitalize">{source.source}</span><span className="text-muted-foreground">{source.visitors}%</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${source.visitors}%` }} /></div></div>)}</CardContent></Card></div>
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4"><Card className="xl:col-span-2"><CardHeader><CardTitle className="flex items-center gap-2"><Package size={19} /> Product funnel</CardTitle><CardDescription>Commerce engagement from profile visitors</CardDescription></CardHeader><CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Views', analytics.productMetrics.productViews], ['Clicks', analytics.productMetrics.productClicks], ['Orders', analytics.productMetrics.conversions], ['Conversion', `${analytics.productMetrics.conversionRate}%`]].map(([label, value]) => <div key={label} className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{typeof value === 'number' ? compact(value) : value}</p></div>)}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><Smartphone size={19} /> Devices</CardTitle><CardDescription>Visitor share</CardDescription></CardHeader><CardContent className="space-y-3">{analytics.devices.map((device) => { const Icon = DEVICE_ICONS[device.device] || Tablet; return <div key={device.device} className="flex items-center justify-between rounded-lg border p-3"><span className="flex items-center gap-2 text-sm"><Icon size={16} /> {device.device}</span><Badge variant="secondary">{device.percentage}%</Badge></div>; })}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><Globe size={19} /> Top links</CardTitle><CardDescription>Most clicked destinations</CardDescription></CardHeader><CardContent className="space-y-3">{analytics.topLinks.map((link, index) => <div key={link.name} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate"><span className="mr-2 text-muted-foreground">{index + 1}</span>{link.name}</span><span className="shrink-0 font-semibold">{compact(link.clicks)}</span></div>)}</CardContent></Card></div>
        <div className="grid gap-6 xl:grid-cols-2"><Card><CardHeader><CardTitle>Recent activity</CardTitle><CardDescription>Latest engagement summary</CardDescription></CardHeader><CardContent className="grid gap-3 sm:grid-cols-3">{analytics.recentActivity.map((activity) => <div key={activity.title} className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">{activity.title}</p><p className="mt-2 text-xl font-semibold">{activity.value}</p></div>)}</CardContent></Card><Card><CardHeader><CardTitle>{analytics.performance.title}</CardTitle><CardDescription>{analytics.performance.description}</CardDescription></CardHeader><CardContent><div className="flex items-center justify-between text-sm"><span>Performance score</span><span className="font-semibold text-primary">{analytics.performance.score}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${analytics.performance.score}%` }} /></div></CardContent></Card></div>
        </>
      )}
    </div>
  );
}
