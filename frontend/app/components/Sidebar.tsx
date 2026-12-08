"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "./ThemeContext";

const navLinks = [
  {
    href: "/",
    label: "Dashboard",
    icon: (
      <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href: "/jobs",
    label: "All Jobs",
    icon: (
      <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zm-9-4h2a2 2 0 012 2v1H7V5a2 2 0 012-2z" />
      </svg>
    ),
  },
  {
    href: "/import-history",
    label: "Import History",
    icon: (
      <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    href: "/failed-records",
    label: "Failed Records",
    icon: (
      <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
  },
];

function NavLinks({
  collapsed,
  failedCount,
  onClick,
}: {
  collapsed: boolean;
  failedCount: number;
  onClick?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="mt-2 space-y-0.5 px-2">
      {navLinks.map(({ href, label, icon }) => {
        const active = pathname === href;
        const showDot = href === "/failed-records" && failedCount > 0;

        return (
          <Link
            key={href}
            href={href}
            onClick={onClick}
            title={collapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
              active
                ? "bg-white/15 text-white shadow-sm"
                : "text-slate-400 hover:bg-white/8 hover:text-slate-200"
            } ${collapsed ? "justify-center" : ""}`}
          >
            {active && (
              <span className="absolute left-0 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-r-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" aria-hidden="true" />
            )}
            <span className={`transition-colors ${active ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`}>
              {icon}
            </span>
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{label}</span>
                {showDot && (
                  <span aria-label={`${failedCount} failed records`} className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
                    {failedCount > 9 ? "9+" : failedCount}
                  </span>
                )}
              </>
            )}
            {collapsed && showDot && (
              <span aria-label={`${failedCount} failed records`} className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-slate-900" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function ThemeToggle({ collapsed }: { collapsed: boolean }) {
  const { dark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      title={collapsed ? (dark ? "Light mode" : "Dark mode") : undefined}
      aria-label="Toggle dark mode"
      aria-pressed={dark}
      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-500 transition-all hover:bg-white/8 hover:text-slate-300 ${
        collapsed ? "justify-center" : ""
      }`}
    >
      {dark ? (
        <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10A5 5 0 0012 7z" />
        </svg>
      ) : (
        <svg className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
      {!collapsed && <span>{dark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { failedCount } = useTheme();

  const brand = (
    <div className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 text-white text-[11px] font-bold shadow-lg shadow-blue-900/50">
        <span>JI</span>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" aria-hidden="true" />
      </div>
      {!collapsed && (
        <div className="overflow-hidden">
          <p className="text-[13px] font-semibold text-white leading-tight truncate">Job Import</p>
          <p className="text-[11px] text-slate-500 mt-0.5 truncate">Management System</p>
        </div>
      )}
    </div>
  );

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className={`px-3 py-4 ${isMobile ? "flex items-center justify-between" : ""}`}>
        {brand}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-xl p-2 text-slate-500 hover:bg-white/10 hover:text-white transition-colors"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="mx-3 border-t border-white/6" />

      <div className="flex-1 overflow-y-auto py-2">
        <NavLinks
          collapsed={!isMobile && collapsed}
          failedCount={failedCount}
          onClick={isMobile ? () => setMobileOpen(false) : undefined}
        />
      </div>

      <div className="mx-3 border-t border-white/6" />
      <div className="px-2 py-3 space-y-0.5">
        {!collapsed && !isMobile && (
          <p className="px-3 pb-1 text-[11px] text-slate-600 leading-relaxed">
            FastAPI · Celery · Redis · MongoDB
          </p>
        )}
        <ThemeToggle collapsed={!isMobile && collapsed} />
        {!isMobile && (
          <button
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-500 transition-all hover:bg-white/8 hover:text-slate-300 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <svg
              className={`h-[18px] w-[18px] shrink-0 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* ── Mobile top bar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/60 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-[#080d14]/90 md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 text-white text-[10px] font-bold shadow-sm">
            JI
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-white bg-emerald-400 dark:border-[#080d14]" aria-hidden="true" />
          </div>
          <span className="text-[13px] font-semibold text-slate-800 dark:text-white">Job Import System</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-drawer"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 transition-colors dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* ── Mobile overlay ── */}
      <div
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ── Mobile drawer ── */}
      <aside
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0c1220] transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent(true)}
      </aside>

      {/* ── Desktop sidebar ── */}
      <aside
        className={`hidden h-screen shrink-0 flex-col bg-[#0c1220] transition-all duration-300 ease-out md:flex ${
          collapsed ? "w-[60px]" : "w-[224px]"
        }`}
      >
        {sidebarContent(false)}
      </aside>
    </>
  );
}
