"use client";

import Link from "next/link";
import AppShell from "./components/AppShell";
import RelativeTime from "./components/RelativeTime";
import ImportDonut from "./components/ImportDonut";
import SparkBars from "./components/SparkBars";
import StatusBadge from "./components/StatusBadge";
import ErrorBanner from "./components/ErrorBanner";
import EmptyState from "./components/EmptyState";
import { formatDateTime } from "./components/dateUtils";
import { useFetch } from "./lib/useFetch";
import { API_URL } from "./lib/config";
import type { JobsResponse, ImportHistoryResponse, ImportRecord } from "./lib/types";

// Static metric config — icons and labels never change, only values do
const METRIC_CONFIG = [
  {
    key: "totalJobs" as const,
    title: "Total Jobs",
    description: "Stored in MongoDB",
    gradient: "from-blue-500 to-blue-600",
    glow: "shadow-blue-500/20",
    ring: "ring-blue-200 dark:ring-blue-900",
    valueColor: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-500/10 dark:bg-blue-500/15",
    iconColor: "text-blue-600 dark:text-blue-400",
    link: "/jobs",
    linkLabel: "Browse jobs",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zm-9-4h2a2 2 0 012 2v1H7V5a2 2 0 012-2z" />
      </svg>
    ),
  },
  {
    key: "newJobs" as const,
    title: "New Jobs",
    description: "Added in latest import",
    gradient: "from-emerald-500 to-emerald-600",
    glow: "shadow-emerald-500/20",
    ring: "ring-emerald-200 dark:ring-emerald-900",
    valueColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    link: "/import-history",
    linkLabel: "View history",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    key: "updatedJobs" as const,
    title: "Updated Jobs",
    description: "Updated in latest import",
    gradient: "from-violet-500 to-violet-600",
    glow: "shadow-violet-500/20",
    ring: "ring-violet-200 dark:ring-violet-900",
    valueColor: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
    iconColor: "text-violet-600 dark:text-violet-400",
    link: "/import-history",
    linkLabel: "View history",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
  },
  {
    key: "failedJobs" as const,
    title: "Failed Jobs",
    description: "Failed in latest import",
    gradient: "from-red-500 to-rose-600",
    glow: "shadow-red-500/20",
    ring: "ring-red-200 dark:ring-red-900",
    valueColor: "text-red-600 dark:text-red-400",
    iconBg: "bg-red-500/10 dark:bg-red-500/15",
    iconColor: "text-red-600 dark:text-red-400",
    link: "/failed-records",
    linkLabel: "View failures",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
  },
] as const;

function getMetricValues(totalJobs: number, latest: ImportRecord | undefined) {
  return {
    totalJobs,
    newJobs: latest?.new_jobs ?? 0,
    updatedJobs: latest?.updated_jobs ?? 0,
    failedJobs: latest?.failed_jobs ?? 0,
  };
}

