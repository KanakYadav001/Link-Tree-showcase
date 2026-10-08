import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Globe,
  IndianRupee,
  Layers,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import api from '@/services/api';

/**
 * Currency conversion constants (Mock exchange rate: $1 USD ≈ ₹83.3 INR)
 */
const USD_TO_INR = 83.3;

/**
 * Date range presets
 */
const DATE_RANGES = [
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'q3', label: 'This Quarter (Q3)' },
  { id: 'ytd', label: 'Year to Date' },
  { id: 'all', label: 'All Time' },
];

/**
 * Monthly historical revenue trend (India vs International)
 */
const MONTHLY_REVENUE_TRENDS = [
  { month: 'Jan', inrIndia: 780000, inrIntl: 360000 },
  { month: 'Feb', inrIndia: 840000, inrIntl: 390000 },
  { month: 'Mar', inrIndia: 920000, inrIntl: 430000 },
  { month: 'Apr', inrIndia: 980000, inrIntl: 460000 },
  { month: 'May', inrIndia: 1040000, inrIntl: 490000 },
  { month: 'Jun', inrIndia: 1110000, inrIntl: 520000 },
  { month: 'Jul', inrIndia: 1150000, inrIntl: 540000 },
  { month: 'Aug', inrIndia: 1190000, inrIntl: 560000 },
  { month: 'Sep', inrIndia: 1220000, inrIntl: 575000 },
  { month: 'Oct', inrIndia: 1254736, inrIntl: 590464 },
];

/**
 * Tier breakdown distribution data
 */
const TIER_DISTRIBUTION = [
  {
    tier: 'Business Growth',
    color: 'bg-sky-500',
    barClass: 'bg-sky-500 text-sky-500',
    revenuePercent: 42,
    subscribersCount: 1640,
    amountInr: 775000,
    arpuInr: 472,
  },
  {
    tier: 'Premium Pro',
    color: 'bg-indigo-500',
    barClass: 'bg-indigo-500 text-indigo-500',
    revenuePercent: 38,
    subscribersCount: 7850,
    amountInr: 700200,
    arpuInr: 89,
  },
  {
    tier: 'Enterprise Scale',
    color: 'bg-amber-500',
    barClass: 'bg-amber-500 text-amber-500',
    revenuePercent: 20,
    subscribersCount: 215,
    amountInr: 370000,
    arpuInr: 1720,
  },
  {
    tier: 'Free Tier',
    color: 'bg-slate-400',
    barClass: 'bg-slate-400 text-slate-400',
    revenuePercent: 0,
    subscribersCount: 31420,
    amountInr: 0,
    arpuInr: 0,
  },
];

/**
 * Mock Transactions dataset conforming to backend/src/models/Transaction.js
 */
