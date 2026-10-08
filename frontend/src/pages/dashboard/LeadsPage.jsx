import { useEffect, useMemo, useState } from "react";

import { Briefcase, CheckCircle, Download, Eye, LoaderCircle, Mail, Phone, PhoneCall, Plus, Search, UserPlus, Users, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const STATUS_OPTIONS = ["new", "contacted", "converted", "archived"];
const SOURCE_LABELS = { contact_form: "Contact form", booking_form: "Booking form", whatsapp_cta: "WhatsApp CTA" };
const MOCK_LEADS = [
  { _id: "lead-1", profile: "profile-demo", owner: "user-demo", name: "Rahul Sharma", email: "rahul@gmail.com", phone: "+91 9876543210", message: "Needs a portfolio website before August.", source: "contact_form", relatedProduct: null, status: "new", notes: [{ author: "Team Lead", body: "Needs a portfolio website before August.", createdAt: "2026-07-24T09:30:00.000Z" }], createdAt: "2026-07-24T09:30:00.000Z", updatedAt: "2026-07-24T09:30:00.000Z" },
  { _id: "lead-2", profile: "profile-demo", owner: "user-demo", name: "Priya Gupta", email: "priya@gmail.com", phone: "+91 9876501234", message: "Waiting for quotation approval.", source: "booking_form", relatedProduct: null, status: "contacted", notes: [{ author: "Team Lead", body: "Sent the quotation and followed up by phone.", createdAt: "2026-07-22T14:00:00.000Z" }], createdAt: "2026-07-22T14:00:00.000Z", updatedAt: "2026-07-22T14:00:00.000Z" },
  { _id: "lead-3", profile: "profile-demo", owner: "user-demo", name: "Aman Verma", email: "aman@gmail.com", phone: "+91 9123456789", message: "Project confirmed successfully.", source: "whatsapp_cta", relatedProduct: null, status: "converted", notes: [{ author: "Team Lead", body: "Project confirmed successfully.", createdAt: "2026-07-18T11:15:00.000Z" }], createdAt: "2026-07-18T11:15:00.000Z", updatedAt: "2026-07-18T11:15:00.000Z" },
  { _id: "lead-4", profile: "profile-demo", owner: "user-demo", name: "Neha Kapoor", email: "neha@example.com", phone: "+91 9988776655", message: "Asked to reconnect next quarter.", source: "contact_form", relatedProduct: null, status: "archived", notes: [], createdAt: "2026-07-12T08:00:00.000Z", updatedAt: "2026-07-12T08:00:00.000Z" },
];

function loadMockLeads() {
  return new Promise((resolve) => window.setTimeout(() => resolve(MOCK_LEADS.map((lead) => ({ ...lead, notes: [...lead.notes] }))), 350));
}

const formatDate = (date) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(date));
const labelFor = (value) => value.charAt(0).toUpperCase() + value.slice(1);
const getInitials = (name) => name.split(" ").map((word) => word[0]).join("").slice(0, 2);
const statusVariant = (status) => ({ new: "warning", contacted: "secondary", converted: "success", archived: "outline" }[status] || "outline");

