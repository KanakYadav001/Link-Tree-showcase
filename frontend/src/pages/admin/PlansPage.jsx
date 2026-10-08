import { useMemo, useState } from 'react';
import {
  Archive,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  DollarSign,
  FileCode,
  IndianRupee,
  LayoutGrid,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table as TableIcon,
  Users,
  X,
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
import { Switch } from '@/components/ui/switch';
import { FormField } from '@/components/form/FormField';
import { cn } from '@/lib/utils';

/**
 * Backend Model & Controller Enums
 * Matches backend/src/models/Plan.js and backend/src/controllers/adminPlanController.js
 */
const ALLOWED_TIERS = ['free', 'premium', 'business', 'enterprise'];
const ALLOWED_CYCLES = ['monthly', 'yearly'];
const ALLOWED_REGIONS = [
  { value: 'global', label: 'Global (All Regions)' },
  { value: 'IN', label: 'India Only (IN)' },
  { value: 'US', label: 'United States (US)' },
];

const TIER_CONFIG = {
  free: {
    label: 'Free',
    icon: Sparkles,
    badgeVariant: 'outline',
    colorClasses: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900 dark:text-slate-200',
    headerGradient: 'from-slate-400 to-slate-200',
    tagline: 'Get started with essential bio-link presence',
  },
  premium: {
    label: 'Premium',
    icon: Crown,
    badgeVariant: 'default',
    colorClasses: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300',
    headerGradient: 'from-indigo-500 to-violet-400',
    tagline: 'Custom branding & rich creator toolset',
  },
  business: {
    label: 'Business',
    icon: BriefcaseBusiness,
    badgeVariant: 'default',
    colorClasses: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300',
    headerGradient: 'from-sky-500 to-blue-400',
    tagline: 'High-growth stores, teams & agency power',
  },
  enterprise: {
    label: 'Enterprise',
    icon: ShieldCheck,
    badgeVariant: 'default',
    colorClasses: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300',
    headerGradient: 'from-amber-500 to-yellow-300',
    tagline: 'SLA guarantees, custom contracts & white-label',
  },
};

const ENTITLEMENT_FIELDS = [
  {
    key: 'customDomain',
    label: 'Custom Domain',
    description: 'Map external custom domain (e.g. bio.yoursite.com)',
    type: 'boolean',
  },
  {
    key: 'removeBranding',
    label: 'Remove Link Tree Watermark',
    description: 'Hide "Powered by Link Tree" footer badge',
    type: 'boolean',
  },
  {
    key: 'ecommerceStore',
    label: 'Digital Storefront',
    description: 'Sell products, downloads, and accept direct payments',
    type: 'boolean',
  },
  {
    key: 'customCss',
    label: 'Custom CSS & Theme Overrides',
    description: 'Deep styling control with no-code CSS injection',
    type: 'boolean',
  },
  {
    key: 'leadCapture',
    label: 'Lead Capture & Forms',
    description: 'Collect email newsletters and client inquiries',
    type: 'boolean',
  },
  {
    key: 'advancedSeo',
    label: 'Advanced SEO & Meta',
    description: 'Custom OpenGraph tags, search indexing, and meta headers',
    type: 'boolean',
  },
  {
    key: 'customQr',
    label: 'Branded QR Code',
    description: 'High-resolution downloadable custom QR codes',
    type: 'boolean',
  },
  {
    key: 'verifiedBadge',
    label: 'Verified Creator Badge',
    description: 'Official blue verification badge on profile page',
    type: 'boolean',
  },
  {
    key: 'prioritySupport',
    label: 'Priority 24/7 Support',
    description: 'Fast response SLAs with dedicated account support',
    type: 'boolean',
  },
  {
    key: 'maxLinks',
    label: 'Max Active Links',
    description: 'Allowed links per profile (use 9999 for unlimited)',
    type: 'number',
  },
  {
    key: 'analyticsRetentionDays',
    label: 'Analytics History (Days)',
    description: 'Historical visitor, click and conversion data retention',
    type: 'number',
  },
  {
    key: 'teamSeats',
    label: 'Team Seats',
    description: 'Collaborator seats with fine-grained access control',
    type: 'number',
  },
];

/**
 * Initial Mock Plans matching backend schema
 */
const INITIAL_PLANS = [
  {
    _id: 'plan_free_global_01',
    id: 'plan_free_global_01',
    name: 'Free',
    code: 'free',
    tier: 'free',
    region: 'global',
    trialDays: 0,
    isActive: true,
    billingOptions: [
      { cycle: 'monthly', price: 0, currency: 'INR' },
      { cycle: 'yearly', price: 0, currency: 'INR' },
      { cycle: 'monthly', price: 0, currency: 'USD' },
      { cycle: 'yearly', price: 0, currency: 'USD' },
    ],
    features: {
      customDomain: false,
      removeBranding: false,
      maxLinks: 10,
      ecommerceStore: false,
      customCss: false,
      prioritySupport: false,
      verifiedBadge: false,
      leadCapture: false,
      analyticsRetentionDays: 7,
      teamSeats: 1,
      advancedSeo: false,
      customQr: true,
    },
    subscribersCount: 31420,
    createdAt: '2024-01-15T09:00:00.000Z',
    updatedAt: '2025-05-20T11:45:00.000Z',
  },
  {
    _id: 'plan_premium_standard_02',
    id: 'plan_premium_standard_02',
    name: 'Premium Pro',
    code: 'premium_pro',
    tier: 'premium',
    region: 'global',
    trialDays: 14,
    isActive: true,
    billingOptions: [
      { cycle: 'monthly', price: 499, currency: 'INR' },
      { cycle: 'yearly', price: 4990, currency: 'INR' },
      { cycle: 'monthly', price: 9, currency: 'USD' },
      { cycle: 'yearly', price: 90, currency: 'USD' },
    ],
    features: {
      customDomain: true,
      removeBranding: true,
      maxLinks: 50,
      ecommerceStore: true,
      customCss: true,
      prioritySupport: false,
      verifiedBadge: false,
      leadCapture: true,
      analyticsRetentionDays: 90,
      teamSeats: 2,
      advancedSeo: true,
      customQr: true,
    },
    subscribersCount: 7850,
    createdAt: '2024-01-18T14:30:00.000Z',
    updatedAt: '2025-06-01T10:15:00.000Z',
  },
  {
    _id: 'plan_business_growth_03',
    id: 'plan_business_growth_03',
    name: 'Business Growth',
    code: 'business_growth',
    tier: 'business',
    region: 'global',
    trialDays: 14,
    isActive: true,
    billingOptions: [
      { cycle: 'monthly', price: 1499, currency: 'INR' },
      { cycle: 'yearly', price: 14990, currency: 'INR' },
      { cycle: 'monthly', price: 29, currency: 'USD' },
      { cycle: 'yearly', price: 290, currency: 'USD' },
    ],
    features: {
      customDomain: true,
      removeBranding: true,
      maxLinks: 250,
      ecommerceStore: true,
      customCss: true,
      prioritySupport: true,
      verifiedBadge: true,
      leadCapture: true,
      analyticsRetentionDays: 365,
      teamSeats: 5,
      advancedSeo: true,
      customQr: true,
    },
    subscribersCount: 1640,
    createdAt: '2024-02-01T12:00:00.000Z',
    updatedAt: '2025-06-03T16:20:00.000Z',
  },
  {
    _id: 'plan_enterprise_scale_04',
    id: 'plan_enterprise_scale_04',
    name: 'Enterprise Scale',
    code: 'enterprise_scale',
    tier: 'enterprise',
    region: 'global',
    trialDays: 30,
    isActive: true,
    billingOptions: [
      { cycle: 'monthly', price: 4999, currency: 'INR' },
      { cycle: 'yearly', price: 49990, currency: 'INR' },
      { cycle: 'monthly', price: 99, currency: 'USD' },
      { cycle: 'yearly', price: 990, currency: 'USD' },
    ],
    features: {
      customDomain: true,
      removeBranding: true,
      maxLinks: 9999,
      ecommerceStore: true,
      customCss: true,
      prioritySupport: true,
      verifiedBadge: true,
      leadCapture: true,
      analyticsRetentionDays: 730,
      teamSeats: 25,
      advancedSeo: true,
      customQr: true,
    },
    subscribersCount: 215,
    createdAt: '2024-02-15T16:00:00.000Z',
    updatedAt: '2025-05-28T09:10:00.000Z',
  },
  {
    _id: 'plan_legacy_creator_05',
    id: 'plan_legacy_creator_05',
    name: 'Starter (Legacy 2024)',
    code: 'starter_legacy_2024',
    tier: 'premium',
    region: 'IN',
    trialDays: 7,
    isActive: false, // Archived plan
    billingOptions: [
      { cycle: 'monthly', price: 249, currency: 'INR' },
      { cycle: 'yearly', price: 2490, currency: 'INR' },
      { cycle: 'monthly', price: 4, currency: 'USD' },
      { cycle: 'yearly', price: 40, currency: 'USD' },
    ],
    features: {
      customDomain: false,
      removeBranding: true,
      maxLinks: 20,
      ecommerceStore: false,
      customCss: false,
      prioritySupport: false,
      verifiedBadge: false,
      leadCapture: false,
      analyticsRetentionDays: 30,
      teamSeats: 1,
      advancedSeo: false,
      customQr: true,
    },
    subscribersCount: 540,
    createdAt: '2024-01-05T08:00:00.000Z',
    updatedAt: '2024-11-15T14:00:00.000Z',
  },
];

/**
 * Format helpers for currency and prices
 */
function getPlanPrice(plan, cycle, currency) {
  const opt = plan.billingOptions?.find(
    (item) => item.cycle === cycle && item.currency === currency
  );
  return opt ? opt.price : 0;
}

function formatPriceDisplay(amount, currency) {
  if (amount === 0) return currency === 'INR' ? '₹0' : '$0';
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Default blank template for new plan creation
 */
const DEFAULT_FORM_DATA = {
  name: '',
  code: '',
  tier: 'premium',
  region: 'global',
  trialDays: 14,
  isActive: true,
  pricing: {
    inrMonthly: 499,
    inrYearly: 4990,
    usdMonthly: 9,
    usdYearly: 90,
  },
  features: {
    customDomain: true,
    removeBranding: true,
    ecommerceStore: false,
    customCss: false,
    leadCapture: true,
    advancedSeo: false,
    customQr: true,
    verifiedBadge: false,
    prioritySupport: false,
    maxLinks: 50,
    analyticsRetentionDays: 90,
    teamSeats: 2,
  },
};

export default function PlansPage() {
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [displayCurrency, setDisplayCurrency] = useState('INR'); // 'INR' | 'USD'
  const [displayCycle, setDisplayCycle] = useState('monthly'); // 'monthly' | 'yearly'
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');

  // Modals & Drawers state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [formErrors, setFormErrors] = useState({});
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [reactivateTarget, setReactivateTarget] = useState(null);
  const [inspectPlan, setInspectPlan] = useState(null);
  const [bannerNotice, setBannerNotice] = useState(null);

  // Filtered plans list
  const filteredPlans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((plan) => {
      const matchesSearch =
        !q ||
        plan.name.toLowerCase().includes(q) ||
        plan.code.toLowerCase().includes(q) ||
        plan.tier.toLowerCase().includes(q);

      const matchesTier = tierFilter === 'all' || plan.tier === tierFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? plan.isActive : !plan.isActive);
      const matchesRegion = regionFilter === 'all' || plan.region === regionFilter;

      return matchesSearch && matchesTier && matchesStatus && matchesRegion;
    });
  }, [plans, search, tierFilter, statusFilter, regionFilter]);

  // High-level metrics
  const stats = useMemo(() => {
    const activePlans = plans.filter((p) => p.isActive);
    const totalSubscribers = plans.reduce((acc, p) => acc + (p.subscribersCount || 0), 0);
    const paidActiveSubscribers = activePlans
      .filter((p) => p.tier !== 'free')
      .reduce((acc, p) => acc + (p.subscribersCount || 0), 0);
    return {
      totalPlans: plans.length,
      activePlansCount: activePlans.length,
      archivedPlansCount: plans.length - activePlans.length,
      totalSubscribers,
      paidActiveSubscribers,
    };
  }, [plans]);

  function showNotice(text, type = 'success') {
    setBannerNotice({ text, type });
    window.setTimeout(() => setBannerNotice(null), 4000);
  }

  // Open Create Modal
  function handleOpenCreate() {
    setEditingPlanId(null);
    setFormData(DEFAULT_FORM_DATA);
    setFormErrors({});
    setIsEditorOpen(true);
  }

  // Open Edit Modal
  function handleOpenEdit(plan) {
    setEditingPlanId(plan._id);
    const inrMonthly = getPlanPrice(plan, 'monthly', 'INR');
    const inrYearly = getPlanPrice(plan, 'yearly', 'INR');
    const usdMonthly = getPlanPrice(plan, 'monthly', 'USD');
    const usdYearly = getPlanPrice(plan, 'yearly', 'USD');

    setFormData({
      name: plan.name,
      code: plan.code,
      tier: plan.tier,
      region: plan.region || 'global',
      trialDays: plan.trialDays ?? 0,
      isActive: plan.isActive ?? true,
      pricing: {
        inrMonthly,
        inrYearly,
        usdMonthly,
        usdYearly,
      },
      features: {
        customDomain: Boolean(plan.features?.customDomain),
        removeBranding: Boolean(plan.features?.removeBranding),
        ecommerceStore: Boolean(plan.features?.ecommerceStore),
        customCss: Boolean(plan.features?.customCss),
        leadCapture: Boolean(plan.features?.leadCapture),
        advancedSeo: Boolean(plan.features?.advancedSeo),
        customQr: Boolean(plan.features?.customQr),
        verifiedBadge: Boolean(plan.features?.verifiedBadge),
        prioritySupport: Boolean(plan.features?.prioritySupport),
        maxLinks: plan.features?.maxLinks ?? 50,
        analyticsRetentionDays: plan.features?.analyticsRetentionDays ?? 90,
        teamSeats: plan.features?.teamSeats ?? 1,
      },
    });
    setFormErrors({});
    setIsEditorOpen(true);
  }

  // Open Duplicate/Clone Modal
  function handleOpenDuplicate(plan) {
    setEditingPlanId(null);
    const inrMonthly = getPlanPrice(plan, 'monthly', 'INR');
    const inrYearly = getPlanPrice(plan, 'yearly', 'INR');
    const usdMonthly = getPlanPrice(plan, 'monthly', 'USD');
    const usdYearly = getPlanPrice(plan, 'yearly', 'USD');

    setFormData({
      name: `${plan.name} (Copy)`,
      code: `${plan.code}_copy`,
      tier: plan.tier,
      region: plan.region || 'global',
      trialDays: plan.trialDays ?? 0,
      isActive: true,
      pricing: {
        inrMonthly,
        inrYearly,
        usdMonthly,
        usdYearly,
      },
      features: { ...plan.features },
    });
    setFormErrors({});
    setIsEditorOpen(true);
  }

  // Form Validation
  function validateForm() {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Plan name is required.';
    }
    if (!formData.code.trim()) {
      errors.code = 'Plan code is required.';
    } else if (!/^[a-z0-9_-]+$/i.test(formData.code.trim())) {
      errors.code = 'Plan code must contain only letters, numbers, hyphens, and underscores.';
    } else {
      const exists = plans.some(
        (p) =>
          p.code.toLowerCase() === formData.code.trim().toLowerCase() &&
          p._id !== editingPlanId
      );
      if (exists) {
        errors.code = 'Plan code already exists. Please use a unique slug.';
      }
    }

    if (!ALLOWED_TIERS.includes(formData.tier)) {
      errors.tier = `Tier must be one of: ${ALLOWED_TIERS.join(', ')}`;
    }

    if (Number(formData.trialDays) < 0) {
      errors.trialDays = 'Trial days cannot be negative.';
    }

    if (Number(formData.pricing.inrMonthly) < 0 || Number(formData.pricing.inrYearly) < 0) {
      errors.pricingInr = 'INR prices cannot be negative.';
    }
    if (Number(formData.pricing.usdMonthly) < 0 || Number(formData.pricing.usdYearly) < 0) {
      errors.pricingUsd = 'USD prices cannot be negative.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  // Save Plan (Create or Update)
  function handleSavePlan(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const billingOptions = [
      {
        cycle: 'monthly',
        price: Number(formData.pricing.inrMonthly) || 0,
        currency: 'INR',
      },
      {
        cycle: 'yearly',
        price: Number(formData.pricing.inrYearly) || 0,
        currency: 'INR',
      },
      {
        cycle: 'monthly',
        price: Number(formData.pricing.usdMonthly) || 0,
        currency: 'USD',
      },
      {
        cycle: 'yearly',
        price: Number(formData.pricing.usdYearly) || 0,
        currency: 'USD',
      },
    ];

    const planPayload = {
      name: formData.name.trim(),
      code: formData.code.trim().toLowerCase(),
      tier: formData.tier,
      region: formData.region,
      trialDays: Number(formData.trialDays) || 0,
      isActive: Boolean(formData.isActive),
      billingOptions,
      features: {
        ...formData.features,
        maxLinks: Number(formData.features.maxLinks) || 10,
        analyticsRetentionDays: Number(formData.features.analyticsRetentionDays) || 7,
        teamSeats: Number(formData.features.teamSeats) || 1,
      },
      updatedAt: new Date().toISOString(),
    };

    if (editingPlanId) {
      // Update plan
      setPlans((prev) =>
        prev.map((item) =>
          item._id === editingPlanId ? { ...item, ...planPayload } : item
        )
      );
      showNotice(`Plan "${planPayload.name}" updated successfully.`);
    } else {
      // Create new plan
      const newPlan = {
        _id: `plan_${Date.now()}`,
        id: `plan_${Date.now()}`,
        ...planPayload,
        subscribersCount: 0,
        createdAt: new Date().toISOString(),
      };
      setPlans((prev) => [newPlan, ...prev]);
      showNotice(`Plan "${planPayload.name}" created successfully.`);
    }

    setIsEditorOpen(false);
  }

  // Archive Plan (Soft delete matching deletePlan controller)
  function handleConfirmArchive() {
    if (!archiveTarget) return;
    setPlans((prev) =>
      prev.map((item) =>
        item._id === archiveTarget._id ? { ...item, isActive: false } : item
      )
    );
    showNotice(`Plan "${archiveTarget.name}" has been archived and hidden from public signups.`);
    setArchiveTarget(null);
  }

  // Reactivate Plan
  function handleConfirmReactivate() {
    if (!reactivateTarget) return;
    setPlans((prev) =>
      prev.map((item) =>
        item._id === reactivateTarget._id ? { ...item, isActive: true } : item
      )
    );
    showNotice(`Plan "${reactivateTarget.name}" has been reactivated successfully.`);
    setReactivateTarget(null);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header & Page Meta */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-primary">
              Super Admin / Monetization
            </span>
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
              REST API v1
            </Badge>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
            Subscription Plans & Pricing
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
            Configure global pricing tiers, INR & USD billing cycles, and feature entitlements.
          </p>
        </div>

        <div className="flex w-full sm:w-auto shrink-0">
          <Button onClick={handleOpenCreate} className="w-full sm:w-auto shadow-sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Create Plan
          </Button>
        </div>
      </div>

      {/* Notification Banner */}
      {bannerNotice && (
        <div
          role="status"
          className={cn(
            'flex items-center justify-between rounded-lg border px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm shadow-xs transition-all',
            bannerNotice.type === 'error'
              ? 'border-destructive/30 bg-destructive/10 text-destructive'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200'
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium truncate">{bannerNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerNotice(null)}
            className="ml-2 rounded p-1 hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
            aria-label="Dismiss notice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Analytics KPI Ribbon - Responsive on mobile */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        <Card className="shadow-xs">
          <CardContent className="p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Active Plans</span>
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary shrink-0" />
            </div>
            <div className="mt-1 sm:mt-2 text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {stats.activePlansCount}
              <span className="ml-1 text-[11px] sm:text-xs font-normal text-muted-foreground">
                / {stats.totalPlans}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground truncate">
              {stats.archivedPlansCount} archived tier(s)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Subscribers</span>
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 shrink-0" />
            </div>
            <div className="mt-1 sm:mt-2 text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate">
              {stats.totalSubscribers.toLocaleString()}
            </div>
            <p className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground truncate">
              Registered workspaces
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Paid Subscriptions</span>
              <CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-600 shrink-0" />
            </div>
            <div className="mt-1 sm:mt-2 text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate">
              {stats.paidActiveSubscribers.toLocaleString()}
            </div>
            <p className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground truncate">
              Paid active accounts
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="p-3 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-medium text-muted-foreground truncate">Currencies</span>
              <div className="flex items-center text-xs font-bold text-muted-foreground shrink-0">
                <IndianRupee className="h-3 w-3" />
                <DollarSign className="h-3 w-3" />
              </div>
            </div>
            <div className="mt-1 sm:mt-2 text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              INR & USD
            </div>
            <p className="mt-0.5 text-[10px] sm:text-xs text-muted-foreground truncate">
              Dual localized pricing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Control Bar: Search, Filters, Currency & View Toggle */}
      <Card className="shadow-xs">
        <CardContent className="p-3 sm:p-4 space-y-3 lg:space-y-0">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search and Filters */}
            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
              {/* Search bar */}
              <div className="relative w-full sm:min-w-[200px] sm:flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search plan name, slug..."
                  className="pl-8 sm:pl-9 h-9 text-xs sm:text-sm"
                  aria-label="Search plans"
                />
              </div>

              {/* Filters: Responsive 3-col grid on mobile, flex on desktop */}
              <div className="grid grid-cols-3 gap-1.5 w-full sm:flex sm:w-auto sm:items-center sm:gap-2">
                {/* Tier Filter */}
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 sm:px-3 text-[11px] sm:text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  aria-label="Filter by Tier"
                >
                  <option value="all">All Tiers</option>
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                  <option value="business">Business</option>
                  <option value="enterprise">Enterprise</option>
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 sm:px-3 text-[11px] sm:text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  aria-label="Filter by Status"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>

                {/* Region Filter */}
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2 sm:px-3 text-[11px] sm:text-xs font-medium text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  aria-label="Filter by Region"
                >
                  <option value="all">All Regions</option>
                  <option value="global">Global</option>
                  <option value="IN">India</option>
                  <option value="US">USA</option>
                </select>
              </div>
            </div>

            {/* Currency switcher, Cycle switcher & View Mode */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
              {/* Currency Toggle */}
              <div className="inline-flex rounded-lg border bg-muted/60 p-0.5">
                <button
                  type="button"
                  onClick={() => setDisplayCurrency('INR')}
                  className={cn(
                    'flex items-center gap-1 rounded-md px-2 py-1 text-[11px] sm:text-xs font-semibold transition-colors',
                    displayCurrency === 'INR'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="Display in Indian Rupees"
                >
                  <IndianRupee className="h-3 w-3" /> INR
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayCurrency('USD')}
                  className={cn(
                    'flex items-center gap-1 rounded-md px-2 py-1 text-[11px] sm:text-xs font-semibold transition-colors',
                    displayCurrency === 'USD'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="Display in US Dollars"
                >
                  <DollarSign className="h-3 w-3" /> USD
                </button>
              </div>

              {/* Billing Cycle Preview Toggle */}
              <div className="inline-flex rounded-lg border bg-muted/60 p-0.5">
                <button
                  type="button"
                  onClick={() => setDisplayCycle('monthly')}
                  className={cn(
                    'rounded-md px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors',
                    displayCycle === 'monthly'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayCycle('yearly')}
                  className={cn(
                    'flex items-center gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-colors',
                    displayCycle === 'yearly'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  Annual
                  <span className="rounded bg-emerald-100 px-1 py-0.2 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    -17%
                  </span>
                </button>
              </div>

              {/* Cards vs Table Switcher */}
              <div className="inline-flex rounded-lg border bg-muted/60 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={cn(
                    'rounded-md p-1.5 transition-colors',
                    viewMode === 'cards'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="Card view"
                  aria-label="Card view"
                >
                  <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={cn(
                    'rounded-md p-1.5 transition-colors',
                    viewMode === 'table'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  title="Table view"
                  aria-label="Table view"
                >
                  <TableIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content: Cards View or Table View */}
      {filteredPlans.length === 0 ? (
        <Card className="p-8 sm:p-12 text-center shadow-xs">
          <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-muted">
            <SlidersHorizontal className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
          </div>
          <h3 className="mt-3 sm:mt-4 text-base font-semibold text-foreground">No plans match filters</h3>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Try adjusting your search criteria or reset the filters.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setTierFilter('all');
                setStatusFilter('all');
                setRegionFilter('all');
              }}
            >
              Reset Filters
            </Button>
            <Button size="sm" onClick={handleOpenCreate}>
              <Plus className="mr-1 h-3.5 w-3.5" />
              Create Plan
            </Button>
          </div>
        </Card>
      ) : viewMode === 'cards' ? (
        /* CARDS GRID VIEW - Responsive grid */
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPlans.map((plan) => {
            const tierMeta = TIER_CONFIG[plan.tier] || TIER_CONFIG.premium;
            const TierIcon = tierMeta.icon;
            const primaryPrice = getPlanPrice(plan, displayCycle, displayCurrency);
            const secondaryCurrency = displayCurrency === 'INR' ? 'USD' : 'INR';
            const secondaryPrice = getPlanPrice(plan, displayCycle, secondaryCurrency);

            return (
              <Card
                key={plan._id}
                className={cn(
                  'relative flex flex-col justify-between overflow-hidden shadow-xs transition-all duration-200 hover:shadow-md',
                  !plan.isActive && 'opacity-70 border-dashed bg-muted/20'
                )}
              >
                {/* Header Gradient */}
                <div
                  className={cn(
                    'h-1.5 sm:h-2 w-full bg-gradient-to-r',
                    tierMeta.headerGradient
                  )}
                />

                <CardHeader className="p-4 sm:p-5 pb-2 sm:pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold',
                        tierMeta.colorClasses
                      )}
                    >
                      <TierIcon className="h-3.5 w-3.5 shrink-0" />
                      {tierMeta.label}
                    </span>

                    {plan.isActive ? (
                      <Badge variant="success" className="text-[10px] py-0 px-1.5">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px] py-0 px-1.5">
                        Archived
                      </Badge>
                    )}
                  </div>

                  <div className="mt-2.5 sm:mt-3">
                    <CardTitle className="text-lg sm:text-xl font-bold truncate">{plan.name}</CardTitle>
                    <code className="text-[10px] sm:text-[11px] text-muted-foreground">{plan.code}</code>
                  </div>

                  {/* Price display */}
                  <div className="mt-3 rounded-lg bg-muted/40 p-2.5 sm:p-3">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                        {formatPriceDisplay(primaryPrice, displayCurrency)}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        / {displayCycle === 'monthly' ? 'month' : 'year'}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] text-muted-foreground">
                      <span className="truncate">
                        Alt: {formatPriceDisplay(secondaryPrice, secondaryCurrency)}
                      </span>
                      {plan.trialDays > 0 ? (
                        <span className="font-medium text-primary shrink-0">
                          {plan.trialDays}d trial
                        </span>
                      ) : (
                        <span className="shrink-0">No trial</span>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 p-4 sm:p-5 pt-1 sm:pt-2">
                  {/* Entitlements checklist */}
                  <div className="space-y-2 text-xs">
                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Key Entitlements
                    </p>

                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex items-center gap-2">
                        {plan.features?.customDomain ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11px] sm:text-xs truncate',
                            plan.features?.customDomain
                              ? 'text-foreground'
                              : 'text-muted-foreground line-through'
                          )}
                        >
                          Custom domain
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {plan.features?.removeBranding ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11px] sm:text-xs truncate',
                            plan.features?.removeBranding
                              ? 'text-foreground'
                              : 'text-muted-foreground line-through'
                          )}
                        >
                          Remove branding watermark
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {plan.features?.ecommerceStore ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11px] sm:text-xs truncate',
                            plan.features?.ecommerceStore
                              ? 'text-foreground'
                              : 'text-muted-foreground line-through'
                          )}
                        >
                          Digital storefront checkout
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {plan.features?.customCss ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11px] sm:text-xs truncate',
                            plan.features?.customCss
                              ? 'text-foreground'
                              : 'text-muted-foreground line-through'
                          )}
                        >
                          Custom CSS & theme builder
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {plan.features?.prioritySupport ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                        )}
                        <span
                          className={cn(
                            'text-[11px] sm:text-xs truncate',
                            plan.features?.prioritySupport
                              ? 'text-foreground'
                              : 'text-muted-foreground line-through'
                          )}
                        >
                          Priority VIP support
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded border bg-muted/20 p-2 text-[10px] sm:text-[11px]">
                      <div className="truncate">
                        <span className="text-muted-foreground">Links: </span>
                        <strong className="text-foreground">
                          {plan.features?.maxLinks >= 9999 ? 'Unlimited' : plan.features?.maxLinks}
                        </strong>
                      </div>
                      <div className="truncate">
                        <span className="text-muted-foreground">Seats: </span>
                        <strong className="text-foreground">{plan.features?.teamSeats ?? 1}</strong>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-muted-foreground">Analytics: </span>
                        <strong className="text-foreground">
                          {plan.features?.analyticsRetentionDays ?? 7}d retention
                        </strong>
                      </div>
                    </div>

                    {/* Subscriber count */}
                    <div className="mt-2 flex items-center justify-between border-t pt-2 text-[11px] text-muted-foreground">
                      <span>Subscribers</span>
                      <span className="font-semibold text-foreground">
                        {plan.subscribersCount?.toLocaleString() || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col gap-2 border-t p-3 sm:p-4">
                  <div className="grid w-full grid-cols-2 gap-1.5 sm:gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(plan)}
                      className="w-full text-xs h-8"
                    >
                      <Pencil className="mr-1 h-3.5 w-3.5" />
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setInspectPlan(plan)}
                      className="w-full text-xs h-8"
                    >
                      <FileCode className="mr-1 h-3.5 w-3.5" />
                      Details
                    </Button>
                  </div>

                  <div className="flex w-full items-center justify-between gap-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleOpenDuplicate(plan)}
                      className="text-[11px] text-muted-foreground hover:text-foreground h-7 px-2"
                    >
                      <Copy className="mr-1 h-3 w-3" /> Duplicate
                    </Button>

                    {plan.isActive ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setArchiveTarget(plan)}
                        className="text-[11px] text-destructive hover:bg-destructive/10 h-7 px-2"
                      >
                        <Archive className="mr-1 h-3 w-3" /> Archive
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setReactivateTarget(plan)}
                        className="text-[11px] text-emerald-600 hover:bg-emerald-50 h-7 px-2"
                      >
                        <RotateCcw className="mr-1 h-3 w-3" /> Reactivate
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        /* STRUCTURED TABLE VIEW */
        <Card className="overflow-hidden shadow-xs">
          {/* Mobile swipe helper */}
          <div className="block sm:hidden border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground flex items-center justify-between">
            <span>👈 Swipe horizontally to view full table</span>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className="text-primary font-medium"
            >
              Switch to Cards
            </button>
          </div>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b bg-muted/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Plan & Code</th>
                    <th className="px-3 py-3">Tier</th>
                    <th className="px-3 py-3">INR Pricing</th>
                    <th className="px-3 py-3">USD Pricing</th>
                    <th className="px-3 py-3">Trial & Region</th>
                    <th className="px-3 py-3">Subscribers</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-xs">
                  {filteredPlans.map((plan) => {
                    const tierMeta = TIER_CONFIG[plan.tier] || TIER_CONFIG.premium;
                    const inrMonthly = getPlanPrice(plan, 'monthly', 'INR');
                    const inrYearly = getPlanPrice(plan, 'yearly', 'INR');
                    const usdMonthly = getPlanPrice(plan, 'monthly', 'USD');
                    const usdYearly = getPlanPrice(plan, 'yearly', 'USD');

                    return (
                      <tr
                        key={plan._id}
                        className={cn(
                          'transition-colors hover:bg-muted/40',
                          !plan.isActive && 'bg-muted/10 opacity-70'
                        )}
                      >
                        {/* Name & Code */}
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => setInspectPlan(plan)}
                            className="text-left group"
                          >
                            <span className="block font-semibold text-foreground group-hover:text-primary">
                              {plan.name}
                            </span>
                            <code className="text-[10px] text-muted-foreground">{plan.code}</code>
                          </button>
                        </td>

                        {/* Tier */}
                        <td className="px-3 py-3.5">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                              tierMeta.colorClasses
                            )}
                          >
                            {tierMeta.label}
                          </span>
                        </td>

                        {/* INR Pricing */}
                        <td className="px-3 py-3.5 font-medium">
                          <div className="flex flex-col">
                            <span className="text-foreground">
                              {formatPriceDisplay(inrMonthly, 'INR')}/mo
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {formatPriceDisplay(inrYearly, 'INR')}/yr
                            </span>
                          </div>
                        </td>

                        {/* USD Pricing */}
                        <td className="px-3 py-3.5 font-medium">
                          <div className="flex flex-col">
                            <span className="text-foreground">
                              {formatPriceDisplay(usdMonthly, 'USD')}/mo
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {formatPriceDisplay(usdYearly, 'USD')}/yr
                            </span>
                          </div>
                        </td>

                        {/* Trial & Region */}
                        <td className="px-3 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-medium text-foreground">
                              {plan.trialDays > 0 ? `${plan.trialDays}d trial` : 'No trial'}
                            </span>
                            <span className="text-[10px] text-muted-foreground uppercase">
                              {plan.region}
                            </span>
                          </div>
                        </td>

                        {/* Subscribers */}
                        <td className="px-3 py-3.5 font-semibold text-foreground">
                          {plan.subscribersCount?.toLocaleString() || 0}
                        </td>

                        {/* Status */}
                        <td className="px-3 py-3.5">
                          {plan.isActive ? (
                            <Badge variant="success" className="text-[10px] py-0 px-1.5">
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-[10px] py-0 px-1.5">
                              Archived
                            </Badge>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => handleOpenEdit(plan)}
                              title="Edit Plan"
                              className="h-7 w-7 p-0"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span className="sr-only">Edit {plan.name}</span>
                            </Button>

                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => handleOpenDuplicate(plan)}
                              title="Duplicate Plan"
                              className="h-7 w-7 p-0"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              <span className="sr-only">Duplicate {plan.name}</span>
                            </Button>

                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => setInspectPlan(plan)}
                              title="View Payload Details"
                              className="h-7 w-7 p-0"
                            >
                              <FileCode className="h-3.5 w-3.5" />
                              <span className="sr-only">Inspect {plan.name}</span>
                            </Button>

                            {plan.isActive ? (
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => setArchiveTarget(plan)}
                                className="text-destructive hover:bg-destructive/10 h-7 w-7 p-0"
                                title="Archive Plan"
                              >
                                <Archive className="h-3.5 w-3.5" />
                                <span className="sr-only">Archive {plan.name}</span>
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => setReactivateTarget(plan)}
                                className="text-emerald-600 hover:bg-emerald-50 h-7 w-7 p-0"
                                title="Reactivate Plan"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span className="sr-only">Reactivate {plan.name}</span>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t bg-muted/20 px-3 sm:px-4 py-2.5 text-[11px] text-muted-foreground flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1">
              <span>
                Showing {filteredPlans.length} of {plans.length} total plan tiers
              </span>
              <span>
                Enum Tiers: {ALLOWED_TIERS.join(', ')} · Cycles: {ALLOWED_CYCLES.join(', ')}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* CREATE / EDIT PLAN DIALOG - Mobile friendly */}
      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="w-[94vw] max-w-3xl max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-xl">
          <form onSubmit={handleSavePlan} className="space-y-4 sm:space-y-6">
            <DialogHeader className="text-left">
              <DialogTitle className="text-lg sm:text-xl">
                {editingPlanId ? `Edit Plan: ${formData.name}` : 'Create Subscription Plan'}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Define tier enums, dual INR/USD billing rates, trial periods, and gating entitlements.
              </DialogDescription>
            </DialogHeader>

            {/* General Plan Information */}
            <div className="space-y-3.5 rounded-lg border bg-muted/10 p-3 sm:p-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                1. Plan Identity & Scope
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  label="Plan Name"
                  htmlFor="plan-name"
                  required
                  error={formErrors.name}
                  hint="Human-readable title (e.g. 'Premium Pro')"
                >
                  <Input
                    id="plan-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Business Growth"
                    className="h-9 text-xs sm:text-sm"
                  />
                </FormField>

                <FormField
                  label="Unique Code (Slug)"
                  htmlFor="plan-code"
                  required
                  error={formErrors.code}
                  hint="Lowercase slug (e.g. 'premium_pro', 'free')"
                >
                  <Input
                    id="plan-code"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value.toLowerCase().replace(/\s+/g, '_') })
                    }
                    placeholder="e.g. business_growth"
                    className="h-9 text-xs sm:text-sm font-mono"
                  />
                </FormField>

                <FormField
                  label="Subscription Tier (Enum)"
                  htmlFor="plan-tier"
                  required
                  error={formErrors.tier}
                  hint="Matches backend: free, premium, business, enterprise"
                >
                  <select
                    id="plan-tier"
                    value={formData.tier}
                    onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs sm:text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {ALLOWED_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier.toUpperCase()} ({TIER_CONFIG[tier]?.label || tier})
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  label="Regional Availability"
                  htmlFor="plan-region"
                  hint="Geo filter for storefront gating"
                >
                  <select
                    id="plan-region"
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs sm:text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {ALLOWED_REGIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="grid gap-3 pt-1 sm:grid-cols-2">
                <FormField
                  label="Trial Period (Days)"
                  htmlFor="trial-days"
                  error={formErrors.trialDays}
                  hint="0 for none, or standard shortcuts"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      id="trial-days"
                      type="number"
                      min="0"
                      value={formData.trialDays}
                      onChange={(e) =>
                        setFormData({ ...formData, trialDays: Math.max(0, parseInt(e.target.value) || 0) })
                      }
                      className="w-20 sm:w-24 h-9 text-xs sm:text-sm"
                    />
                    <div className="flex flex-wrap gap-1 shrink-0">
                      {[0, 7, 14, 30].map((days) => (
                        <Button
                          key={days}
                          type="button"
                          variant={formData.trialDays === days ? 'default' : 'outline'}
                          size="xs"
                          onClick={() => setFormData({ ...formData, trialDays: days })}
                          className="h-8 px-2 text-xs"
                        >
                          {days === 0 ? 'None' : `${days}d`}
                        </Button>
                      ))}
                    </div>
                  </div>
                </FormField>

                <div className="flex flex-col justify-center">
                  <label htmlFor="is-active-switch" className="text-xs sm:text-sm font-medium text-foreground">
                    Active Status
                  </label>
                  <div className="mt-2 flex items-center gap-2.5">
                    <Switch
                      id="is-active-switch"
                      checked={formData.isActive}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, isActive: checked })
                      }
                      className="shrink-0"
                    />
                    <span className="text-xs text-muted-foreground truncate">
                      {formData.isActive ? (
                        <span className="font-semibold text-emerald-600">
                          Active (Visible for users)
                        </span>
                      ) : (
                        <span className="font-semibold text-destructive">
                          Archived (Hidden)
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* DUAL CURRENCY PRICING MATRIX */}
            <div className="space-y-3.5 rounded-lg border bg-muted/10 p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  2. Pricing Matrix (INR & USD)
                </h3>
                <span className="text-[10px] text-muted-foreground">
                  monthly / yearly
                </span>
              </div>

              {/* INR Pricing */}
              <div className="rounded-md border bg-background p-3 shadow-xs">
                <div className="flex items-center gap-1.5 font-medium text-foreground text-xs sm:text-sm mb-2.5">
                  <IndianRupee className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Indian Rupee Pricing (INR - ₹)</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <FormField
                    label="Monthly Price (₹)"
                    htmlFor="inr-monthly"
                    error={formErrors.pricingInr}
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-xs">
                        ₹
                      </span>
                      <Input
                        id="inr-monthly"
                        type="number"
                        min="0"
                        value={formData.pricing.inrMonthly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              inrMonthly: Math.max(0, parseFloat(e.target.value) || 0),
                            },
                          })
                        }
                        className="pl-7 sm:pl-8 h-9 text-xs sm:text-sm"
                      />
                    </div>
                  </FormField>

                  <FormField
                    label="Yearly Price (₹)"
                    htmlFor="inr-yearly"
                    hint={
                      formData.pricing.inrMonthly > 0
                        ? `₹${Math.round(formData.pricing.inrYearly / 12)}/mo (${Math.max(
                            0,
                            Math.round(
                              (1 - formData.pricing.inrYearly / (formData.pricing.inrMonthly * 12)) * 100
                            )
                          )}% save)`
                        : 'Free tier'
                    }
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-xs">
                        ₹
                      </span>
                      <Input
                        id="inr-yearly"
                        type="number"
                        min="0"
                        value={formData.pricing.inrYearly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              inrYearly: Math.max(0, parseFloat(e.target.value) || 0),
                            },
                          })
                        }
                        className="pl-7 sm:pl-8 h-9 text-xs sm:text-sm"
                      />
                    </div>
                  </FormField>
                </div>
              </div>

              {/* USD Pricing */}
              <div className="rounded-md border bg-background p-3 shadow-xs">
                <div className="flex items-center gap-1.5 font-medium text-foreground text-xs sm:text-sm mb-2.5">
                  <DollarSign className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                  <span>US Dollar Pricing (USD - $)</span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <FormField
                    label="Monthly Price ($)"
                    htmlFor="usd-monthly"
                    error={formErrors.pricingUsd}
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-xs">
                        $
                      </span>
                      <Input
                        id="usd-monthly"
                        type="number"
                        min="0"
                        value={formData.pricing.usdMonthly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              usdMonthly: Math.max(0, parseFloat(e.target.value) || 0),
                            },
                          })
                        }
                        className="pl-7 sm:pl-8 h-9 text-xs sm:text-sm"
                      />
                    </div>
                  </FormField>

                  <FormField
                    label="Yearly Price ($)"
                    htmlFor="usd-yearly"
                    hint={
                      formData.pricing.usdMonthly > 0
                        ? `$${(formData.pricing.usdYearly / 12).toFixed(1)}/mo (${Math.max(
                            0,
                            Math.round(
                              (1 - formData.pricing.usdYearly / (formData.pricing.usdMonthly * 12)) * 100
                            )
                          )}% save)`
                        : 'Free tier'
                    }
                  >
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-xs">
                        $
                      </span>
                      <Input
                        id="usd-yearly"
                        type="number"
                        min="0"
                        value={formData.pricing.usdYearly}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            pricing: {
                              ...formData.pricing,
                              usdYearly: Math.max(0, parseFloat(e.target.value) || 0),
                            },
                          })
                        }
                        className="pl-7 sm:pl-8 h-9 text-xs sm:text-sm"
                      />
                    </div>
                  </FormField>
                </div>
              </div>
            </div>

            {/* ENTITLEMENTS & FEATURE-FLAG CHECKLIST */}
            <div className="space-y-3.5 rounded-lg border bg-muted/10 p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    3. Entitlement & Feature Flag Map
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Read by subscription-gating middleware
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px] w-fit">
                  features (Mixed)
                </Badge>
              </div>

              {/* Boolean Switches Grid */}
              <div className="grid gap-2 sm:grid-cols-2">
                {ENTITLEMENT_FIELDS.filter((f) => f.type === 'boolean').map((field) => (
                  <label
                    key={field.key}
                    className="flex cursor-pointer items-start justify-between rounded-lg border bg-background p-2.5 sm:p-3 transition-colors hover:bg-muted/40"
                  >
                    <div className="space-y-0.5 pr-2 min-w-0">
                      <span className="text-xs font-semibold text-foreground block truncate">{field.label}</span>
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground line-clamp-2">{field.description}</p>
                    </div>
                    <Switch
                      checked={Boolean(formData.features[field.key])}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          features: {
                            ...formData.features,
                            [field.key]: checked,
                          },
                        })
                      }
                      className="shrink-0 ml-2 mt-0.5"
                    />
                  </label>
                ))}
              </div>

              {/* Numeric Limit Entitlements */}
              <div className="grid gap-2.5 pt-1 grid-cols-1 sm:grid-cols-3">
                <FormField
                  label="Max Active Links"
                  htmlFor="feature-max-links"
                  hint="9999 for unlimited"
                >
                  <Input
                    id="feature-max-links"
                    type="number"
                    min="1"
                    value={formData.features.maxLinks}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: {
                          ...formData.features,
                          maxLinks: parseInt(e.target.value) || 10,
                        },
                      })
                    }
                    className="h-9 text-xs sm:text-sm"
                  />
                </FormField>

                <FormField
                  label="Analytics Retention"
                  htmlFor="feature-analytics-retention"
                  hint="Days (e.g. 7, 90, 365)"
                >
                  <Input
                    id="feature-analytics-retention"
                    type="number"
                    min="1"
                    value={formData.features.analyticsRetentionDays}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: {
                          ...formData.features,
                          analyticsRetentionDays: parseInt(e.target.value) || 7,
                        },
                      })
                    }
                    className="h-9 text-xs sm:text-sm"
                  />
                </FormField>

                <FormField
                  label="Team Seats"
                  htmlFor="feature-team-seats"
                  hint="1 for personal, 5+ business"
                >
                  <Input
                    id="feature-team-seats"
                    type="number"
                    min="1"
                    value={formData.features.teamSeats}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        features: {
                          ...formData.features,
                          teamSeats: parseInt(e.target.value) || 1,
                        },
                      })
                    }
                    className="h-9 text-xs sm:text-sm"
                  />
                </FormField>
              </div>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditorOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" className="w-full sm:w-auto">
                {editingPlanId ? 'Save Changes' : 'Create Plan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* CONFIRM ARCHIVE DIALOG */}
      <Dialog open={Boolean(archiveTarget)} onOpenChange={() => setArchiveTarget(null)}>
        <DialogContent className="w-[92vw] max-w-md p-4 sm:p-6 rounded-xl">
          <DialogHeader>
            <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-2">
              <Archive className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <DialogTitle className="text-center text-base sm:text-lg">
              Archive Plan: {archiveTarget?.name}?
            </DialogTitle>
            <DialogDescription className="text-center text-xs">
              Deactivating this plan hides it from new public registrations.
              Existing subscribers ({archiveTarget?.subscribersCount || 0} creators) will retain active tier access.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3 text-xs space-y-1">
            <p>
              <strong>Code:</strong> <code>{archiveTarget?.code}</code>
            </p>
            <p>
              <strong>Tier:</strong> {archiveTarget?.tier}
            </p>
            <p>
              <strong>Current Status:</strong> Active
            </p>
          </div>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setArchiveTarget(null)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmArchive} className="w-full sm:w-auto">
              Confirm Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CONFIRM REACTIVATE DIALOG */}
      <Dialog open={Boolean(reactivateTarget)} onOpenChange={() => setReactivateTarget(null)}>
        <DialogContent className="w-[92vw] max-w-md p-4 sm:p-6 rounded-xl">
          <DialogHeader>
            <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 mb-2">
              <RotateCcw className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <DialogTitle className="text-center text-base sm:text-lg">
              Reactivate Plan: {reactivateTarget?.name}?
            </DialogTitle>
            <DialogDescription className="text-center text-xs">
              This will restore the plan to active status. Creators will once again be able to select and upgrade to this tier.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setReactivateTarget(null)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="default" onClick={handleConfirmReactivate} className="w-full sm:w-auto">
              Reactivate Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PLAN DETAILS & REST API PAYLOAD DRAWER - Responsive */}
      {inspectPlan && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex justify-end"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectPlan(null);
          }}
        >
          <aside className="w-full max-w-xl bg-background border-l shadow-2xl h-full overflow-y-auto flex flex-col animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="border-b px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur-xs z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileCode className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-foreground truncate">{inspectPlan.name}</h2>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{inspectPlan.code}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setInspectPlan(null)}
                aria-label="Close inspector"
                className="shrink-0 h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Drawer Body */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 flex-1 text-xs sm:text-sm">
              {/* Status and Tier Header - 3 col grid on all viewports */}
              <div className="grid grid-cols-3 gap-2 rounded-lg border bg-muted/20 p-3 sm:p-4 text-center sm:text-left">
                <div>
                  <span className="text-[10px] sm:text-xs text-muted-foreground block">Tier</span>
                  <p className="text-sm sm:text-base font-bold capitalize text-foreground truncate">{inspectPlan.tier}</p>
                </div>
                <div>
                  <span className="text-[10px] sm:text-xs text-muted-foreground block">Status</span>
                  <div className="mt-0.5">
                    {inspectPlan.isActive ? (
                      <Badge variant="success" className="text-[10px] py-0 px-1.5">Active</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px] py-0 px-1.5">Archived</Badge>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] sm:text-xs text-muted-foreground block">Subscribers</span>
                  <p className="text-sm sm:text-base font-bold text-foreground truncate">
                    {inspectPlan.subscribersCount?.toLocaleString() || 0}
                  </p>
                </div>
              </div>

              {/* Pricing breakdown */}
              <section className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Configured Billing Options
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {inspectPlan.billingOptions?.map((opt, idx) => (
                    <div key={idx} className="rounded-md border p-2.5 sm:p-3 bg-card text-xs">
                      <div className="flex items-center justify-between text-muted-foreground text-[10px] sm:text-xs">
                        <span className="uppercase font-semibold">{opt.currency}</span>
                        <span className="capitalize">{opt.cycle}</span>
                      </div>
                      <p className="mt-1 text-sm sm:text-base font-bold text-foreground">
                        {formatPriceDisplay(opt.price, opt.currency)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Entitlement Summary */}
              <section className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Entitlements Checklist
                </h3>
                <div className="rounded-md border p-3 sm:p-4 bg-card space-y-2 text-xs">
                  {Object.entries(inspectPlan.features || {}).map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between border-b pb-1.5 last:border-0 last:pb-0 gap-2">
                      <span className="text-muted-foreground truncate">{key}</span>
                      <span className="font-semibold text-foreground shrink-0">
                        {typeof val === 'boolean' ? (
                          val ? (
                            <span className="text-emerald-600 flex items-center gap-1">
                              <Check className="h-3 w-3" /> Yes
                            </span>
                          ) : (
                            <span className="text-muted-foreground flex items-center gap-1">
                              <X className="h-3 w-3" /> No
                            </span>
                          )
                        ) : (
                          String(val)
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Raw JSON matching GET /api/admin/plans/:id response */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    API Response Shape
                  </h3>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(inspectPlan, null, 2));
                      showNotice('Plan JSON payload copied to clipboard.');
                    }}
                    className="h-7 text-xs"
                  >
                    <Copy className="mr-1 h-3 w-3" /> Copy
                  </Button>
                </div>
                <pre className="rounded-lg border bg-slate-950 p-3 sm:p-4 text-[10px] sm:text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-56">
                  {JSON.stringify(
                    {
                      message: 'Plan retrieved successfully',
                      plan: inspectPlan,
                    },
                    null,
                    2
                  )}
                </pre>
              </section>
            </div>

            {/* Drawer Footer */}
            <div className="border-t p-3 sm:p-4 bg-muted/20 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setInspectPlan(null)} className="w-full sm:w-auto">
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const target = inspectPlan;
                  setInspectPlan(null);
                  handleOpenEdit(target);
                }}
                className="w-full sm:w-auto"
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit This Plan
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