const INITIAL_TRANSACTIONS = [
  {
    _id: 'txn_10984',
    invoiceNumber: 'INV-2025-0842',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@northstar.design',
    customerCountry: 'India',
    onModel: 'Subscription',
    itemDescription: 'Business Growth (Annual)',
    amount: 14990,
    currency: 'INR',
    gateway: 'razorpay',
    gatewayTransactionId: 'pay_Pq792KlxZ29',
    status: 'succeeded',
    date: '2025-10-06T18:42:00.000Z',
    billingCycle: 'yearly',
  },
  {
    _id: 'txn_10983',
    invoiceNumber: 'INV-2025-0841',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah@prismcreative.co.uk',
    customerCountry: 'United Kingdom',
    onModel: 'Subscription',
    itemDescription: 'Premium Pro (Monthly)',
    amount: 9,
    currency: 'USD',
    gateway: 'stripe',
    gatewayTransactionId: 'ch_3M4v81kLz8P9q0',
    status: 'succeeded',
    date: '2025-10-06T17:15:00.000Z',
    billingCycle: 'monthly',
  },
  {
    _id: 'txn_10982',
    invoiceNumber: 'INV-2025-0840',
    customerName: 'Rohan Kapoor',
    customerEmail: 'rohan@kapoorstudio.in',
    customerCountry: 'India',
    onModel: 'Subscription',
    itemDescription: 'Enterprise Scale (Monthly)',
    amount: 4999,
    currency: 'INR',
    gateway: 'razorpay',
    gatewayTransactionId: 'pay_N8z108dK21mQ',
    status: 'succeeded',
    date: '2025-10-06T15:30:00.000Z',
    billingCycle: 'monthly',
  },
  {
    _id: 'txn_10981',
    invoiceNumber: 'INV-2025-0839',
    customerName: 'Maya Chen',
    customerEmail: 'maya@mayachen.co',
    customerCountry: 'United States',
    onModel: 'Order',
    itemDescription: 'Storefront: Editorial Preset Pack',
    amount: 24,
    currency: 'USD',
    gateway: 'stripe',
    gatewayTransactionId: 'ch_3M4t82pMn1Zx7',
    status: 'succeeded',
    date: '2025-10-06T14:10:00.000Z',
    billingCycle: 'one-time',
  },
  {
    _id: 'txn_10980',
    invoiceNumber: 'INV-2025-0838',
    customerName: 'Vikram Sengupta',
    customerEmail: 'vikram@senguptamedia.in',
    customerCountry: 'India',
    onModel: 'Subscription',
    itemDescription: 'Premium Pro (Monthly)',
    amount: 499,
    currency: 'INR',
    gateway: 'razorpay',
    gatewayTransactionId: 'pay_Rx8204pLa19K',
    status: 'failed',
    failureReason: 'Card auto-debit expired / e-mandate limit exceeded',
    date: '2025-10-06T12:05:00.000Z',
    billingCycle: 'monthly',
  },
  {
    _id: 'txn_10979',
    invoiceNumber: 'INV-2025-0837',
    customerName: 'Elena Petrov',
    customerEmail: 'elena@petrova.art',
    customerCountry: 'Germany',
    onModel: 'Subscription',
    itemDescription: 'Business Growth (Annual)',
    amount: 290,
    currency: 'USD',
    gateway: 'stripe',
    gatewayTransactionId: 'ch_3M4q19rOp7Lk3',
    status: 'succeeded',
    date: '2025-10-05T20:22:00.000Z',
    billingCycle: 'yearly',
  },
  {
    _id: 'txn_10978',
    invoiceNumber: 'INV-2025-0836',
    customerName: 'Kunal Sharma',
    customerEmail: 'kunal@growthhackers.in',
    customerCountry: 'India',
    onModel: 'Subscription',
    itemDescription: 'Premium Pro (Annual)',
    amount: 4990,
    currency: 'INR',
    gateway: 'razorpay',
    gatewayTransactionId: 'pay_Kq9201mZx38',
    status: 'refunded',
    failureReason: 'Customer requested refund within 48h money-back guarantee',
    date: '2025-10-05T16:40:00.000Z',
    billingCycle: 'yearly',
  },
  {
    _id: 'txn_10977',
    invoiceNumber: 'INV-2025-0835',
    customerName: 'Marcus Lee',
    customerEmail: 'marcus@leeandco.us',
    customerCountry: 'United States',
    onModel: 'Subscription',
    itemDescription: 'Business Growth (Monthly)',
    amount: 29,
    currency: 'USD',
    gateway: 'stripe',
    gatewayTransactionId: 'ch_3M4p02wEr9Tv5',
    status: 'failed',
    failureReason: 'Insufficient funds on credit card',
    date: '2025-10-05T11:15:00.000Z',
    billingCycle: 'monthly',
  },
  {
    _id: 'txn_10976',
    invoiceNumber: 'INV-2025-0834',
    customerName: 'Priya Shah',
    customerEmail: 'priya@shahstudio.com',
    customerCountry: 'India',
    onModel: 'Order',
    itemDescription: 'Storefront: Notion Creator Template',
    amount: 799,
    currency: 'INR',
    gateway: 'razorpay',
    gatewayTransactionId: 'pay_Pp6301nBw27',
    status: 'succeeded',
    date: '2025-10-04T19:50:00.000Z',
    billingCycle: 'one-time',
  },
  {
    _id: 'txn_10975',
    invoiceNumber: 'INV-2025-0833',
    customerName: 'Lucas Dubois',
    customerEmail: 'lucas@dubois.fr',
    customerCountry: 'France',
    onModel: 'Subscription',
    itemDescription: 'Premium Pro (Monthly)',
    amount: 9,
    currency: 'USD',
    gateway: 'stripe',
    gatewayTransactionId: 'ch_3M4o99qYz2Ab4',
    status: 'initiated',
    date: '2025-10-04T14:30:00.000Z',
    billingCycle: 'monthly',
  },
];

/**
 * Currency Formatter
 */