export default function Home() {
  const { data: jobsData, loading: jobsLoading, error: jobsError } = useFetch<JobsResponse>(`${API_URL}/api/jobs/`);
  const { data: historyData, loading: historyLoading, error: historyError } = useFetch<ImportHistoryResponse>(`${API_URL}/api/import-history/`);

  const loading = jobsLoading || historyLoading;
  const error = jobsError || historyError;
  const history = historyData?.import_history ?? [];
  const latestImport = history[0];
  const metricValues = getMetricValues(jobsData?.total ?? 0, latestImport);

  return (
    <AppShell>
      {/* ── Page header ── */}
      <header className="mb-8">
        <p className="breadcrumb">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Dashboard
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Overview</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Monitor your automated job imports and processing activity.</p>
          </div>
          {latestImport && !loading && (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-slate-500 dark:text-slate-400">Last import:</span>
              <RelativeTime date={latestImport.started_at} />
            </div>
          )}
        </div>
      </header>

      {error && <div className="mb-6"><ErrorBanner message={error} /></div>}

      {/* ── Metric cards ── */}
      <section aria-label="Import overview metrics">
        <p className="section-label mb-4">Import Overview</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {METRIC_CONFIG.map((m) => (
            <Link
              key={m.title}
              href={m.link}
              className={`group relative overflow-hidden rounded-2xl border bg-white ring-1 ring-transparent transition-all duration-200 hover:-translate-y-1 hover:ring-1 hover:${m.ring} focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-[#0f172a] dark:border-slate-800 hover:shadow-xl hover:${m.glow}`}
            >
              <div className={`h-[3px] w-full bg-gradient-to-r ${m.gradient}`} aria-hidden="true" />
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.iconBg} ${m.iconColor}`}>
                    {m.icon}
                  </div>
                  <svg className="h-4 w-4 text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-400 dark:text-slate-700 dark:group-hover:text-slate-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <p className={`mt-4 text-[32px] font-bold tracking-tight leading-none ${m.valueColor}`}>
                  {loading ? (
                    <span className="skeleton inline-block h-8 w-16" aria-label="Loading" />
                  ) : (
                    metricValues[m.key].toLocaleString("en-IN")
                  )}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{m.title}</p>
                <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{m.description}</p>
                <p className={`mt-3 text-xs font-semibold ${m.valueColor} opacity-0 transition-opacity duration-200 group-hover:opacity-100`} aria-hidden="true">
                  {m.linkLabel} →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Recent Import History ── */}
      <section className="mt-8" aria-label="Recent import history">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Import History</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Latest job import activities and results.</p>
            </div>
            <span className="badge badge-blue">Hourly · Auto</span>
          </div>

          {loading ? (
            <div className="space-y-3 p-6" aria-label="Loading">
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-10 w-full" />)}
            </div>
          ) : history.length === 0 ? (
            <EmptyState
              icon={<svg className="h-6 w-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
              message="No import history yet"
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-6 border-b border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/30">
                <ImportDonut fetched={latestImport.total_fetched} imported={latestImport.total_imported} />
                <div className="flex flex-col gap-1">
                  <p className="section-label">Latest import</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <RelativeTime date={latestImport.started_at} />
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">{formatDateTime(latestImport.started_at)}</span>
                  </div>
                </div>
                <div className="ml-auto">
                  <StatusBadge status={latestImport.status} />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="data-table min-w-[680px]">
                  <thead>
                    <tr>
                      <th scope="col">Started At</th>
                      <th scope="col">Fetched</th>
                      <th scope="col">Imported</th>
                      <th scope="col">Breakdown</th>
                      <th scope="col">Failed</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 5).map((record, index) => (
                      <tr key={`${record.started_at}-${index}`}>
                        <td className="whitespace-nowrap font-medium text-slate-800 dark:text-slate-200">{formatDateTime(record.started_at)}</td>
                        <td className="tabular-nums text-slate-600 dark:text-slate-400">{record.total_fetched.toLocaleString()}</td>
                        <td className="tabular-nums text-slate-600 dark:text-slate-400">{record.total_imported.toLocaleString()}</td>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <SparkBars newJobs={record.new_jobs} updated={record.updated_jobs} failed={record.failed_jobs} />
                            <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{record.new_jobs}</span>
                              {" / "}
                              <span className="font-semibold text-violet-600 dark:text-violet-400">{record.updated_jobs}</span>
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={record.failed_jobs > 0 ? "font-semibold text-red-600 dark:text-red-400 tabular-nums" : "text-slate-400 dark:text-slate-600 tabular-nums"}>
                            {record.failed_jobs}
                          </span>
                        </td>
                        <td><StatusBadge status={record.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 dark:border-slate-800">
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Showing {Math.min(history.length, 5)} of {history.length} records
                </p>
                <Link href="/import-history" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                  View all
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="mt-12 text-center text-xs text-slate-400 dark:text-slate-700">
        Job Import System · FastAPI · Celery · Redis · MongoDB
      </footer>
    </AppShell>
  );
}
