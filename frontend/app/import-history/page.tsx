"use client";

import { useState } from "react";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { formatDateTime } from "../components/dateUtils";
import { useFetch } from "../lib/useFetch";
import { API_URL } from "../lib/config";
import type { ImportRecord, ImportHistoryResponse } from "../lib/types";

function dotColor(status: string) {
  if (status === "completed") return "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]";
  if (status === "completed_with_errors") return "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]";
  return "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]";
}

function ImportBar({ fetched, newJobs, updated, failed }: { fetched: number; newJobs: number; updated: number; failed: number }) {
  if (fetched === 0) return null;
  const newPct = Math.round((newJobs / fetched) * 100);
  const updPct = Math.round((updated / fetched) * 100);
  const failPct = Math.round((failed / fetched) * 100);
  const restPct = Math.max(0, 100 - newPct - updPct - failPct);
  return (
    <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" title={`New: ${newJobs} · Updated: ${updated} · Failed: ${failed}`} role="img" aria-label={`Import breakdown: ${newJobs} new, ${updated} updated, ${failed} failed`}>
      {newPct > 0 && <div className="bg-emerald-400 transition-all" style={{ width: `${newPct}%` }} />}
      {updPct > 0 && <div className="bg-violet-400 transition-all" style={{ width: `${updPct}%` }} />}
      {failPct > 0 && <div className="bg-red-400 transition-all" style={{ width: `${failPct}%` }} />}
      {restPct > 0 && <div className="bg-slate-200 dark:bg-slate-700 transition-all" style={{ width: `${restPct}%` }} />}
    </div>
  );
}

function TimelineRow({ record, isLast }: { record: ImportRecord; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);

  const stats = [
    { label: "Fetched",  value: record.total_fetched,  color: "text-slate-800 dark:text-slate-200" },
    { label: "Imported", value: record.total_imported, color: "text-slate-800 dark:text-slate-200" },
    { label: "New",      value: record.new_jobs,       color: "text-emerald-600 dark:text-emerald-400" },
    { label: "Updated",  value: record.updated_jobs,   color: "text-violet-600 dark:text-violet-400" },
    { label: "Failed",   value: record.failed_jobs,    color: record.failed_jobs > 0 ? "text-red-600 dark:text-red-400" : "text-slate-800 dark:text-slate-200" },
  ];

  return (
    <div className="relative flex gap-4 pb-6">
      <div className="flex flex-col items-center pt-1" aria-hidden="true">
        <div className={`h-3 w-3 shrink-0 rounded-full ring-2 ring-slate-50 dark:ring-[#080d14] ${dotColor(record.status)}`} />
        {!isLast && <div className="mt-1.5 w-px flex-1 bg-slate-200 dark:bg-slate-800" />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-white">{formatDateTime(record.started_at)}</p>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Completed: {formatDateTime(record.completed_at)}</p>
            </div>
            <StatusBadge status={record.status} />
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800 sm:grid-cols-5">
            {stats.map(({ label, value, color }) => (
              <div key={label} className="px-4 py-3 text-center">
                <p className={`text-lg font-bold tabular-nums ${color}`}>{value.toLocaleString()}</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 px-5 py-3 dark:border-slate-800">
            <ImportBar fetched={record.total_fetched} newJobs={record.new_jobs} updated={record.updated_jobs} failed={record.failed_jobs} />
            <div className="mt-2 flex gap-4 text-[11px] text-slate-400 dark:text-slate-500" aria-hidden="true">
              <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />New</span>
              <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-violet-400" />Updated</span>
              <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full bg-red-400" />Failed</span>
            </div>
          </div>

          {record.error_message && (
            <>
              <button
                onClick={() => setExpanded((e) => !e)}
                aria-expanded={expanded}
                aria-controls={`error-${record.started_at}`}
                className="flex w-full items-center justify-between border-t border-amber-100 bg-amber-50/80 px-5 py-2.5 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-900/30 dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-950/50"
              >
                <span className="flex items-center gap-1.5">
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                  Error Details
                </span>
                <svg className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {expanded && (
                <div id={`error-${record.started_at}`} className="border-t border-amber-100 bg-amber-50/40 px-5 py-4 dark:border-amber-900/20 dark:bg-amber-950/20">
                  <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                    {record.error_message}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ImportHistoryPage() {
  const { data, loading, error } = useFetch<ImportHistoryResponse>(`${API_URL}/api/import-history/`);
  const history = data?.import_history ?? [];
  const total = data?.total ?? 0;

  const completed = history.filter((r) => r.status === "completed").length;
  const withErrors = history.filter((r) => r.status === "completed_with_errors").length;
  const failed = history.filter((r) => r.status !== "completed" && r.status !== "completed_with_errors").length;

  return (
    <AppShell>
      <header className="mb-8">
        <p className="breadcrumb">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Import History
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Import History</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review all previous job import activities and their results.</p>
      </header>

      {!loading && !error && total > 0 && (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Import summary">
          {[
            { label: "Total Runs",  value: total,      color: "text-blue-600 dark:text-blue-400",       bg: "bg-blue-50 dark:bg-blue-950/40" },
            { label: "Completed",   value: completed,  color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
            { label: "With Errors", value: withErrors, color: "text-amber-600 dark:text-amber-400",     bg: "bg-amber-50 dark:bg-amber-950/40" },
            { label: "Failed",      value: failed,     color: "text-red-600 dark:text-red-400",         bg: "bg-red-50 dark:bg-red-950/40" },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`card flex flex-col items-center justify-center py-4 ${bg}`}>
              <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="space-y-4" aria-label="Loading">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 w-full" />)}
        </div>
      )}

      {!loading && error && <ErrorBanner message={error} />}

      {!loading && !error && history.length === 0 && (
        <EmptyState
          icon={<svg className="h-6 w-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          message="No import history available."
        />
      )}

      {!loading && !error && history.length > 0 && (
        <div>
          {history.map((record, index) => (
            <TimelineRow key={`${record.started_at}-${index}`} record={record} isLast={index === history.length - 1} />
          ))}
        </div>
      )}

      <footer className="mt-12 text-center text-xs text-slate-400 dark:text-slate-700">
        Job Import System · FastAPI · Celery · Redis · MongoDB
      </footer>
    </AppShell>
  );
}