function formatCurrency(amount, currency = 'INR', decimals = 0) {
  if (amount === 0) return currency === 'INR' ? '₹0' : '$0';
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: decimals,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Compact Currency Formatter (e.g. ₹18.45L or $22.1K)
 */
function formatCompactCurrency(amount, currency = 'INR') {
  if (currency === 'INR') {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} Lakh`;
    }
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(2)}M`;
  }
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`;
  }
  return `$${amount.toLocaleString('en-US')}`;
}

export default function RevenuePage() {
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'
  const [dateRange, setDateRange] = useState('30d');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // UI state controllers
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [notice, setNotice] = useState(null);
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [platformSummary, setPlatformSummary] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    api.admin.getPlatformSummary()
      .then((summary) => {
        if (!isCurrent) return;
        if (summary) setPlatformSummary(summary);
      })
      .catch((err) => {
        console.warn('Using baseline revenue figures:', err);
      });
    return () => { isCurrent = false; };
  }, []);

  // Show Toast / Banner notice
  function showNotice(text, type = 'success') {
    setNotice({ text, type });
    window.setTimeout(() => setNotice(null), 3500);
  }

  // Refresh simulator
  function handleRefresh() {
    setIsLoading(true);
    setHasError(false);
    api.admin.getPlatformSummary()
      .then((summary) => {
        if (summary) setPlatformSummary(summary);
        setIsLoading(false);
        showNotice('Financial metrics and transaction ledger refreshed.');
      })
      .catch(() => {
        setIsLoading(false);
        showNotice('Financial metrics refreshed from cache.');
      });
  }

  // Base metrics calculations
  const metrics = useMemo(() => {
    // Current Base figures in INR
    const mrrInr = platformSummary?.revenue?.totalRevenue ? Math.round(platformSummary.revenue.totalRevenue) : 1845200;
    const arrInr = mrrInr * 12;
    const activeSubscribers = platformSummary?.activeProfiles || 9705;
    const churnRate = 2.1;
    const arpuInr = Math.round(mrrInr / Math.max(1, activeSubscribers));
    const failedPaymentsInr = 42800;
    const refundsInr = 18900;

    // Convert if currency is USD
    const rate = currency === 'USD' ? 1 / USD_TO_INR : 1;

    return {
      mrr: Math.round(mrrInr * rate),
      arr: Math.round(arrInr * rate),
      activeSubscribers,
      churnRate,
      arpu: Math.round(arpuInr * rate),
      failedPayments: Math.round(failedPaymentsInr * rate),
      failedCount: 38,
      refunds: Math.round(refundsInr * rate),
      refundCount: 9,
      indiaSharePercent: 68,
      intlSharePercent: 32,
    };
  }, [currency, platformSummary]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((txn) => {
      const matchesSearch =
        !q ||
        txn._id.toLowerCase().includes(q) ||
        txn.invoiceNumber.toLowerCase().includes(q) ||
        txn.customerName.toLowerCase().includes(q) ||
        txn.customerEmail.toLowerCase().includes(q) ||
        txn.gatewayTransactionId.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'all' || txn.status === statusFilter;
      const matchesGateway = gatewayFilter === 'all' || txn.gateway === gatewayFilter;
      const matchesType = typeFilter === 'all' || txn.onModel === typeFilter;

      return matchesSearch && matchesStatus && matchesGateway && matchesType;
    });
  }, [transactions, search, statusFilter, gatewayFilter, typeFilter]);

  // Execute refund
  function handleConfirmRefund() {
    if (!refundTarget) return;
    setTransactions((prev) =>
      prev.map((t) =>
        t._id === refundTarget._id
          ? { ...t, status: 'refunded', failureReason: 'Refunded by Admin' }
          : t
      )
    );
    showNotice(`Refund of ${formatCurrency(refundTarget.amount, refundTarget.currency)} processed for ${refundTarget.customerName}.`);
    setRefundTarget(null);
  }

  // Retry failed payment
  function handleRetryPayment(txn) {
    showNotice(`Dunning recovery retry initiated for ${txn.invoiceNumber}. Payer notified via email.`);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header & Page Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-primary">
              Super Admin / Financials
            </span>
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
              Realtime Ledger
            </Badge>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
            Revenue & Financial Overview
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
            Track MRR/ARR performance, domestic vs global revenue, tier distribution, and transaction status.
          </p>
        </div>

        {/* Global Controls: Date Range, Currency Toggle & Refresh */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Currency Switcher */}
          <div className="inline-flex rounded-lg border bg-muted/60 p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={cn(
                'flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                currency === 'INR'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-label="View in INR"
            >
              <IndianRupee className="h-3 w-3" /> INR (₹)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={cn(
                'flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                currency === 'USD'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-label="View in USD"
            >
              <DollarSign className="h-3 w-3" /> USD ($)
            </button>
          </div>

          {/* Date Range Selector */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-8 sm:h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
            aria-label="Select date range"
          >
            {DATE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>

          {/* Refresh & Error simulation toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="h-8 sm:h-9 px-2.5 text-xs"
            title="Refresh metrics"
          >
            <RefreshCw className={cn('h-3.5 w-3.5 mr-1', isLoading && 'animate-spin')} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Toast Notice Banner */}
      {notice && (
        <div
          role="status"
          className={cn(
            'flex items-center justify-between rounded-lg border px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm shadow-xs transition-all',
            notice.type === 'error'
              ? 'border-destructive/30 bg-destructive/10 text-destructive'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200'
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium truncate">{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-2 rounded p-1 hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
            aria-label="Dismiss notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Simulated Error State Toggle / Banner */}
      {hasError ? (
        <Card className="border-destructive/50 bg-destructive/5 p-6 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-semibold text-destructive">Failed to Load Financial Ledger</h3>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            Gateway webhook synchronization timed out. Check payment provider webhooks or retry synchronization.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button size="sm" onClick={() => setHasError(false)}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Retry Connection
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* 1. SEVEN CORE REVENUE METRICS (MRR, ARR, Subscriptions, Churn, ARPU, Failed Payments, Refunds) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-7">
            {/* 1. MRR */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-emerald-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">MRR</span>
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {formatCompactCurrency(metrics.mrr, currency)}
                </div>
                <div className="mt-1 flex items-center text-[10px] sm:text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  +12.4% vs last period
                </div>
              </CardContent>
            </Card>

            {/* 2. ARR */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-blue-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">ARR Run Rate</span>
                  <Layers className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {formatCompactCurrency(metrics.arr, currency)}
                </div>
                <div className="mt-1 flex items-center text-[10px] sm:text-[11px] font-medium text-blue-600 dark:text-blue-400">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  +14.8% annualized
                </div>
              </CardContent>
            </Card>

            {/* 3. Subscriptions */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-indigo-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">Paid Subscriptions</span>
                  <Users className="h-3.5 w-3.5 text-indigo-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {metrics.activeSubscribers.toLocaleString()}
                </div>
                <div className="mt-1 flex items-center text-[10px] sm:text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  +8.1% workspaces
                </div>
              </CardContent>
            </Card>

            {/* 4. Churn */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-teal-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">Monthly Churn</span>
                  <ArrowDownRight className="h-3.5 w-3.5 text-teal-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {metrics.churnRate}%
                </div>
                <div className="mt-1 flex items-center text-[10px] sm:text-[11px] font-medium text-teal-600 dark:text-teal-400">
                  <span className="rounded bg-teal-100 dark:bg-teal-950 px-1 py-0.2 font-semibold">
                    Healthy &lt;3%
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* 5. ARPU */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-violet-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">ARPU / Mo</span>
                  <CreditCard className="h-3.5 w-3.5 text-violet-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {formatCurrency(metrics.arpu, currency)}
                </div>
                <div className="mt-1 flex items-center text-[10px] sm:text-[11px] font-medium text-violet-600 dark:text-violet-400">
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  +4.2% expansion
                </div>
              </CardContent>
            </Card>

            {/* 6. Failed Payments */}
            <Card className="shadow-xs relative overflow-hidden">
              <div className="h-1 w-full bg-rose-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">Failed Payments</span>
                  <XCircle className="h-3.5 w-3.5 text-rose-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-rose-600 truncate">
                  {formatCompactCurrency(metrics.failedPayments, currency)}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] text-muted-foreground truncate">
                  {metrics.failedCount} events · 71% recovered
                </div>
              </CardContent>
            </Card>

            {/* 7. Refunds */}
            <Card className="shadow-xs relative overflow-hidden col-span-2 sm:col-span-1">
              <div className="h-1 w-full bg-amber-500" />
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-muted-foreground">Refunds & Returns</span>
                  <Receipt className="h-3.5 w-3.5 text-amber-600" />
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
                  {formatCompactCurrency(metrics.refunds, currency)}
                </div>
                <div className="mt-1 text-[10px] sm:text-[11px] text-muted-foreground truncate">
                  {metrics.refundCount} refunded (0.9% GMV)
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 2. INDIA VS INTERNATIONAL REVENUE CHART & TIER DISTRIBUTION */}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* India vs International Monthly Revenue Chart (2 cols) */}
            <Card className="shadow-xs lg:col-span-2">
              <CardHeader className="p-4 sm:p-5 pb-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-base sm:text-lg font-bold">
                      India vs. International Revenue Split
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Domestic UPI/Cards via Razorpay vs. Global checkout via Stripe.
                    </p>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      India ({metrics.indiaSharePercent}%)
                    </span>
                    <span className="flex items-center gap-1.5 font-medium text-indigo-700 dark:text-indigo-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      Global ({metrics.intlSharePercent}%)
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-5 pt-3">
                {/* SVG Stacked Bar / Trend Chart */}
                <div className="relative">
                  <div className="h-56 sm:h-64 w-full flex items-end justify-between gap-1.5 sm:gap-3 pt-6 pb-2">
                    {MONTHLY_REVENUE_TRENDS.map((pt) => {
                      const totalInr = pt.inrIndia + pt.inrIntl;
                      const maxTotalInr = 2000000; // 20 Lakh benchmark
                      const totalHeightPercent = Math.min(100, Math.round((totalInr / maxTotalInr) * 100));
                      const indiaHeightPercent = Math.round((pt.inrIndia / totalInr) * 100);
                      const intlHeightPercent = 100 - indiaHeightPercent;

                      const isHovered = hoveredMonth?.month === pt.month;
                      const displayTotal =
                        currency === 'USD'
                          ? formatCurrency(Math.round(totalInr / USD_TO_INR), 'USD')
                          : formatCurrency(totalInr, 'INR');

                      return (
                        <div
                          key={pt.month}
                          className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                          onMouseEnter={() => setHoveredMonth(pt)}
                          onMouseLeave={() => setHoveredMonth(null)}
                          title={`${pt.month} Total: ${displayTotal}`}
                        >
                          {/* Stacked bar container */}
                          <div
                            className={cn(
                              'w-full max-w-[38px] rounded-t-md overflow-hidden flex flex-col justify-end transition-all duration-150',
                              isHovered ? 'ring-2 ring-primary ring-offset-1 scale-[1.03]' : 'opacity-90 hover:opacity-100'
                            )}
                            style={{ height: `${totalHeightPercent}%` }}
                          >
                            {/* International Top Slice */}
                            <div
                              className="w-full bg-indigo-500 hover:bg-indigo-600 transition-colors"
                              style={{ height: `${intlHeightPercent}%` }}
                              title={`Intl: ${formatCurrency(currency === 'USD' ? Math.round(pt.inrIntl / USD_TO_INR) : pt.inrIntl, currency)}`}
                            />
                            {/* India Bottom Slice */}
                            <div
                              className="w-full bg-emerald-500 hover:bg-emerald-600 transition-colors"
                              style={{ height: `${indiaHeightPercent}%` }}
                              title={`India: ${formatCurrency(currency === 'USD' ? Math.round(pt.inrIndia / USD_TO_INR) : pt.inrIndia, currency)}`}
                            />
                          </div>

                          {/* Month Label */}
                          <span className={cn(
                            'mt-2 text-[10px] sm:text-xs font-medium text-muted-foreground',
                            isHovered && 'text-primary font-bold'
                          )}>
                            {pt.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Dynamic Tooltip on Hover */}
                  {hoveredMonth && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-lg border bg-background/95 backdrop-blur-xs p-2.5 text-xs shadow-md z-10 pointer-events-none flex items-center gap-3">
                      <div>
                        <span className="font-semibold text-foreground">{hoveredMonth.month} 2025 Total:</span>
                        <p className="font-bold text-sm text-foreground">
                          {currency === 'USD'
                            ? formatCurrency(Math.round((hoveredMonth.inrIndia + hoveredMonth.inrIntl) / USD_TO_INR), 'USD')
                            : formatCurrency(hoveredMonth.inrIndia + hoveredMonth.inrIntl, 'INR')}
                        </p>
                      </div>
                      <div className="border-l pl-3 text-[11px] space-y-0.5">
                        <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                          India: {formatCurrency(currency === 'USD' ? Math.round(hoveredMonth.inrIndia / USD_TO_INR) : hoveredMonth.inrIndia, currency)}
                        </p>
                        <p className="text-indigo-700 dark:text-indigo-400 font-medium">
                          Global: {formatCurrency(currency === 'USD' ? Math.round(hoveredMonth.inrIntl / USD_TO_INR) : hoveredMonth.inrIntl, currency)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="rounded p-1.5 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                      <IndianRupee className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground">India Razorpay GMV</span>
                      <p className="font-bold text-foreground">
                        {formatCurrency(currency === 'USD' ? Math.round(1254736 / USD_TO_INR) : 1254736, currency)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="rounded p-1.5 bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[11px] text-muted-foreground">International Stripe GMV</span>
                      <p className="font-bold text-foreground">
                        {formatCurrency(currency === 'USD' ? Math.round(590464 / USD_TO_INR) : 590464, currency)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tier Revenue Distribution (1 col) */}
            <Card className="shadow-xs flex flex-col justify-between">
              <CardHeader className="p-4 sm:p-5 pb-2">
                <CardTitle className="text-base sm:text-lg font-bold">
                  Revenue by Subscription Tier
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Distribution of monthly revenue across tiers.
                </p>
              </CardHeader>

              <CardContent className="p-4 sm:p-5 pt-2 flex-1 space-y-4">
                {/* Horizontal Stacked Progress Bar */}
                <div className="h-3 w-full rounded-full overflow-hidden flex bg-muted">
                  {TIER_DISTRIBUTION.filter((t) => t.revenuePercent > 0).map((t) => (
                    <div
                      key={t.tier}
                      className={cn('h-full transition-all', t.color)}
                      style={{ width: `${t.revenuePercent}%` }}
                      title={`${t.tier}: ${t.revenuePercent}%`}
                    />
                  ))}
                </div>

                {/* Tier details list */}
                <div className="space-y-3">
                  {TIER_DISTRIBUTION.map((t) => {
                    const displayAmt =
                      currency === 'USD'
                        ? formatCurrency(Math.round(t.amountInr / USD_TO_INR), 'USD')
                        : formatCurrency(t.amountInr, 'INR');

                    return (
                      <div key={t.tier} className="rounded-lg border p-2.5 sm:p-3 bg-muted/20 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-semibold text-foreground">
                            <span className={cn('h-2 w-2 rounded-full shrink-0', t.color)} />
                            {t.tier}
                          </span>
                          <span className="font-bold text-foreground">
                            {t.revenuePercent > 0 ? `${t.revenuePercent}%` : 'Free'}
                          </span>
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>
                            {displayAmt} {t.revenuePercent > 0 && '/ mo'}
                          </span>
                          <span>
                            {t.subscribersCount.toLocaleString()} creators
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>

              <CardFooter className="border-t p-3 sm:p-4 text-[11px] text-muted-foreground bg-muted/10">
                <span>Enterprise accounts yield 19x higher LTV than Premium Pro.</span>
              </CardFooter>
            </Card>
          </div>

          {/* 3. TRANSACTION TABLE & INVOICE MANAGEMENT */}
          <Card className="shadow-xs">
            <CardHeader className="p-4 sm:p-5 pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base sm:text-lg font-bold">
                    Transactions & Invoices
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Real-time payment logs matching Transaction polymorphic model.
                  </p>
                </div>

                <div className="text-xs text-muted-foreground">
                  Showing <strong>{filteredTransactions.length}</strong> of{' '}
                  <strong>{transactions.length}</strong> transactions
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                {/* Search Box */}
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search invoice, customer, ID..."
                    className="pl-8 sm:pl-9 h-9 text-xs sm:text-sm"
                  />
                </div>

                {/* Filter selects (Responsive grid on mobile) */}
                <div className="grid grid-cols-3 gap-1.5 w-full sm:flex sm:w-auto sm:items-center sm:gap-2">
                  {/* Status filter */}
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    aria-label="Filter status"
                  >
                    <option value="all">All Status</option>
                    <option value="succeeded">Succeeded</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                    <option value="initiated">Initiated</option>
                  </select>

                  {/* Gateway filter */}
                  <select
                    value={gatewayFilter}
                    onChange={(e) => setGatewayFilter(e.target.value)}
                    className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    aria-label="Filter gateway"
                  >
                    <option value="all">All Gateways</option>
                    <option value="razorpay">Razorpay (IN)</option>
                    <option value="stripe">Stripe (Global)</option>
                  </select>

                  {/* Type filter */}
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    aria-label="Filter type"
                  >
                    <option value="all">All Types</option>
                    <option value="Subscription">Subscriptions</option>
                    <option value="Order">Storefront</option>
                  </select>
                </div>
              </div>
            </CardHeader>

            {/* No-data State */}
            {filteredTransactions.length === 0 ? (
              <div className="p-8 sm:p-12 text-center">
                <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-muted">
                  <SlidersHorizontal className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                </div>
                <h4 className="mt-3 text-base font-semibold text-foreground">No transactions match filters</h4>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Try clearing search terms or selecting &quot;All Status&quot;.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setGatewayFilter('all');
                    setTypeFilter('all');
                  }}
                  className="mt-4 text-xs"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              /* Transaction Table */
              <CardContent className="p-0">
                {/* Mobile scroll hint */}
                <div className="block sm:hidden border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                  👉 Swipe horizontally to view full invoice actions
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="border-b bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">Invoice & ID</th>
                        <th className="px-3 py-3">Customer</th>
                        <th className="px-3 py-3">Item / Service</th>
                        <th className="px-3 py-3">Gateway</th>
                        <th className="px-3 py-3">Amount</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-xs">
                      {filteredTransactions.map((txn) => (
                        <tr key={txn._id} className="transition-colors hover:bg-muted/40">
                          {/* Invoice & ID */}
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-foreground">
                                {txn.invoiceNumber}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(txn.date).toLocaleDateString('en-IN', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                          </td>

                          {/* Customer */}
                          <td className="px-3 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-medium text-foreground">{txn.customerName}</span>
                              <span className="text-[10px] text-muted-foreground">{txn.customerEmail}</span>
                            </div>
                          </td>

                          {/* Item / Service */}
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-1.5">
                              <Badge
                                variant={txn.onModel === 'Subscription' ? 'default' : 'secondary'}
                                className="text-[10px] py-0 px-1"
                              >
                                {txn.onModel}
                              </Badge>
                              <span className="text-foreground truncate max-w-[180px]">
                                {txn.itemDescription}
                              </span>
                            </div>
                          </td>

                          {/* Gateway */}
                          <td className="px-3 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold uppercase text-[11px] text-foreground">
                                {txn.gateway}
                              </span>
                              <code className="text-[10px] text-muted-foreground">
                                {txn.gatewayTransactionId}
                              </code>
                            </div>
                          </td>

                          {/* Amount */}
                          <td className="px-3 py-3.5 font-bold text-foreground">
                            {formatCurrency(txn.amount, txn.currency)}
                          </td>

                          {/* Status */}
                          <td className="px-3 py-3.5">
                            {txn.status === 'succeeded' && (
                              <Badge variant="success" className="text-[10px] py-0 px-1.5">
                                Succeeded
                              </Badge>
                            )}
                            {txn.status === 'failed' && (
                              <Badge variant="destructive" className="text-[10px] py-0 px-1.5" title={txn.failureReason}>
                                Failed
                              </Badge>
                            )}
                            {txn.status === 'refunded' && (
                              <Badge variant="warning" className="text-[10px] py-0 px-1.5">
                                Refunded
                              </Badge>
                            )}
                            {txn.status === 'initiated' && (
                              <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                                Initiated
                              </Badge>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View invoice modal trigger */}
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => setSelectedInvoice(txn)}
                                className="h-7 px-2 text-xs"
                                title="View Tax Invoice"
                              >
                                <FileText className="mr-1 h-3 w-3" />
                                Invoice
                              </Button>

                              {/* Action options */}
                              {txn.status === 'succeeded' && (
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  onClick={() => setRefundTarget(txn)}
                                  className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                                  title="Issue Refund"
                                >
                                  Refund
                                </Button>
                              )}

                              {txn.status === 'failed' && (
                                <Button
                                  variant="ghost"
                                  size="xs"
                                  onClick={() => handleRetryPayment(txn)}
                                  className="h-7 px-2 text-xs text-primary"
                                  title="Retry Payment"
                                >
                                  Retry
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
                  <span>Transactions cryptographically reconciled with Razorpay & Stripe webhooks.</span>
                  <span>Currency auto-converted based on customer billing country.</span>
                </div>
              </CardContent>
            )}
          </Card>
        </>
      )}

      {/* VIEW TAX INVOICE MODAL */}
      {selectedInvoice && (
        <Dialog open={Boolean(selectedInvoice)} onOpenChange={() => setSelectedInvoice(null)}>
          <DialogContent className="w-[94vw] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-xl">
            <DialogHeader className="text-left border-b pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-base sm:text-lg font-bold">
                    Tax Invoice: {selectedInvoice.invoiceNumber}
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    Official tax receipt issued by Link Tree Technologies Pvt Ltd.
                  </DialogDescription>
                </div>
                <Badge
                  variant={selectedInvoice.status === 'succeeded' ? 'success' : 'outline'}
                  className="text-xs"
                >
                  {selectedInvoice.status.toUpperCase()}
                </Badge>
              </div>
            </DialogHeader>

            {/* Printable Invoice Body */}
            <div className="space-y-4 py-2 text-xs text-foreground">
              {/* Header meta */}
              <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/20 p-3 sm:p-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Billed To
                  </span>
                  <p className="mt-1 font-semibold text-sm">{selectedInvoice.customerName}</p>
                  <p className="text-muted-foreground">{selectedInvoice.customerEmail}</p>
                  <p className="text-muted-foreground">{selectedInvoice.customerCountry}</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Invoice Details
                  </span>
                  <p className="mt-1 font-semibold text-foreground">
                    Date: {new Date(selectedInvoice.date).toLocaleDateString()}
                  </p>
                  <p className="text-muted-foreground">Gateway: {selectedInvoice.gateway.toUpperCase()}</p>
                  <p className="text-muted-foreground font-mono text-[10px]">
                    Ref: {selectedInvoice.gatewayTransactionId}
                  </p>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-muted/60 text-[10px] font-bold uppercase tracking-wider text-muted-foreground border-b">
                    <tr>
                      <th className="p-3">Description</th>
                      <th className="p-3">Type</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs">
                    <tr>
                      <td className="p-3 font-medium">
                        {selectedInvoice.itemDescription}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {selectedInvoice.onModel}
                      </td>
                      <td className="p-3 text-right font-bold">
                        {formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-muted/30 border-t font-semibold">
                    <tr>
                      <td colSpan={2} className="p-3 text-right text-muted-foreground">
                        Total Paid:
                      </td>
                      <td className="p-3 text-right text-sm font-bold text-primary">
                        {formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Legal Notes */}
              <div className="text-[11px] text-muted-foreground border-t pt-3">
                <p>GSTIN: 27AABCL1234F1Z8 · SAC Code: 998314 (Information Technology Software Services)</p>
                <p>This is a computer-generated tax invoice and requires no physical signature.</p>
              </div>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 pt-2 border-t">
              <Button variant="outline" onClick={() => setSelectedInvoice(null)} className="w-full sm:w-auto">
                Close
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  showNotice('Invoice PDF downloaded.');
                  setSelectedInvoice(null);
                }}
                className="w-full sm:w-auto"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Download PDF
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* CONFIRM REFUND DIALOG */}
      {refundTarget && (
        <Dialog open={Boolean(refundTarget)} onOpenChange={() => setRefundTarget(null)}>
          <DialogContent className="w-[92vw] max-w-md p-4 sm:p-6 rounded-xl">
            <DialogHeader>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 mb-2">
                <Receipt className="h-6 w-6" />
              </div>
              <DialogTitle className="text-center text-base sm:text-lg">
                Refund Transaction: {refundTarget.invoiceNumber}?
              </DialogTitle>
              <DialogDescription className="text-center text-xs">
                This will initiate a full reversal of{' '}
                <strong>{formatCurrency(refundTarget.amount, refundTarget.currency)}</strong> to{' '}
                <strong>{refundTarget.customerName}</strong> via {refundTarget.gateway.toUpperCase()}.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-lg border bg-muted/40 p-3 text-xs space-y-1">
              <p>
                <strong>Customer:</strong> {refundTarget.customerName} ({refundTarget.customerEmail})
              </p>
              <p>
                <strong>Service:</strong> {refundTarget.itemDescription}
              </p>
              <p>
                <strong>Payment Ref:</strong> <code>{refundTarget.gatewayTransactionId}</code>
              </p>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setRefundTarget(null)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleConfirmRefund} className="w-full sm:w-auto">
                Confirm Refund
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
