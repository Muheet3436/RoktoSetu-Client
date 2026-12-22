"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardShell, { useDashboardUser } from "@/components/DashboardShell";
import Pagination, { DEFAULT_PAGE_SIZE } from "@/components/Pagination";
import { apiFetch, formatDate } from "@/lib/api";
import { Loader2, Eye, Trash2, MailOpen, Mail, X, MailPlus } from "lucide-react";
import { toast } from "sonner";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "read", label: "Read" },
];

function StatusBadge({ status }) {
  return status === "unread" ? (
    <span className="inline-flex rounded-full bg-[#8D263D] px-2.5 py-1 text-xs font-bold text-white">Unread</span>
  ) : (
    <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">Read</span>
  );
}

export default function ContactMessagesPage() {
  const { user, loading } = useDashboardUser();
  const [messages, setMessages] = useState([]);
  const [counts, setCounts] = useState({ all: 0, read: 0, unread: 0 });
  const [filter, setFilter] = useState("all");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [fetching, setFetching] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [viewing, setViewing] = useState(null);

  const load = useCallback(async () => {
    if (!user || user.role !== "admin" || user.status === "blocked") return;
    setFetching(true);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(pageSize) });
      if (filter !== "all") q.set("status", filter);
      const data = await apiFetch(`/api/contact-messages?${q}`, { auth: true });
      setMessages(data.messages || []);
      setCounts(data.counts || { all: 0, read: 0, unread: 0 });
      setTotal(data.total ?? (data.messages || []).length);
      setPages(data.pages || 1);
    } catch (e) { if (e?.name !== "AbortError") toast.error(e.message || "Failed to load contact messages."); }
    finally { setFetching(false); }
  }, [user, page, pageSize, filter]);

  useEffect(() => { load(); }, [load]);

  function reloadAfterMutation() {
    if (messages.length <= 1 && page > 1) setPage(page - 1);
    else load();
  }

  async function handleView(msg) {
    try {
      const data = await apiFetch(`/api/contact-messages/${msg._id}`, { auth: true });
      setViewing(data.message);
    } catch (e) { if (e?.name !== "AbortError") toast.error(e.message || "Failed to load message."); }
  }

  async function handleToggleStatus(msg) {
    const next = msg.status === "unread" ? "read" : "unread";
    setBusyId(msg._id);
    try {
      const data = await apiFetch(`/api/contact-messages/${msg._id}/status`, { auth: true, method: "PATCH", body: { status: next } });
      toast.success(`Message marked as ${next}.`);
      if (viewing?._id === msg._id) setViewing(data.message);
      reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Failed to update message status."); }
    finally { setBusyId(null); }
  }

  async function handleDelete(msg) {
    if (!confirm(`Delete the message from ${msg.name || msg.email}? This cannot be undone.`)) return;
    setBusyId(msg._id);
    try {
      await apiFetch(`/api/contact-messages/${msg._id}`, { auth: true, method: "DELETE" });
      toast.success("Message deleted.");
      if (viewing?._id === msg._id) setViewing(null);
      reloadAfterMutation();
    } catch (e) { toast.error(e.message || "Failed to delete message."); }
    finally { setBusyId(null); }
  }

  if (loading || !user) return <div className="flex items-center justify-center py-24 text-[#46536A]"><Loader2 className="mr-2 animate-spin" size={20} /> Loading…</div>;
  if (user.role !== "admin") return <DashboardShell title="Contact Messages" user={user}><div className="surface rounded-3xl px-6 py-12 text-center font-semibold text-red-700">Access denied. Admin role required.</div></DashboardShell>;

  return (
    <DashboardShell title="Contact Messages" subtitle="Messages submitted through the public Contact Us form." user={user}>
      <div className="surface mb-5 rounded-3xl px-5 py-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => { setFilter(f.key); setPage(1); }}
              aria-pressed={filter === f.key}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${filter === f.key ? "bg-[#8D263D] text-white shadow-sm" : "border border-[#DCE3EA] bg-white text-[#26364A] hover:bg-[#F1E8EB] hover:text-[#8D263D]"}`}
            >
              {f.label}
              <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${filter === f.key ? "bg-white/25 text-white" : "bg-[#F1E8EB] text-[#8D263D]"}`}>{counts[f.key] ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {fetching ? (
        <div className="surface flex items-center justify-center gap-2 rounded-3xl py-16 text-[#46536A]"><Loader2 className="animate-spin" size={20} /> Loading contact messages…</div>
      ) : messages.length === 0 ? (
        <div className="surface rounded-3xl px-6 py-14 text-center sm:py-16">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8D263D] ring-1 ring-[#DCE3EA]"><MailPlus size={28} /></span>
          <h2 className="mt-5 text-xl font-extrabold text-[#172B45]">No contact messages found</h2>
          <p className="mx-auto mt-2 max-w-md text-[0.95rem] leading-relaxed text-[#354052]">
            {filter === "all" ? "Messages submitted through the Contact Us form will appear here." : `You have no ${filter} messages right now.`}
          </p>
        </div>
      ) : (
        <div className="surface overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[760px] table-fixed border-separate border-spacing-0 text-left text-sm">
            <colgroup>
              <col style={{ width: "17%" }} /><col style={{ width: "21%" }} /><col style={{ width: "26%" }} />
              <col style={{ width: "13%" }} /><col style={{ width: "10%" }} /><col style={{ width: "13%" }} />
            </colgroup>
            <thead>
              <tr className="bg-[#172B45] text-white">
                <th className="px-4 py-3 font-bold">Sender Name</th>
                <th className="px-4 py-3 font-bold">Sender Email</th>
                <th className="px-4 py-3 font-bold">Message Preview</th>
                <th className="px-4 py-3 font-bold">Submission Date</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => {
                const unread = m.status !== "read";
                return (
                  <tr key={m._id} className={`border-t border-[#DCE3EA] align-middle hover:bg-[#F7F8FA] ${unread ? "bg-[#FDF3F5]" : ""}`}>
                    <td className="overflow-hidden px-4 py-3">
                      <p className={`truncate ${unread ? "font-extrabold text-[#172B45]" : "font-bold text-[#172B45]"}`} title={m.name}>{m.name || "—"}</p>
                    </td>
                    <td className="overflow-hidden px-4 py-3">
                      <p className="truncate text-[#354052]" title={m.email}>{m.email || "—"}</p>
                    </td>
                    <td className="overflow-hidden px-4 py-3">
                      <p className={`truncate ${unread ? "font-semibold text-[#354052]" : "text-[#46536A]"}`} title={m.message}>{m.message}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#354052]">{formatDate(m.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={unread ? "unread" : "read"} /></td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button type="button" onClick={() => handleView(m)} disabled={busyId === m._id} aria-label="View message" title="View message" className="rounded-lg bg-[#172B45] p-2 text-white transition hover:bg-[#8D263D] disabled:opacity-50"><Eye size={15} /></button>
                        <button type="button" onClick={() => handleToggleStatus(m)} disabled={busyId === m._id} aria-label={unread ? "Mark as read" : "Mark as unread"} title={unread ? "Mark as read" : "Mark as unread"} className="rounded-lg bg-slate-200 p-2 text-[#172B45] transition hover:bg-slate-300 disabled:opacity-50">
                          {unread ? <MailOpen size={15} /> : <Mail size={15} />}
                        </button>
                        <button type="button" onClick={() => handleDelete(m)} disabled={busyId === m._id} aria-label="Delete message" title="Delete message" className="rounded-lg bg-red-100 p-2 text-red-700 transition hover:bg-red-200 disabled:opacity-50"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page} totalPages={pages} totalItems={total} pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
        noun="messages" disabled={fetching}
      />

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="contact-message-title" onClick={() => setViewing(null)}>
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="contact-message-title" className="truncate text-xl font-extrabold text-[#172B45]">{viewing.name || "Message"}</h2>
                <p className="mt-0.5 break-all text-sm text-[#46536A]">{viewing.email}</p>
                <p className="mt-0.5 text-xs text-[#596579]">Submitted {formatDate(viewing.createdAt)}</p>
              </div>
              <StatusBadge status={viewing.status === "read" ? "read" : "unread"} />
            </div>
            <div className="mt-5 max-h-[45vh] overflow-y-auto whitespace-pre-wrap break-words rounded-2xl bg-[#F7F8FA] p-4 text-[0.95rem] leading-relaxed text-[#354052] ring-1 ring-[#DCE3EA]">
              {viewing.message}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => handleToggleStatus(viewing)} disabled={busyId === viewing._id} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-4 py-2.5 text-sm font-bold text-[#172B45] transition hover:border-[#8D263D] hover:text-[#8D263D] disabled:opacity-60">
                {viewing.status === "read" ? <><Mail size={16} /> Mark as Unread</> : <><MailOpen size={16} /> Mark as Read</>}
              </button>
              <button type="button" onClick={() => setViewing(null)} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#8D263D] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#172B45]"><X size={16} /> Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
