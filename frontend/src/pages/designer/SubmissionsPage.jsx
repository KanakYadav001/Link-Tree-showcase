import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Edit3, Eye, FileText, MessageSquareText, Send, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import api from '@/services/api';

const FILTERS = [
  { value: 'all', label: 'All submissions' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const STATUS_META = {
  pending: { label: 'Pending review', variant: 'warning', icon: Clock3 },
  approved: { label: 'Approved', variant: 'success', icon: CheckCircle2 },
  rejected: { label: 'Changes requested', variant: 'destructive', icon: XCircle },
};

function getSubmissionStatus(theme) {
  if (theme.reviewNotes) return 'rejected';
  if (theme.submittedAt && !theme.reviewedAt) return 'pending';
  return 'approved';
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)) : 'Not reviewed';
}

/** /designer/submissions — submission history shaped like GET /api/themes/mine. */
export default function SubmissionsPage() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    api.themes.getMyThemes()
      .then((data) => {
        if (!isCurrent) return;
        const list = Array.isArray(data) ? data : data?.themes;
        if (Array.isArray(list)) {
          setSubmissions(list);
        } else {
          setSubmissions([]);
        }
      })
      .catch((err) => {
        console.warn('Error fetching submissions:', err);
        if (isCurrent) setSubmissions([]);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  const filteredSubmissions = useMemo(() => submissions.filter((submission) => filter === 'all' || getSubmissionStatus(submission) === filter), [filter, submissions]);

  async function resubmitTheme(theme) {
    const submittedAt = new Date().toISOString();
    setSubmissions((current) => current.map((item) => item._id === theme._id ? { ...item, submittedAt, reviewedAt: null, reviewNotes: null } : item));
    setSelectedSubmission(null);
    setNotice(`${theme.name} was resubmitted for review.`);
    window.setTimeout(() => setNotice(''), 3000);

    if (theme._id && !theme._id.startsWith('theme-')) {
      try {
        await api.themes.submitTheme(theme._id);
      } catch (err) {
        console.warn('Backend submission error:', err);
      }
    }
  }

  return (
    <div className="flex flex-col gap-6 text-foreground">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Designer studio</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Submissions</h1><p className="mt-2 text-sm text-muted-foreground">Track every theme sent to moderation and respond to reviewer feedback.</p></div>
        <Button variant="outline" onClick={() => navigate('/designer')}><FileText /> View my themes</Button>
      </div>

      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</div>}

      <Card>
        <CardHeader className="gap-4 pb-4"><div><CardTitle>Submission history</CardTitle><CardDescription className="mt-1">Review status, dates, and moderation notes for your theme versions.</CardDescription></div><div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter submissions">{FILTERS.map((item) => <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${filter === item.value ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-muted'}`}>{item.label}<span className="ml-1.5 opacity-70">{item.value === 'all' ? submissions.length : submissions.filter((submission) => getSubmissionStatus(submission) === item.value).length}</span></button>)}</div></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-sm">
              <thead className="border-y bg-muted/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">Theme</th>
                  <th className="px-4 py-3 font-medium">Version</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Reviewed</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="align-middle">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-10" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-6 w-24 rounded-full" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-4 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-20 ml-auto" /></td>
                    </tr>
                  ))
                ) : (
                  filteredSubmissions.map((submission) => (
                    <SubmissionRow key={submission._id} submission={submission} onOpen={() => setSelectedSubmission(submission)} onEdit={() => navigate(`/designer/new?theme=${submission._id}`)} />
                  ))
                )}
              </tbody>
            </table>
          </div>
          {!isLoading && filteredSubmissions.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="font-medium">No submissions in this view</p>
              <p className="mt-1 text-sm text-muted-foreground">Try another status filter or submit a theme to see history.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={selectedSubmission !== null} onOpenChange={(open) => !open && setSelectedSubmission(null)}>
        <DialogContent className="left-auto right-0 top-0 bottom-0 h-full max-w-xl translate-x-0 translate-y-0 overflow-y-auto rounded-none border-y-0 border-r-0 p-6 sm:p-8">
          {selectedSubmission && <FeedbackDrawer submission={selectedSubmission} onEdit={() => navigate(`/designer/new?theme=${selectedSubmission._id}`)} onResubmit={() => resubmitTheme(selectedSubmission)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmissionRow({ submission, onOpen, onEdit }) {
  const status = getSubmissionStatus(submission);
  const meta = STATUS_META[status];
  const StatusIcon = meta.icon;
  return <tr className="align-middle transition-colors hover:bg-muted/20"><td className="px-6 py-4"><div className="flex items-center gap-3"><div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">{submission.thumbnailUrl ? <img src={submission.thumbnailUrl} alt="" className="h-full w-full object-cover" /> : null}</div><div><p className="font-medium">{submission.name}</p><p className="mt-0.5 text-xs capitalize text-muted-foreground">{submission.category} · {submission.subCategory}</p></div></div></td><td className="px-4 py-4 font-medium text-muted-foreground">{submission.version}</td><td className="px-4 py-4"><Badge variant={meta.variant} className="gap-1"><StatusIcon size={13} />{meta.label}</Badge></td><td className="px-4 py-4 text-muted-foreground">{formatDate(submission.submittedAt)}</td><td className="px-4 py-4 text-muted-foreground">{formatDate(submission.reviewedAt)}</td><td className="px-6 py-4 text-right"><Button size="sm" variant="outline" onClick={onOpen}>{status === 'rejected' ? <MessageSquareText /> : <Eye />}{status === 'rejected' ? 'View feedback' : 'Details'}</Button>{status === 'rejected' && <Button size="icon" variant="ghost" className="ml-1" aria-label={`Edit ${submission.name}`} onClick={onEdit}><Edit3 /></Button>}</td></tr>;
}

function FeedbackDrawer({ submission, onEdit, onResubmit }) {
  const status = getSubmissionStatus(submission);
  const meta = STATUS_META[status];
  const StatusIcon = meta.icon;
  return <><DialogHeader className="border-b pb-6 pr-8"><div className="mb-3 flex items-center gap-2"><Badge variant={meta.variant} className="gap-1"><StatusIcon size={13} />{meta.label}</Badge><span className="text-xs text-muted-foreground">{submission.version}</span></div><DialogTitle>{submission.name}</DialogTitle><DialogDescription className="mt-2">Moderation response and submission details.</DialogDescription></DialogHeader><div className="flex flex-col gap-6 py-6"><div className="grid gap-3 sm:grid-cols-2"><Detail icon={CalendarDays} label="Submitted" value={formatDate(submission.submittedAt)} /><Detail icon={CheckCircle2} label="Reviewed" value={formatDate(submission.reviewedAt)} /></div><div className="rounded-xl border bg-muted/30 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Reviewer</p><p className="mt-2 font-medium">{submission.reviewerName || 'Pending assignment'}</p></div><section><div className="flex items-center gap-2"><MessageSquareText size={16} className="text-primary" /><h3 className="font-semibold">Reviewer notes</h3></div><div className={`mt-3 rounded-xl border p-4 text-sm leading-6 ${status === 'rejected' ? 'border-red-200 bg-red-50 text-red-900' : 'bg-muted/30 text-muted-foreground'}`}>{submission.reviewNotes || 'No reviewer notes were added. Your theme is progressing through moderation.'}</div></section>{status === 'rejected' && <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6"><p className="font-medium">Ready to make changes?</p><p className="mt-1 text-muted-foreground">Update the theme in the builder, then resubmit this version for another review.</p></div>}</div><DialogFooter className="border-t pt-6 sm:justify-between">{status === 'rejected' ? <><Button variant="outline" onClick={onEdit}><Edit3 /> Edit theme</Button><Button onClick={onResubmit}><Send /> Edit & resubmit</Button></> : <Button variant="outline" onClick={onEdit}><ArrowUpRight /> Open theme</Button>}</DialogFooter></>;
}

function Detail({ icon: Icon, label, value }) {
  return <div className="rounded-xl border p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon size={14} />{label}</div><p className="mt-2 font-medium">{value}</p></div>;
}
