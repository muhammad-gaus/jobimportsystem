"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#080d14] dark:text-slate-100">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <main
        className="min-w-0 flex-1 overflow-y-auto"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--dot-color) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div className="page-fade mx-auto max-w-7xl px-5 py-7 md:px-8 md:py-9 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
