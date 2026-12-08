"use client";

import AppShell from "../components/AppShell";
import ErrorBanner from "../components/ErrorBanner";
import { formatDateTime } from "../components/dateUtils";
import { useFetch } from "../lib/useFetch";
import { API_URL } from "../lib/config";
import type { FailedRecordsResponse } from "../lib/types";

export default function FailedRecordsPage() {
  const { data, loading, error } = useFetch<FailedRecordsResponse>(`${API_URL}/api/import-history/errors`);
  const records = data?.failed_records ?? [];
  const total = data?.total ?? 0;

  return (
    <AppShell>
      <header className="mb-8">
        <p className="breadcrumb">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          Failed Records
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Failed Records</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Job records that could not be imported and why they failed.</p>
          </div>
          {!loading && total > 0 && (
            <div className="flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 dark:border-red-900/50 dark:bg-red-950/40">
              <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
              <span className="text-xs font-semibold text-red-700 dark:text-red-400 tabular-nums">{total} failed</span>
            </div>
          )}
        </div>
      </header>

      {loading && (
        <div className="space-y-4" aria-label="Loading">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-36 w-full" />)}
        </div>
      )}

      {!loading && error && <ErrorBanner message={error} />}

      {!loading && !error && records.length === 0 && (
        <div className="card flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/50 dark:bg-emerald-950/40 dark:ring-emerald-950/20">
            <svg className="h-8 w-8 text-emerald-500 dark:text-emerald-400" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200">All clear!</h2>
          <p className="mt-1.5 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            No failed records found. All imported job records are processing successfully.
          </p>
        </div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="space-y-4">
          {records.map((record, index) => (
            <div key={`${record.external_id}-${index}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/40" aria-hidden="true">
                    <svg className="h-4 w-4 text-red-500 dark:text-red-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{record.title || "Untitled Job"}</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{record.company || "Unknown Company"}</p>
                  </div>
                </div>
                <span className="badge badge-red">Failed</span>
              </div>

              <div className="grid gap-3 border-t border-slate-100 px-5 py-3 text-xs dark:border-slate-800 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">External ID</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-400">{record.external_id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Failed at</span>
                  <span className="text-slate-600 dark:text-slate-400">{formatDateTime(record.created_at)}</span>
                </div>
              </div>

              <div className="border-t border-red-100 bg-red-50/60 px-5 py-4 dark:border-red-900/30 dark:bg-red-950/20">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Error Details
                </p>
                <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-red-700 dark:text-red-300">
                  {record.error_message}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}

      <footer className="mt-12 text-center text-xs text-slate-400 dark:text-slate-700">
        Job Import System · FastAPI · Celery · Redis · MongoDB
      </footer>
    </AppShell>
  );
}
