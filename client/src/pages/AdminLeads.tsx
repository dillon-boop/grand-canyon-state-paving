import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

const statusLabel = { pending: "Queued for retry", processing: "Sending / recovering", accepted: "Provider accepted", failed: "Needs attention", "needs-review": "Review provider before resend" };

export default function AdminLeads() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [page, setPage] = useState(0);
  const utils = trpc.useUtils();
  const leads = trpc.leadAdmin.list.useQuery({ page }, { enabled: isAdmin, retry: false });
  const status = trpc.leadAdmin.status.useQuery(undefined, { enabled: isAdmin, retry: false });
  const retry = trpc.leadAdmin.retry.useMutation({ onSettled: async () => { await utils.leadAdmin.list.invalidate(); await utils.leadAdmin.status.invalidate(); } });
  const retrySheet = trpc.leadAdmin.retrySheet.useMutation({ onSettled: async () => { await utils.leadAdmin.list.invalidate(); await utils.leadAdmin.status.invalidate(); } });

  return (
    <DashboardLayout>
      {!isAdmin ? <p role="alert">Only this website’s administrators can access lead records and notification retries.</p> : (
        <div className="mx-auto max-w-5xl space-y-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-sm font-semibold text-muted-foreground">Grand Canyon State Paving</p><h1 className="text-3xl font-bold">Leads & email notifications</h1></div>
            <Button variant="outline" onClick={() => { void leads.refetch(); void status.refetch(); }}>Refresh</Button>
          </div>
          <div className="border bg-card p-5 text-card-foreground space-y-2 text-sm">
            <p>Lead storage: website database. Email destination: {status.data?.recipients.join(", ") || "Loading…"}.</p>
            <p>Email configuration: {status.data?.emailReady ? "Configured — provider acceptance still requires a successful send." : status.data?.emailError || "Checking…"}</p>
            <p>Sheets destination: Sheet1, columns A:G. Runtime access: {status.data?.sheetsReady ? "Configured — access and headers are checked before append." : status.data?.sheetsError || "Checking…"}</p>
            <p>Automatic retry: {status.data?.worker?.scheduleCronTaskUid ? "Platform schedule configured." : "Not enabled yet — publish the retry endpoint, then configure its platform schedule."}</p>
            {status.data?.worker?.lastRunAt && <p>Last worker run: {new Date(status.data.worker.lastRunAt).toLocaleString()}</p>}
            {status.data?.worker?.lastError && <p role="alert">{status.data.worker.lastError}</p>}
            <p className="text-muted-foreground">“Provider accepted” is not proof of inbox delivery. Accepted emails cannot be resent here. Uncertain notifications outside the safe deduplication window require provider investigation.</p>
            <p className="text-muted-foreground">Spreadsheet values are literal text. New rows are appended only once using persistent duplicate markers; do not remove those markers. Historical leads are not backfilled.</p>
          </div>
          {(leads.error || status.error || retry.error || retrySheet.error) && <div className="border border-destructive bg-card p-4 text-destructive" role="alert">{retry.error?.message || retrySheet.error?.message || "Could not load lead status. Refresh to retry; stored records are not changed."}</div>}
          {leads.isLoading && <p role="status">Loading stored leads…</p>}
          {leads.data?.length === 0 && <p>No leads on this page.</p>}
          {leads.data?.map(lead => (
            <article key={lead.id} className="border bg-card p-5 text-card-foreground space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-xl font-bold">#{lead.id} — {lead.name}</h2><p>{lead.phone} · {lead.projectType.replaceAll("-", " ")} · {lead.status}</p></div>
                <p className="text-sm text-muted-foreground">{new Date(lead.createdAt).toLocaleString()}</p>
              </div>
              {lead.notifications.length === 0 && <p className="text-sm text-muted-foreground">Historical lead — no new notification was created or backfilled.</p>}
              {lead.notifications.map(job => (
                <div key={job.id} className="border-t pt-3 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p><strong>{statusLabel[job.status]}</strong> · {job.recipient} · {job.attempts} provider attempt(s)</p>
                    {job.status !== "accepted" && job.status !== "needs-review" && <Button size="sm" variant="outline" disabled={retry.isPending || (job.status === "processing" && (job.lockedUntil ?? Infinity) > Date.now())} onClick={() => retry.mutate({ notificationId: job.id })}>Retry safely</Button>}
                  </div>
                  {job.lastError && <p className="text-destructive" role="alert">{job.lastError}</p>}
                  {job.providerMessageId && <p className="text-muted-foreground break-all">Provider message reference: {job.providerMessageId}</p>}
                </div>
              ))}
              {lead.sheetAppend ? <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p><strong>Sheets: {lead.sheetAppend.status === "appended" ? "Append confirmed" : lead.sheetAppend.status}</strong> · {lead.sheetAppend.attempts} processing attempt(s)</p>
                  {lead.sheetAppend.status !== "appended" && lead.sheetAppend.status !== "needs-review" && <Button size="sm" variant="outline" disabled={retrySheet.isPending || (lead.sheetAppend.status === "processing" && (lead.sheetAppend.lockedUntil ?? Infinity) > Date.now())} onClick={() => retrySheet.mutate({ appendId: lead.sheetAppend!.id })}>Retry Sheets safely</Button>}
                </div>
                {lead.sheetAppend.lastError && <p className="text-destructive" role="alert">{lead.sheetAppend.lastError}</p>}
              </div> : <p className="text-sm text-muted-foreground">No Sheets intent — historical lead, not backfilled.</p>}
            </article>
          ))}
          <div className="flex items-center gap-4">
            <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm">Page {page + 1}</span>
            <Button variant="outline" disabled={!leads.data || leads.data.length < 25} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
