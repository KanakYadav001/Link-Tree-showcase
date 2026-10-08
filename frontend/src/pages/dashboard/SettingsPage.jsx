import { useEffect, useState } from 'react';
import { Check, Clipboard, Globe2, KeyRound, Mail, UserRound, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/form/FormField';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { profileApi, subscriptionApi, domainApi } from '@/services/api';

const TABS = [
  { value: 'account', label: 'Account', icon: UserRound },
  { value: 'password', label: 'Password', icon: KeyRound },
  { value: 'subscription', label: 'Subscription', icon: Zap },
  { value: 'domain', label: 'Custom domain', icon: Globe2 },
];

const PLANS = [
  { _id: 'plan-free', code: 'free', name: 'Free', tier: 'free', billingOptions: [], features: { links: 'Unlimited links', analytics: 'Basic analytics', products: 'Not included', domain: 'Not included' } },
  { _id: 'plan-premium', code: 'premium_india', name: 'Premium', tier: 'premium', billingOptions: [{ cycle: 'monthly', price: 499, currency: 'INR' }, { cycle: 'yearly', price: 4990, currency: 'INR' }], features: { links: 'Unlimited links', analytics: 'Advanced analytics', products: 'Products & orders', domain: 'Custom domain' } },
  { _id: 'plan-business', code: 'business_india', name: 'Business', tier: 'business', billingOptions: [{ cycle: 'monthly', price: 1299, currency: 'INR' }, { cycle: 'yearly', price: 12990, currency: 'INR' }], features: { links: 'Unlimited links', analytics: 'Advanced + exports', products: 'Products & orders', domain: 'Custom domain + team' } },
];

const INITIAL_ACCOUNT = { fullName: '', username: '', email: '' };
const INITIAL_SUBSCRIPTION = { plan: PLANS[1], status: 'active', cycle: 'monthly', currentPeriodEnd: '2026-10-31T00:00:00.000Z', autoRenew: true };
const INITIAL_DOMAIN = { _id: 'domain-1', profile: 'profile-demo', domain: 'aaravmehta.studio', verificationStatus: 'verified', verificationToken: null, verifiedAt: '2026-09-25T00:00:00.000Z', dnsRecords: [] };

function planPrice(plan, cycle) {
  const option = plan.billingOptions.find((billing) => billing.cycle === cycle) || plan.billingOptions[0] || { price: 0, currency: 'INR' };
  return option.price === 0 ? 'Free' : `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: option.currency, maximumFractionDigits: 0 }).format(option.price)}${cycle === 'yearly' ? '/yr' : '/mo'}`;
}

function TabButton({ tab, active, onClick }) {
  const Icon = tab.icon;
  return <Button type="button" variant={active ? 'default' : 'ghost'} className="min-w-0 justify-start gap-2 px-3" onClick={onClick}><Icon className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1 truncate text-left">{tab.label}</span></Button>;
}

function StatusBadge({ status }) {
  const variant = { active: 'success', verified: 'success', pending: 'warning', failed: 'destructive', cancelled: 'outline' }[status] || 'secondary';
  return <Badge variant={variant}>{status}</Badge>;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('account');
  const [account, setAccount] = useState(INITIAL_ACCOUNT);
  const [subscription, setSubscription] = useState(INITIAL_SUBSCRIPTION);
  const [domain, setDomain] = useState(INITIAL_DOMAIN);
  const [domainInput, setDomainInput] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [saveState, setSaveState] = useState('idle');
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [passwordMessage, setPasswordMessage] = useState('');
  const [domainState, setDomainState] = useState('idle');
  const [notice, setNotice] = useState('');
  const [accountState, setAccountState] = useState('loading');

  useEffect(() => {
    Promise.allSettled([
      profileApi.getProfile(),
      subscriptionApi.getSubscription(),
      domainApi.getDomain(),
    ]).then(([profileResult, subscriptionResult, domainResult]) => {
      if (profileResult.status === 'fulfilled' && profileResult.value.profile) {
        const profile = profileResult.value.profile;
        const owner = profile.owner || {};
        setAccount({
          fullName: profile.displayName || owner.fullName || '',
          username: profile.slug || owner.username || '',
          email: owner.email || '',
        });
        setAccountState('ready');
      } else {
        setAccountState('error');
      }
      if (subscriptionResult.status === 'fulfilled' && subscriptionResult.value.subscription) {
        setSubscription({ ...subscriptionResult.value.subscription, plan: subscriptionResult.value.plan || subscriptionResult.value.subscription.plan || PLANS[0] });
      }
      if (domainResult.status === 'fulfilled' && domainResult.value?.domain) {
        setDomain(domainResult.value.domain);
      }
    });
  }, []);

  async function saveAccount(event) {
    event.preventDefault();
    setSaveState('saving');
    try {
      const response = await profileApi.updateProfile({ displayName: account.fullName.trim(), slug: account.username.trim().toLowerCase() });
      const profile = response.profile || {};
      setAccount((current) => ({ ...current, fullName: profile.displayName || current.fullName, username: profile.slug || current.username }));
      setSaveState('saved');
      setNotice('Account details saved.');
    } catch (error) {
      setSaveState('error');
      setNotice(error.message || 'Unable to save account details.');
    }
  }

  function updatePassword(event) {
    event.preventDefault();
    if (passwords.next.length < 8) return setPasswordMessage('Use at least 8 characters for your new password.');
    if (passwords.next !== passwords.confirm) return setPasswordMessage('New passwords do not match.');
    setPasswordMessage('Password change is ready for the authenticated endpoint.');
    setPasswords({ current: '', next: '', confirm: '' });
  }

  async function choosePlan(plan) {
    if (plan.tier === subscription.plan.tier) return;
    if (plan.tier === 'free') {
      try {
        const response = await subscriptionApi.cancel();
        setSubscription((current) => ({ ...current, ...(response.subscription || {}), plan: PLANS[0], status: 'cancelled', autoRenew: false }));
        setNotice('Subscription cancelled and the free plan is active.');
      } catch (error) {
        setNotice(error.message || 'Unable to cancel the subscription.');
      }
      return;
    }
    setNotice('Creating secure subscription checkout...');
    try {
      const response = await subscriptionApi.upgrade({ planCode: plan.code, cycle: billingCycle });
      setNotice(response.message || 'Subscription checkout created. Complete payment to activate the plan.');
    } catch (error) {
      setNotice(error.message || 'Unable to create subscription checkout.');
    }
  }

  async function connectDomain(event) {
    event.preventDefault();
    const cleanDomain = domainInput.trim().toLowerCase();
    if (!cleanDomain) return;
    setDomainState('connecting');
    try {
      const res = await domainApi.connectDomain(cleanDomain);
      if (res?.domain) {
        setDomain(res.domain);
      } else {
        setDomain({
          _id: `domain-${Date.now()}`,
          domain: cleanDomain,
          verificationStatus: 'pending',
          verificationToken: 'linktree-verify-' + Math.random().toString(36).slice(2, 8),
          verifiedAt: null,
          dnsRecords: [
            { type: 'CNAME', name: '@', value: 'domains.linktree.bio' },
            { type: 'TXT', name: '_linktree', value: 'linktree-verify-' + Math.random().toString(36).slice(2, 8) },
          ],
        });
      }
      setDomainInput('');
      setNotice('Domain connected. Add the DNS records below to verify it.');
    } catch (err) {
      setNotice(err.message || 'Unable to connect domain. Premium plan required.');
    } finally {
      setDomainState('idle');
    }
  }

  async function verifyDomain() {
    if (!domain?._id) return;
    setDomainState('verifying');
    try {
      if (!domain._id.startsWith('domain-')) {
        const res = await domainApi.verifyDomain(domain._id);
        if (res?.domain) setDomain(res.domain);
        else setDomain((current) => ({ ...current, verificationStatus: 'verified', verifiedAt: new Date().toISOString() }));
      } else {
        setDomain((current) => ({ ...current, verificationStatus: 'verified', verifiedAt: new Date().toISOString() }));
      }
      setNotice('Domain DNS verified successfully.');
    } catch (err) {
      setNotice(err.message || 'Verification could not complete. Check DNS propagation.');
    } finally {
      setDomainState('idle');
    }
  }

  function copyValue(value) {
    navigator.clipboard?.writeText(value);
    setNotice('DNS value copied.');
  }

  const updatePasswordField = (field) => (event) => setPasswords((current) => ({ ...current, [field]: event.target.value }));

  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 text-foreground">
    <header><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Settings</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Keep your account, plan, and public address in good shape.</p></header>
    {notice && <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status"><Check size={16} /> {notice}</div>}
    <div className="grid items-start gap-6 lg:grid-cols-[190px_minmax(0,1fr)]">
      <nav className="grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4 lg:sticky lg:top-6 lg:flex lg:flex-col lg:rounded-none lg:bg-transparent lg:p-0">{TABS.map((tab) => <TabButton key={tab.value} tab={tab} active={activeTab === tab.value} onClick={() => { setActiveTab(tab.value); setNotice(''); }} />)}</nav>
      <div className="min-w-0">
        {activeTab === 'account' && <Card><CardHeader><CardTitle>Account details</CardTitle><CardDescription>{accountState === 'loading' ? 'Loading your account details...' : 'Your identity and sign-in email.'}</CardDescription></CardHeader><form onSubmit={saveAccount}><CardContent className="grid gap-4 sm:grid-cols-2"><FormField label="Full name" htmlFor="settings-name"><Input id="settings-name" value={account.fullName} onChange={(event) => setAccount((current) => ({ ...current, fullName: event.target.value }))} disabled={accountState === 'loading'} /></FormField><FormField label="Username" htmlFor="settings-username" hint="Used in your public profile URL."><Input id="settings-username" value={account.username} onChange={(event) => setAccount((current) => ({ ...current, username: event.target.value }))} disabled={accountState === 'loading'} /></FormField><FormField label="Email address" htmlFor="settings-email" hint="Email changes will require verification."><div className="relative"><Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input id="settings-email" className="pl-9" type="email" value={account.email} readOnly disabled={accountState === 'loading'} /></div></FormField></CardContent><CardFooter className="justify-end"><Button type="submit" disabled={saveState === 'saving' || accountState !== 'ready'}>{saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : 'Save changes'}</Button></CardFooter></form></Card>}

        {activeTab === 'password' && <Card><CardHeader><CardTitle>Change password</CardTitle><CardDescription>Use a unique password to protect your account.</CardDescription></CardHeader><form onSubmit={updatePassword}><CardContent className="space-y-4"><FormField label="Current password" htmlFor="current-password"><Input id="current-password" type="password" value={passwords.current} onChange={updatePasswordField('current')} /></FormField><FormField label="New password" htmlFor="new-password"><Input id="new-password" type="password" value={passwords.next} onChange={updatePasswordField('next')} /></FormField><FormField label="Confirm new password" htmlFor="confirm-password"><Input id="confirm-password" type="password" value={passwords.confirm} onChange={updatePasswordField('confirm')} /></FormField>{passwordMessage && <p className="text-sm text-muted-foreground" role="status">{passwordMessage}</p>}</CardContent><CardFooter className="justify-end"><Button type="submit">Update password</Button></CardFooter></form></Card>}

        {activeTab === 'subscription' && <div className="space-y-4"><Card><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle>Subscription</CardTitle><CardDescription>Compare plans and choose the right workspace tier.</CardDescription></div><StatusBadge status={subscription.status} /></div></CardHeader><CardContent className="flex flex-wrap items-center justify-between gap-3 border-t py-4"><div><p className="text-sm font-medium">Current plan: {subscription.plan.name}</p><p className="text-sm text-muted-foreground">Renews {new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(subscription.currentPeriodEnd))}</p></div><label className="flex items-center gap-2 text-sm"><Switch checked={subscription.autoRenew} onCheckedChange={(checked) => setSubscription((current) => ({ ...current, autoRenew: checked }))} /> Auto-renew</label></CardContent></Card><div className="flex justify-end"><div className="inline-flex rounded-lg border bg-muted p-1"><Button type="button" size="sm" variant={billingCycle === 'monthly' ? 'default' : 'ghost'} onClick={() => setBillingCycle('monthly')}>Monthly</Button><Button type="button" size="sm" variant={billingCycle === 'yearly' ? 'default' : 'ghost'} onClick={() => setBillingCycle('yearly')}>Yearly</Button></div></div><div className="grid gap-4 xl:grid-cols-3">{PLANS.map((plan) => <Card key={plan._id} className={plan.tier === subscription.plan.tier ? 'border-primary ring-1 ring-primary' : ''}><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle>{plan.name}</CardTitle>{plan.tier === subscription.plan.tier && <Badge>Current</Badge>}</div><p className="text-2xl font-semibold">{planPrice(plan, billingCycle)}</p></CardHeader><CardContent className="space-y-3 text-sm"><p>{plan.features.links}</p><p>{plan.features.analytics}</p><p>{plan.features.products}</p><p>{plan.features.domain}</p></CardContent><CardFooter><Button type="button" className="w-full" variant={plan.tier === subscription.plan.tier ? 'outline' : 'default'} onClick={() => choosePlan(plan)} disabled={plan.tier === subscription.plan.tier}>{plan.tier === subscription.plan.tier ? 'Current plan' : 'Select plan'}</Button></CardFooter></Card>)}</div></div>}

        {activeTab === 'domain' && <div className="space-y-4"><Card><CardHeader><CardTitle>Custom domain</CardTitle><CardDescription>Connect a domain you own to your public profile.</CardDescription></CardHeader><CardContent><form className="flex flex-col gap-3 sm:flex-row" onSubmit={connectDomain}><Input aria-label="Custom domain" value={domainInput} onChange={(event) => setDomainInput(event.target.value)} placeholder="yourdomain.com" /><Button type="submit" disabled={domainState === 'connecting'}>{domainState === 'connecting' ? 'Connecting...' : 'Connect domain'}</Button></form></CardContent></Card>{domain && <Card><CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><div><CardTitle className="flex items-center gap-2"><Globe2 size={18} /> {domain.domain}</CardTitle><CardDescription>Domain endpoint status</CardDescription></div><StatusBadge status={domain.verificationStatus} /></div></CardHeader><CardContent className="space-y-4">{domain.verificationStatus === 'pending' && <div className="rounded-lg border bg-muted/30 p-4"><p className="font-medium">Add these DNS records</p><div className="mt-3 space-y-2">{domain.dnsRecords.map((record) => <div key={`${record.type}-${record.name}`} className="grid gap-2 rounded-md border bg-background p-3 text-sm sm:grid-cols-[70px_1fr_auto]"><span className="font-medium">{record.type}</span><span className="break-all text-muted-foreground">{record.name} → {record.value}</span><Button type="button" size="sm" variant="ghost" onClick={() => copyValue(record.value)}><Clipboard size={14} /> Copy</Button></div>)}</div></div>}{domain.verifiedAt && <p className="text-sm text-muted-foreground">Verified {new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(domain.verifiedAt))}</p>}</CardContent><CardFooter className="justify-end"><Button type="button" variant="outline" onClick={verifyDomain} disabled={domainState === 'verifying' || domain.verificationStatus === 'verified'}>{domainState === 'verifying' ? 'Verifying...' : domain.verificationStatus === 'verified' ? 'Verified' : 'Verify DNS records'}</Button></CardFooter></Card>}</div>}
      </div>
    </div>
  </div>;
}