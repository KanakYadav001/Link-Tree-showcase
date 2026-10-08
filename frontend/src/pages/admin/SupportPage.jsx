import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Inbox,
  LifeBuoy,
  Lock,
  Search,
  Send,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import api from '@/services/api';

/**
 * Backend Model Enums & Constants
 * Matches backend/src/models/SupportTicket.js
 */
const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'billing', label: 'Billing & Payments' },
  { value: 'technical', label: 'Technical & Domain' },
  { value: 'theme', label: 'Theme & Styling' },
  { value: 'account', label: 'Account & Security' },
  { value: 'other', label: 'Other Inquiries' },
];

const PRIORITIES = [
  { value: 'all', label: 'All Priorities' },
  { value: 'urgent', label: 'Urgent', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200 border-rose-300' },
  { value: 'high', label: 'High', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200 border-amber-300' },
  { value: 'normal', label: 'Normal', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 border-blue-300' },
  { value: 'low', label: 'Low', color: 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 border-slate-300' },
];

const STATUSES = [
  { value: 'all', label: 'All Statuses' },
  { value: 'open', label: 'Open', badgeVariant: 'success' },
  { value: 'in_progress', label: 'In Progress', badgeVariant: 'default' },
  { value: 'resolved', label: 'Resolved', badgeVariant: 'outline' },
  { value: 'closed', label: 'Closed', badgeVariant: 'secondary' },
];

const STAFF_MEMBERS = [
  { id: 'admin_1', name: 'Sarah Jenkins', email: 'sarah.j@linktree.internal', role: 'Lead Support' },
  { id: 'admin_2', name: 'Devon Vance', email: 'devon.v@linktree.internal', role: 'Billing Specialist' },
  { id: 'admin_3', name: 'Priya Nambiar', email: 'priya.n@linktree.internal', role: 'Theme Engineer' },
  { id: 'admin_4', name: 'Alex Rivera', email: 'alex.r@linktree.internal', role: 'Security Ops' },
];

const CANNED_RESPONSES = [
  {
    id: 'dns_guide',
    title: 'Custom Domain DNS Guide',
    category: 'technical',
    text: 'To connect your custom domain, please create a CNAME record in your registrar DNS settings:\n- Host/Name: @ or bio\n- Value/Target: cname.linktree.io\n- TTL: Auto / 3600\n\nDNS propagation usually takes between 15 minutes and 24 hours. Let us know once added and our automated SSL daemon will provision your certificate.',
  },
  {
    id: 'billing_gstin',
    title: 'GSTIN / Tax Invoice Update',
    category: 'billing',
    text: 'We have updated your workspace GSTIN and tax identifier on file. Your revised tax invoice has been regenerated and is now accessible under your Admin Invoices tab. Please review and let us know if any further updates are needed.',
  },
  {
    id: 'storefront_download',
    title: 'Storefront Download Token Renewed',
    category: 'technical',
    text: 'We have refreshed the secure download tokens for your buyer. A renewed download email has been dispatched automatically, valid for an additional 72 hours.',
  },
  {
    id: 'theme_patch',
    title: 'Theme Mobile CSS Fix Applied',
    category: 'theme',
    text: 'Thank you for reporting this layout nuance. Our styling engine has deployed a patch to prevent font clipping on iOS Safari. Please clear your mobile browser cache and reload your profile to verify the fix.',
  },
  {
    id: 'account_verification',
    title: 'Creator Verification Checklist',
    category: 'account',
    text: 'To complete official blue badge verification, please ensure your profile has an avatar, bio, at least 3 active destinations, and an active Pro or Business subscription. Our moderation team reviews batches every weekday.',
  },
];

/**
 * Initial Mock Tickets
 */
const INITIAL_TICKETS = [
  {
    _id: 'tkt_4891',
    ticketNumber: 'TKT-4891',
    subject: 'Need help connecting custom domain bio.northstar.design',
    category: 'technical',
    priority: 'high',
    status: 'open',
    assignedTo: 'admin_1', // Sarah Jenkins
    createdAt: '2025-10-06T19:30:00.000Z',
    updatedAt: '2025-10-06T20:15:00.000Z',
    creator: {
      name: 'Aarav Mehta',
      email: 'aarav@northstar.design',
      slug: 'aarav-mehta',
      accountType: 'Business',
      tier: 'Business Growth',
      country: 'India',
      linksCount: 8,
      viewsCount: '24.8K',
      joined: 'Jan 2025',
    },
    messages: [
      {
        authorType: 'User',
        authorName: 'Aarav Mehta',
        body: 'Hello team, I added the CNAME record for bio.northstar.design pointing to cname.linktree.io about 3 hours ago on Cloudflare, but the status still says "Pending SSL verification" in my dashboard. Could someone check if our DNS is configured properly?',
        isInternalNote: false,
        createdAt: '2025-10-06T19:30:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Sarah Jenkins',
        body: 'Investigated Cloudflare proxy status: user had Cloudflare orange-cloud proxy enabled, which prevents our Let\'s Encrypt HTTP challenge. Prompted user to switch proxy status to DNS-only (grey cloud).',
        isInternalNote: true,
        createdAt: '2025-10-06T19:48:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Sarah Jenkins',
        body: 'Hi Aarav! Thanks for reaching out. We took a look at your domain. Because you are using Cloudflare, please ensure the CNAME record proxy status is set to "DNS only" (grey cloud icon) instead of "Proxied" (orange cloud). Once set to DNS only, our SSL challenge will verify within 5 minutes.',
        isInternalNote: false,
        createdAt: '2025-10-06T20:15:00.000Z',
      },
    ],
  },
  {
    _id: 'tkt_4887',
    ticketNumber: 'TKT-4887',
    subject: 'Razorpay invoice shows wrong GSTIN number for annual plan',
    category: 'billing',
    priority: 'urgent',
    status: 'in_progress',
    assignedTo: 'admin_2', // Devon Vance
    createdAt: '2025-10-06T16:10:00.000Z',
    updatedAt: '2025-10-06T17:40:00.000Z',
    creator: {
      name: 'Rohan Kapoor',
      email: 'rohan@kapoorstudio.in',
      slug: 'kapoor-studio',
      accountType: 'Business',
      tier: 'Business Growth',
      country: 'India',
      linksCount: 14,
      viewsCount: '61.4K',
      joined: 'Nov 2024',
    },
    messages: [
      {
        authorType: 'User',
        authorName: 'Rohan Kapoor',
        body: 'Our accounting department noticed that invoice #INV-2025-0840 has our old state GSTIN (07AABCK...) instead of our updated Karnataka registration (29AABCK...). Can you please issue a revised GST tax invoice so we can claim input tax credit for September?',
        isInternalNote: false,
        createdAt: '2025-10-06T16:10:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Devon Vance',
        body: 'Checked Razorpay GST portal. User uploaded certificate. Ready to re-issue credit note and rectified tax invoice.',
        isInternalNote: true,
        createdAt: '2025-10-06T17:00:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Devon Vance',
        body: 'Hi Rohan, we have verified your GST certificate. We are generating the credit note and will upload the rectified tax invoice to your dashboard shortly.',
        isInternalNote: false,
        createdAt: '2025-10-06T17:40:00.000Z',
      },
    ],
  },
  {
    _id: 'tkt_4882',
    ticketNumber: 'TKT-4882',
    subject: 'Header font in Sunday Paper theme appears clipped on iOS Safari',
    category: 'theme',
    priority: 'normal',
    status: 'in_progress',
    assignedTo: 'admin_3', // Priya Nambiar
    createdAt: '2025-10-06T13:20:00.000Z',
    updatedAt: '2025-10-06T14:45:00.000Z',
    creator: {
      name: 'Elena Petrov',
      email: 'elena@petrova.art',
      slug: 'elena-petrova',
      accountType: 'Creator',
      tier: 'Premium Pro',
      country: 'Germany',
      linksCount: 24,
      viewsCount: '32.6K',
      joined: 'Mar 2024',
    },
    messages: [
      {
        authorType: 'User',
        authorName: 'Elena Petrov',
        body: 'When viewing my profile on an iPhone 15 running Safari, the descenders on letters like "g", "y", and "p" in my title are getting cut off at the bottom. Works fine on desktop Chrome.',
        isInternalNote: false,
        createdAt: '2025-10-06T13:20:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Priya Nambiar',
        body: 'Identified root cause: line-height: 1.05 in Sunday Paper theme CSS token preset. Tested line-height: 1.2 which resolves iOS Safari font bounding box.',
        isInternalNote: true,
        createdAt: '2025-10-06T14:15:00.000Z',
      },
    ],
  },
  {
    _id: 'tkt_4874',
    ticketNumber: 'TKT-4874',
    subject: 'Storefront digital download link expired after customer payment',
    category: 'technical',
    priority: 'normal',
    status: 'open',
    assignedTo: null, // Unassigned
    createdAt: '2025-10-06T10:15:00.000Z',
    updatedAt: '2025-10-06T10:15:00.000Z',
    creator: {
      name: 'Maya Chen',
      email: 'maya@mayachen.co',
      slug: 'maya-chen',
      accountType: 'Creator',
      tier: 'Free',
      country: 'United States',
      linksCount: 5,
      viewsCount: '8.2K',
      joined: 'Feb 2025',
    },
    messages: [
      {
        authorType: 'User',
        authorName: 'Maya Chen',
        body: 'A customer purchased my digital photography guide (Order #ORD-902) but emailed saying the download link expired after 2 hours. Can someone please renew the download token for them?',
        isInternalNote: false,
        createdAt: '2025-10-06T10:15:00.000Z',
      },
    ],
  },
  {
    _id: 'tkt_4869',
    ticketNumber: 'TKT-4869',
    subject: 'Requesting account deletion and GDPR data export',
    category: 'account',
    priority: 'low',
    status: 'closed',
    assignedTo: 'admin_4', // Alex Rivera
    createdAt: '2025-10-05T14:30:00.000Z',
    updatedAt: '2025-10-06T09:00:00.000Z',
    creator: {
      name: 'Sofia Alvarez',
      email: 'sofia@studioalvarez.com',
      slug: 'studio-alvarez',
      accountType: 'Business',
      tier: 'Premium Pro',
      country: 'Spain',
      linksCount: 11,
      viewsCount: '17.6K',
      joined: 'Oct 2024',
    },
    messages: [
      {
        authorType: 'User',
        authorName: 'Sofia Alvarez',
        body: 'Please send my complete GDPR user archive and remove our business domain association.',
        isInternalNote: false,
        createdAt: '2025-10-05T14:30:00.000Z',
      },
      {
        authorType: 'AdminUser',
        authorName: 'Alex Rivera',
        body: 'Hi Sofia, your encrypted archive has been generated and sent to your email. Your profile has been scheduled for permanent purge in accordance with our 30-day retention window.',
        isInternalNote: false,
        createdAt: '2025-10-06T09:00:00.000Z',
      },
    ],
  },
];

export default function SupportPage() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState('tkt_4891');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  useEffect(() => {
    let isCurrent = true;
    api.admin.getSupportTickets()
      .then((data) => {
        if (!isCurrent) return;
        const list = data?.tickets || (Array.isArray(data) ? data : null);
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((t) => ({
            _id: t._id,
            ticketNumber: t.ticketNumber || `TKT-${t._id?.slice(-4)?.toUpperCase()}`,
            subject: t.subject,
            category: t.category || 'technical',
            priority: t.priority || 'normal',
            status: t.status || 'open',
            assignedTo: t.assignedTo || null,
            createdAt: t.createdAt || new Date().toISOString(),
            updatedAt: t.updatedAt || new Date().toISOString(),
            creator: {
              name: t.creator?.fullName || t.creator?.name || 'Creator',
              email: t.creator?.email || '',
              slug: t.creator?.slug || 'creator',
              accountType: 'Creator',
              tier: 'Pro',
              country: 'India',
              linksCount: 1,
              viewsCount: '1K',
              joined: '2025',
            },
            messages: Array.isArray(t.messages) && t.messages.length > 0 ? t.messages.map((m) => ({
              authorType: m.authorType || 'User',
              authorName: m.authorName || 'Creator',
              body: m.message || m.body || '',
              isInternalNote: Boolean(m.isInternalNote),
              createdAt: m.createdAt || new Date().toISOString(),
            })) : [
              {
                authorType: 'User',
                authorName: t.creator?.fullName || 'Creator',
                body: t.subject || 'Support request',
                isInternalNote: false,
                createdAt: t.createdAt || new Date().toISOString(),
              },
            ],
          }));
          setTickets(mapped);
          setSelectedTicketId(mapped[0]._id);
        }
      })
      .catch((err) => {
        console.warn('Using local fallback support tickets:', err);
      });
    return () => { isCurrent = false; };
  }, []);

  // Reply Composer State
  const [replyMode, setReplyMode] = useState('reply'); // 'reply' (Public) | 'note' (Internal)
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isCreatorInfoOpen, setIsCreatorInfoOpen] = useState(true);

  // Selected Ticket object
  const activeTicket = useMemo(() => {
    return tickets.find((t) => t._id === selectedTicketId) || tickets[0] || null;
  }, [tickets, selectedTicketId]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchesSearch =
        !q ||
        ticket.ticketNumber.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.creator.name.toLowerCase().includes(q) ||
        ticket.creator.email.toLowerCase().includes(q) ||
        ticket.messages.some((m) => m.body.toLowerCase().includes(q));

      const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
      const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter;

      const matchesAssignee =
        assigneeFilter === 'all' ||
        (assigneeFilter === 'unassigned'
          ? !ticket.assignedTo
          : ticket.assignedTo === assigneeFilter);

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAssignee;
    });
  }, [tickets, search, statusFilter, priorityFilter, categoryFilter, assigneeFilter]);

  // High-level KPI metrics
  const kpiStats = useMemo(() => {
    const openCount = tickets.filter((t) => t.status === 'open').length;
    const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
    const urgentCount = tickets.filter((t) => t.priority === 'urgent' && t.status !== 'closed').length;
    const unassignedCount = tickets.filter((t) => !t.assignedTo && t.status !== 'closed').length;
    return { openCount, inProgressCount, urgentCount, unassignedCount };
  }, [tickets]);

  function showNotice(text, type = 'success') {
    setNotice({ text, type });
    window.setTimeout(() => setNotice(null), 3500);
  }

  // Update Ticket Status
  function handleStatusChange(ticketId, newStatus) {
    setTickets((prev) =>
      prev.map((t) => (t._id === ticketId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
    );
    showNotice(`Ticket marked as ${newStatus.replace('_', ' ')}.`);
  }

  // Update Ticket Priority
  function handlePriorityChange(ticketId, newPriority) {
    setTickets((prev) =>
      prev.map((t) => (t._id === ticketId ? { ...t, priority: newPriority, updatedAt: new Date().toISOString() } : t))
    );
    showNotice(`Priority changed to ${newPriority}.`);
  }

  // Update Ticket Assignment
  function handleAssigneeChange(ticketId, newAssigneeId) {
    const assigneeName =
      STAFF_MEMBERS.find((s) => s.id === newAssigneeId)?.name || 'Unassigned';
    setTickets((prev) =>
      prev.map((t) => (t._id === ticketId ? { ...t, assignedTo: newAssigneeId || null, updatedAt: new Date().toISOString() } : t))
    );
    showNotice(`Ticket assigned to ${assigneeName}.`);
  }

  // Insert Canned Response
  function handleInsertCannedResponse(canned) {
    if (!activeTicket) return;
    const greeting = `Hi ${activeTicket.creator.name.split(' ')[0]},\n\n`;
    setReplyText(greeting + canned.text);
    setReplyMode('reply'); // Switch to public reply mode
    showNotice(`Inserted template "${canned.title}".`);
  }

  // Submit Message / Note
  function handleSubmitReply(e) {
    e?.preventDefault();
    if (!replyText.trim() || !activeTicket) return;

    setIsSending(true);

    const isInternal = replyMode === 'note';
    const currentStaff = STAFF_MEMBERS[0]; // Sarah Jenkins (current session)

    const newMessage = {
      authorType: 'AdminUser',
      authorName: currentStaff.name,
      body: replyText.trim(),
      isInternalNote: isInternal,
      createdAt: new Date().toISOString(),
    };

    // Optimistic update
    setTimeout(() => {
      setTickets((prev) =>
        prev.map((t) => {
          if (t._id === activeTicket._id) {
            // If replying to an open ticket, automatically progress to 'in_progress'
            const nextStatus = t.status === 'open' && !isInternal ? 'in_progress' : t.status;
            return {
              ...t,
              status: nextStatus,
              messages: [...t.messages, newMessage],
              updatedAt: new Date().toISOString(),
            };
          }
          return t;
        })
      );

      setReplyText('');
      setIsSending(false);
      showNotice(isInternal ? 'Internal team note added to thread.' : 'Public reply sent to creator.');
    }, 250);
  }

  const assignedStaff = activeTicket?.assignedTo
    ? STAFF_MEMBERS.find((s) => s.id === activeTicket.assignedTo)
    : null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header & Page Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-primary">
              Super Admin / Operations
            </span>
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
              Support Desk
            </Badge>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
            Support Ticket Inbox
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-muted-foreground">
            Triage creator trouble tickets, assign specialists, post internal notes, and resolve inquiries.
          </p>
        </div>

        {/* Global KPI quick counters */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2 text-xs">
          <div className="rounded-lg border bg-card px-3 py-1.5 shadow-xs flex items-center justify-between sm:justify-start gap-2">
            <span className="text-muted-foreground">Open Tickets:</span>
            <strong className="text-foreground">{kpiStats.openCount}</strong>
          </div>
          <div className="rounded-lg border bg-card px-3 py-1.5 shadow-xs flex items-center justify-between sm:justify-start gap-2">
            <span className="text-muted-foreground">In Progress:</span>
            <strong className="text-primary">{kpiStats.inProgressCount}</strong>
          </div>
          <div className="rounded-lg border bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 px-3 py-1.5 shadow-xs flex items-center justify-between sm:justify-start gap-2 text-rose-800 dark:text-rose-200">
            <span>Urgent:</span>
            <strong>{kpiStats.urgentCount}</strong>
          </div>
          <div className="rounded-lg border bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900 px-3 py-1.5 shadow-xs flex items-center justify-between sm:justify-start gap-2 text-amber-800 dark:text-amber-200">
            <span>Unassigned:</span>
            <strong>{kpiStats.unassignedCount}</strong>
          </div>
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

      {/* MAIN TWO-PANE SUPPORT WORKSPACE */}
      <div className="grid gap-4 lg:grid-cols-12 items-start min-h-[680px]">
        {/* LEFT PANE: TICKET INBOX LIST (5 cols on lg) */}
        <Card
          className={cn(
            'shadow-xs flex flex-col h-[740px] overflow-hidden lg:col-span-5',
            // On mobile, hide list if a ticket is being viewed in active mobile thread view
            selectedTicketId && 'hidden lg:flex'
          )}
        >
          {/* Inbox Search & Filter Header */}
          <CardHeader className="p-3 sm:p-4 border-b space-y-3 bg-muted/20">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                <Inbox className="h-4 w-4 text-primary" />
                Tickets Queue
              </CardTitle>
              <span className="text-[11px] text-muted-foreground font-medium">
                {filteredTickets.length} tickets
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket #, creator, query..."
                className="pl-8 h-8 text-xs bg-background"
              />
            </div>

            {/* Responsive Filter Row */}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {/* Status */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-7 w-full rounded-md border border-input bg-background px-1.5 text-[11px] font-medium text-foreground shadow-xs focus:outline-none"
                aria-label="Filter status"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              {/* Priority */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-7 w-full rounded-md border border-input bg-background px-1.5 text-[11px] font-medium text-foreground shadow-xs focus:outline-none"
                aria-label="Filter priority"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              {/* Category */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-7 w-full rounded-md border border-input bg-background px-1.5 text-[11px] font-medium text-foreground shadow-xs focus:outline-none"
                aria-label="Filter category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              {/* Assignee */}
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="h-7 w-full rounded-md border border-input bg-background px-1.5 text-[11px] font-medium text-foreground shadow-xs focus:outline-none"
                aria-label="Filter assignee"
              >
                <option value="all">All Agents</option>
                <option value="unassigned">Unassigned</option>
                {STAFF_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>

          {/* Ticket List Scroll area */}
          <div className="flex-1 overflow-y-auto divide-y">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center">
                <SlidersHorizontal className="mx-auto h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-xs font-semibold text-foreground">No tickets found</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Adjust search or reset filter dropdowns.
                </p>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setPriorityFilter('all');
                    setCategoryFilter('all');
                    setAssigneeFilter('all');
                  }}
                  className="mt-3 text-xs"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              filteredTickets.map((ticket) => {
                const isSelected = ticket._id === activeTicket?._id;
                const priorityMeta = PRIORITIES.find((p) => p.value === ticket.priority);
                const lastMessage = ticket.messages[ticket.messages.length - 1];

                return (
                  <button
                    key={ticket._id}
                    type="button"
                    onClick={() => setSelectedTicketId(ticket._id)}
                    className={cn(
                      'w-full text-left p-3 sm:p-3.5 transition-colors flex flex-col gap-1.5 hover:bg-muted/40 focus:outline-none',
                      isSelected && 'bg-primary/5 border-l-4 border-l-primary'
                    )}
                  >
                    {/* Top Row: Ticket number, priority tag, status tag */}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-foreground">
                        #{ticket.ticketNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.2 text-[10px] font-semibold border',
                            priorityMeta?.color
                          )}
                        >
                          {ticket.priority.toUpperCase()}
                        </span>
                        <Badge
                          variant={ticket.status === 'open' ? 'success' : ticket.status === 'in_progress' ? 'default' : 'secondary'}
                          className="text-[10px] py-0 px-1.5 capitalize"
                        >
                          {ticket.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>

                    {/* Subject */}
                    <h3 className="font-semibold text-xs sm:text-sm text-foreground line-clamp-1">
                      {ticket.subject}
                    </h3>

                    {/* Latest snippet */}
                    <p className="text-[11px] text-muted-foreground line-clamp-1">
                      {lastMessage?.isInternalNote ? (
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          [Internal Note] {lastMessage.body}
                        </span>
                      ) : (
                        lastMessage?.body
                      )}
                    </p>

                    {/* Bottom Metadata: Creator, Category & Time */}
                    <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="font-medium text-foreground truncate max-w-[140px]">
                        {ticket.creator.name} ({ticket.creator.tier})
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="capitalize">{ticket.category}</span>
                        <span>·</span>
                        <span>
                          {new Date(ticket.updatedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* RIGHT PANE: ACTIVE TICKET THREAD & COMPOSER (7 cols on lg) */}
        {activeTicket ? (
          <Card
            className={cn(
              'shadow-xs flex flex-col h-[740px] overflow-hidden lg:col-span-7',
              // On mobile, show when selected, hidden when no ticket selected
              !selectedTicketId && 'hidden lg:flex'
            )}
          >
            {/* Thread Header: Back to Inbox (mobile), Subject, Status & Assignee pickers */}
            <CardHeader className="p-3 sm:p-4 border-b bg-card space-y-3">
              {/* Mobile Back Button */}
              <div className="flex items-center justify-between lg:hidden border-b pb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedTicketId(null)}
                  className="h-7 px-2 text-xs text-primary"
                >
                  <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                  Back to Queue
                </Button>
                <span className="font-mono text-xs font-bold">
                  #{activeTicket.ticketNumber}
                </span>
              </div>

              {/* Title & Actions Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      #{activeTicket.ticketNumber}
                    </span>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {activeTicket.category}
                    </Badge>
                    {assignedStaff && (
                      <span className="text-[11px] text-muted-foreground hidden sm:inline">
                        Assigned to: <strong className="text-foreground">{assignedStaff.name}</strong>
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-sm sm:text-base font-bold text-foreground truncate mt-0.5">
                    {activeTicket.subject}
                  </CardTitle>
                </div>

                {/* Creator Profile Toggle */}
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setIsCreatorInfoOpen(!isCreatorInfoOpen)}
                  className="h-7 text-xs shrink-0 self-start sm:self-auto"
                >
                  <User className="mr-1 h-3 w-3" />
                  {isCreatorInfoOpen ? 'Hide Creator' : 'Creator Info'}
                </Button>
              </div>

              {/* Ticket Controls: Status, Priority, Assignee */}
              <div className="grid grid-cols-3 gap-2 pt-1 border-t text-xs">
                {/* Status Switcher */}
                <div>
                  <label htmlFor="ticket-status-select" className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Status
                  </label>
                  <select
                    id="ticket-status-select"
                    value={activeTicket.status}
                    onChange={(e) => handleStatusChange(activeTicket._id, e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-input bg-background px-2 text-xs font-semibold capitalize text-foreground shadow-xs focus:outline-none"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                {/* Priority Switcher */}
                <div>
                  <label htmlFor="ticket-priority-select" className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Priority
                  </label>
                  <select
                    id="ticket-priority-select"
                    value={activeTicket.priority}
                    onChange={(e) => handlePriorityChange(activeTicket._id, e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-input bg-background px-2 text-xs font-semibold capitalize text-foreground shadow-xs focus:outline-none"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="normal">Normal</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                {/* Assignee Switcher */}
                <div>
                  <label htmlFor="ticket-assignee-select" className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Assigned Agent
                  </label>
                  <select
                    id="ticket-assignee-select"
                    value={activeTicket.assignedTo || ''}
                    onChange={(e) => handleAssigneeChange(activeTicket._id, e.target.value)}
                    className="mt-0.5 h-7 w-full rounded-md border border-input bg-background px-2 text-xs font-medium text-foreground shadow-xs focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {STAFF_MEMBERS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardHeader>

            {/* COLLAPSIBLE CREATOR DETAILS PANEL */}
            {isCreatorInfoOpen && (
              <div className="border-b bg-muted/20 p-3 sm:p-4 text-xs animate-in fade-in duration-150">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Creator
                    </span>
                    <p className="font-semibold text-foreground truncate">{activeTicket.creator.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{activeTicket.creator.email}</p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Subscription Plan
                    </span>
                    <Badge variant="default" className="text-[10px] py-0 px-1.5 mt-0.5">
                      {activeTicket.creator.tier}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Joined {activeTicket.creator.joined}</p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Workspace Stats
                    </span>
                    <p className="font-semibold text-foreground">{activeTicket.creator.linksCount} active links</p>
                    <p className="text-[10px] text-muted-foreground">{activeTicket.creator.viewsCount} total views</p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Public Profile
                    </span>
                    <a
                      href={`/${activeTicket.creator.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                    >
                      <span>/{activeTicket.creator.slug}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-[10px] text-muted-foreground">{activeTicket.creator.country}</p>
                  </div>
                </div>
              </div>
            )}

            {/* MESSAGE STREAM (Chronological thread with creator bubbles & internal notes) */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5 bg-background">
              {activeTicket.messages.map((msg, idx) => {
                const isStaff = msg.authorType === 'AdminUser';
                const isInternal = msg.isInternalNote;

                if (isInternal) {
                  return (
                    /* Internal Staff Note */
                    <div
                      key={idx}
                      className="rounded-lg border border-amber-300 bg-amber-50/80 dark:border-amber-900/60 dark:bg-amber-950/40 p-3 sm:p-3.5 text-xs text-amber-900 dark:text-amber-200 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-amber-200 dark:border-amber-900/40 pb-1.5 mb-2">
                        <span className="flex items-center gap-1.5 font-bold">
                          <Lock className="h-3.5 w-3.5 text-amber-600" />
                          Internal Team Note · {msg.authorName}
                        </span>
                        <span className="text-[10px] text-amber-700 dark:text-amber-400">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                      <span className="block mt-2 text-[10px] italic text-amber-600 dark:text-amber-400">
                        Hidden from creator. Visible only to Link Tree staff.
                      </span>
                    </div>
                  );
                }

                return (
                  /* Public Message Bubble */
                  <div
                    key={idx}
                    className={cn(
                      'flex flex-col max-w-[85%] sm:max-w-[78%]',
                      isStaff ? 'ml-auto items-end' : 'mr-auto items-start'
                    )}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1 px-1">
                      <span className="font-semibold text-foreground">{msg.authorName}</span>
                      {isStaff && (
                        <Badge variant="outline" className="text-[9px] py-0 px-1 bg-primary/10 text-primary border-primary/20">
                          Support Agent
                        </Badge>
                      )}
                      <span>·</span>
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div
                      className={cn(
                        'rounded-xl p-3 sm:p-3.5 text-xs shadow-xs leading-relaxed whitespace-pre-wrap',
                        isStaff
                          ? 'bg-primary text-primary-foreground rounded-tr-none'
                          : 'bg-muted/70 text-foreground border rounded-tl-none'
                      )}
                    >
                      {msg.body}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* REPLY COMPOSER & CANNED RESPONSES */}
            <div className="border-t p-3 sm:p-4 bg-muted/20 space-y-2.5">
              {/* Composer Mode Tabs & Canned responses quick bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                {/* Reply Mode Switcher */}
                <div className="inline-flex rounded-lg border bg-background p-0.5 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setReplyMode('reply')}
                    className={cn(
                      'flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors',
                      replyMode === 'reply'
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Send className="h-3 w-3" /> Public Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyMode('note')}
                    className={cn(
                      'flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors',
                      replyMode === 'note'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <Lock className="h-3 w-3" /> Internal Note
                  </button>
                </div>

                {/* Canned Responses dropdown */}
                <div className="flex items-center gap-1.5">
                  <select
                    onChange={(e) => {
                      const selected = CANNED_RESPONSES.find((c) => c.id === e.target.value);
                      if (selected) handleInsertCannedResponse(selected);
                      e.target.value = '';
                    }}
                    defaultValue=""
                    className="h-7 rounded-md border border-input bg-background px-2 text-[11px] font-medium text-foreground shadow-xs focus:outline-none"
                    aria-label="Insert canned template"
                  >
                    <option value="" disabled>
                      ⚡ Insert Canned Response...
                    </option>
                    {CANNED_RESPONSES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Textarea Input */}
              <form onSubmit={handleSubmitReply} className="space-y-2">
                <div className="relative">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handleSubmitReply();
                      }
                    }}
                    placeholder={
                      replyMode === 'note'
                        ? 'Add an internal note visible ONLY to Link Tree support staff...'
                        : `Write public reply to ${activeTicket.creator.name}... (Ctrl+Enter to send)`
                    }
                    rows={3}
                    className={cn(
                      'w-full rounded-lg border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 shadow-xs resize-none',
                      replyMode === 'note'
                        ? 'border-amber-300 focus:ring-amber-500 dark:border-amber-900'
                        : 'border-input focus:ring-primary'
                    )}
                  />
                </div>

                {/* Submit action bar */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground hidden sm:inline">
                    {replyMode === 'note'
                      ? '🔒 Internal notes are never dispatched to creator.'
                      : '💬 Public reply will be emailed and added to user ticket history.'}
                  </span>

                  <div className="flex items-center gap-2 ml-auto">
                    <Button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      className={cn(
                        'h-8 text-xs px-3',
                        replyMode === 'note' && 'bg-amber-600 hover:bg-amber-700 text-white'
                      )}
                    >
                      <Send className="mr-1.5 h-3 w-3" />
                      {replyMode === 'note' ? 'Save Note' : 'Send Reply'}
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </Card>
        ) : (
          <Card className="p-12 text-center lg:col-span-7 flex flex-col items-center justify-center h-[740px]">
            <LifeBuoy className="h-10 w-10 text-muted-foreground" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">Select a ticket from the queue</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose an inquiry on the left to read messages and respond.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