function downloadCsv(leads) {
  const headers = ["Name", "Email", "Phone", "Source", "Status", "Created at"];
  const rows = leads.map((lead) => [lead.name, lead.email || "", lead.phone || "", SOURCE_LABELS[lead.source], lead.status, lead.createdAt]);
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "leads.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [pendingIds, setPendingIds] = useState([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [notice, setNotice] = useState("");

  const fetchLeads = () => {
    setIsLoading(true);
    setError("");
    loadMockLeads().then(setLeads).catch(() => setError("We could not load your leads. Please try again.")).finally(() => setIsLoading(false));
  };
  useEffect(() => fetchLeads(), []);

  const selectedLead = leads.find((lead) => lead._id === selectedLeadId) || null;
  const filteredLeads = useMemo(() => leads.filter((lead) => {
    const query = search.toLowerCase().trim();
    const matchesSearch = !query || [lead.name, lead.email, lead.phone, lead.message].some((value) => value?.toLowerCase().includes(query));
    return matchesSearch && (statusFilter === "all" || lead.status === statusFilter) && (sourceFilter === "all" || lead.source === sourceFilter);
  }), [leads, search, sourceFilter, statusFilter]);

  const updateStatus = (lead, nextStatus) => {
    if (lead.status === nextStatus) return;
    setPendingIds((current) => [...current, lead._id]);
    setLeads((current) => current.map((item) => item._id === lead._id ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() } : item));
    window.setTimeout(() => {
      setPendingIds((current) => current.filter((id) => id !== lead._id));
      setNotice(`${lead.name} moved to ${labelFor(nextStatus)}.`);
      window.setTimeout(() => setNotice(""), 2500);
    }, 500);
  };

  const addNote = () => {
    const body = noteDraft.trim();
    if (!selectedLead || !body) return;
    const note = { author: "Team Lead", body, createdAt: new Date().toISOString() };
    setLeads((current) => current.map((lead) => lead._id === selectedLead._id ? { ...lead, notes: [...lead.notes, note], updatedAt: note.createdAt } : lead));
    setNoteDraft("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-bold tracking-tight">Leads</h1><p className="mt-2 text-muted-foreground">Manage inquiries and booking requests from your visitors.</p></div><Button variant="outline" className="gap-2" onClick={() => downloadCsv(filteredLeads)} disabled={!filteredLeads.length || isLoading}><Download className="h-4 w-4" /> Export CSV</Button></div>
      {notice && <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[["Total Leads", leads.length, Users, "text-primary"], ["New", leads.filter((lead) => lead.status === "new").length, UserPlus, "text-amber-600"], ["Contacted", leads.filter((lead) => lead.status === "contacted").length, PhoneCall, "text-blue-600"], ["Converted", leads.filter((lead) => lead.status === "converted").length, CheckCircle, "text-emerald-600"]].map(([title, count, Icon, color]) => <Card key={title}><CardContent className="flex items-center justify-between p-6"><div><p className="text-sm text-muted-foreground">{title}</p><h2 className="mt-2 text-3xl font-bold">{count}</h2></div><Icon className={`h-6 w-6 ${color}`} /></CardContent></Card>)}</div>
      <Card><CardHeader><CardTitle>Search and filter leads</CardTitle></CardHeader><CardContent className="space-y-4"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email, phone or message" className="pl-10" /></div><div className="grid gap-3 sm:grid-cols-2"><select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="all">All statuses</option>{STATUS_OPTIONS.map((status) => <option key={status} value={status}>{labelFor(status)}</option>)}</select><select aria-label="Filter by source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="all">All sources</option>{Object.entries(SOURCE_LABELS).map(([source, label]) => <option key={source} value={source}>{label}</option>)}</select></div></CardContent></Card>
      {isLoading ? <Card><CardContent className="flex items-center justify-center gap-2 py-16 text-muted-foreground"><LoaderCircle className="h-5 w-5 animate-spin" /> Loading leads...</CardContent></Card> : error ? <Card><CardContent className="space-y-3 py-16 text-center"><p className="font-semibold">{error}</p><Button onClick={fetchLeads}>Try again</Button></CardContent></Card> : filteredLeads.length === 0 ? <Card><CardContent className="space-y-2 py-16 text-center"><p className="font-semibold">No leads found</p><p className="text-sm text-muted-foreground">Try changing the search or filters.</p></CardContent></Card> : <div className="space-y-4">{filteredLeads.map((lead) => <Card key={lead._id}><CardContent className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-start gap-4"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">{getInitials(lead.name)}</div><div className="space-y-2"><h3 className="text-lg font-semibold">{lead.name}</h3><div className="space-y-1 text-sm text-muted-foreground"><div className="flex items-center gap-2"><Mail className="h-4 w-4" />{lead.email}</div><div className="flex items-center gap-2"><Phone className="h-4 w-4" />{lead.phone}</div><div className="flex items-center gap-2"><Briefcase className="h-4 w-4" />{SOURCE_LABELS[lead.source]}</div></div></div></div><div className="flex flex-col items-start gap-3 lg:items-end"><div className="flex items-center gap-2"><Badge variant={statusVariant(lead.status)}>{labelFor(lead.status)}</Badge>{pendingIds.includes(lead._id) && <LoaderCircle className="h-4 w-4 animate-spin text-muted-foreground" />}</div><div className="flex flex-wrap gap-2"><select aria-label={`Update ${lead.name} status`} value={lead.status} disabled={pendingIds.includes(lead._id)} onChange={(event) => updateStatus(lead, event.target.value)} className="h-9 rounded-md border border-input bg-background px-2 text-sm">{STATUS_OPTIONS.map((status) => <option key={status} value={status}>{labelFor(status)}</option>)}</select><Button variant="outline" className="gap-2" onClick={() => setSelectedLeadId(lead._id)}><Eye className="h-4 w-4" /> View details</Button></div><span className="text-xs text-muted-foreground">{formatDate(lead.createdAt)}</span></div></CardContent></Card>)}</div>}
      <Dialog open={Boolean(selectedLead)} onOpenChange={(open) => !open && setSelectedLeadId(null)}><DialogContent className="sm:max-w-lg">{selectedLead && <><DialogHeader><DialogTitle>{selectedLead.name}</DialogTitle><DialogDescription>{SOURCE_LABELS[selectedLead.source]} · Received {formatDate(selectedLead.createdAt)}</DialogDescription></DialogHeader><div className="space-y-5"><div className="flex items-center gap-3"><Badge variant={statusVariant(selectedLead.status)}>{labelFor(selectedLead.status)}</Badge><span className="text-sm text-muted-foreground">{selectedLead.email} · {selectedLead.phone}</span></div><div><p className="mb-2 text-sm font-medium">Message</p><p className="rounded-md border bg-muted/30 p-3 text-sm">{selectedLead.message}</p></div><div><p className="mb-2 text-sm font-medium">Internal notes history</p><div className="max-h-40 space-y-3 overflow-y-auto rounded-md border p-3">{selectedLead.notes.length ? selectedLead.notes.map((note, index) => <div key={`${note.createdAt}-${index}`} className="border-b pb-2 last:border-0 last:pb-0"><p className="text-sm">{note.body}</p><p className="mt-1 text-xs text-muted-foreground">{note.author} · {formatDate(note.createdAt)}</p></div>) : <p className="text-sm text-muted-foreground">No internal notes yet.</p>}</div></div><div className="space-y-2"><Textarea value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} rows={3} placeholder="Add an internal note" /><Button className="gap-2" onClick={addNote} disabled={!noteDraft.trim()}><Plus className="h-4 w-4" /> Add note</Button></div></div><DialogFooter><Button variant="outline" onClick={() => setSelectedLeadId(null)}><X className="h-4 w-4" /> Close</Button></DialogFooter></>}</DialogContent></Dialog>
    </div>
  );
}