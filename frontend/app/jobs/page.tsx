"use client";

import { useDeferredValue, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import ErrorBanner from "../components/ErrorBanner";
import EmptyState from "../components/EmptyState";
import { formatDateOnly } from "../components/dateUtils";
import { useFetch } from "../lib/useFetch";
import { API_URL } from "../lib/config";
import type { Job, JobsResponse } from "../lib/types";

const PAGE_SIZE = 20;

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="rounded bg-amber-200 px-0.5 text-amber-900 dark:bg-amber-500/30 dark:text-amber-200">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// Defined outside component so React never sees a new component type on re-render
function Pagination({
  startIndex,
  pageSize,
  total,
  currentPage,
  totalPages,
  onPrev,
  onNext,
}: {
  startIndex: number;
  pageSize: number;
  total: number;
  currentPage: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#0f172a]">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-300">{startIndex + 1}–{Math.min(startIndex + pageSize, total)}</span>
        {" "}of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-300">{total}</span> jobs
      </p>
      <div className="flex items-center gap-1.5">
        <button onClick={onPrev} disabled={currentPage === 1} className="btn-outline px-3 py-1.5 text-xs">← Prev</button>
        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {currentPage} / {totalPages}
        </span>
        <button onClick={onNext} disabled={currentPage === totalPages} className="btn-outline px-3 py-1.5 text-xs">Next →</button>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const { data, loading, error } = useFetch<JobsResponse>(`${API_URL}/api/jobs/`);
  const jobs: Job[] = data?.jobs ?? [];
  const total = data?.total ?? 0;

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<"table" | "card">("table");

  // Defer search filtering so keystrokes stay responsive with large datasets
  const deferredSearch = useDeferredValue(search);

  const filteredJobs = useMemo(() => {
    const q = deferredSearch.toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        (job.location ?? "").toLowerCase().includes(q)
    );
  }, [jobs, deferredSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedJobs = filteredJobs.slice(startIndex, startIndex + PAGE_SIZE);

  const paginationProps = {
    startIndex,
    pageSize: PAGE_SIZE,
    total: filteredJobs.length,
    currentPage,
    totalPages,
    onPrev: () => setCurrentPage((p) => Math.max(1, p - 1)),
    onNext: () => setCurrentPage((p) => Math.min(totalPages, p + 1)),
  };

  return (
    <AppShell>
      {/* ── Page header ── */}
      <header className="mb-8">
        <p className="breadcrumb">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zm-9-4h2a2 2 0 012 2v1H7V5a2 2 0 012-2z" />
          </svg>
          All Jobs
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">All Imported Jobs</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Browse and search job records stored in MongoDB.</p>
          </div>
          {!loading && (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs text-slate-500 dark:text-slate-400">Total:</span>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">{total.toLocaleString("en-IN")}</span>
            </div>
          )}
        </div>
      </header>

      {/* ── Toolbar ── */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search by title, company or location…"
            aria-label="Search jobs"
            className="input pl-10"
          />
          {search && (
            <button
              onClick={() => { setSearch(""); setCurrentPage(1); }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* View toggle */}
        <div role="group" aria-label="View mode" className="flex shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          {(["table", "card"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              aria-pressed={viewMode === mode}
              aria-label={mode === "table" ? "Table view" : "Card view"}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium transition-colors ${
                viewMode === mode
                  ? "bg-blue-600 text-white"
                  : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              {mode === "table" ? (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18M10 4v16M3 4h18a1 1 0 011 1v14a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              )}
              {mode === "table" ? "Table" : "Cards"}
            </button>
          ))}
        </div>
      </div>

      {!loading && !error && search && (
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
          Found <span className="font-semibold text-slate-700 dark:text-slate-300">{filteredJobs.length}</span> results for &ldquo;{search}&rdquo;
        </p>
      )}

      {loading && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading jobs">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 w-full" />)}
        </div>
      )}

      {!loading && error && <ErrorBanner message={error} />}

      {!loading && !error && filteredJobs.length === 0 && (
        <EmptyState
          icon={<svg className="h-6 w-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" /></svg>}
          message={jobs.length === 0 ? "No jobs found." : "No jobs match your search."}
        />
      )}

      {/* ── Table view ── */}
      {!loading && !error && filteredJobs.length > 0 && viewMode === "table" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="overflow-x-auto">
            <table className="data-table min-w-[860px]">
              <thead>
                <tr>
                  <th scope="col">Job Title</th>
                  <th scope="col">Company</th>
                  <th scope="col">Location</th>
                  <th scope="col">Source</th>
                  <th scope="col">Created</th>
                  <th scope="col">Link</th>
                </tr>
              </thead>
              <tbody>
                {paginatedJobs.map((job) => (
                  <tr key={job.external_id}>
                    <td className="max-w-[260px]">
                      <span className="block truncate font-semibold text-slate-900 dark:text-white">
                        <Highlight text={job.title} query={deferredSearch} />
                      </span>
                    </td>
                    <td className="text-slate-600 dark:text-slate-400">
                      <Highlight text={job.company} query={deferredSearch} />
                    </td>
                    <td className="text-slate-500 dark:text-slate-500">
                      <Highlight text={job.location || "—"} query={deferredSearch} />
                    </td>
                    <td><span className="badge badge-blue">{job.source}</span></td>
                    <td className="whitespace-nowrap text-slate-500 dark:text-slate-500 tabular-nums">{formatDateOnly(job.created_at)}</td>
                    <td>
                      {job.job_url ? (
                        <a href={job.job_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300">
                          View
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-300 dark:text-slate-700">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination {...paginationProps} />
        </div>
      )}

      {/* ── Card view ── */}
      {!loading && !error && filteredJobs.length > 0 && viewMode === "card" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedJobs.map((job) => (
              <div key={job.external_id} className="card card-hover flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-white line-clamp-2">
                    <Highlight text={job.title} query={deferredSearch} />
                  </h3>
                  <span className="badge badge-blue shrink-0">{job.source}</span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <p className="flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <Highlight text={job.company} query={deferredSearch} />
                  </p>
                  <p className="flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <Highlight text={job.location || "Not specified"} query={deferredSearch} />
                  </p>
                  <p className="flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {formatDateOnly(job.created_at)}
                  </p>
                </div>
                {job.job_url && (
                  <a href={job.job_url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300">
                    View Job
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
            <Pagination {...paginationProps} />
          </div>
        </>
      )}

      <footer className="mt-12 text-center text-xs text-slate-400 dark:text-slate-700">
        Job Import System · FastAPI · Celery · Redis · MongoDB
      </footer>
    </AppShell>
  );
}
