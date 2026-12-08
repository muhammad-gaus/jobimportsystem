"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { API_URL } from "../lib/config";
import type { ImportHistoryResponse } from "../lib/types";

interface AppContextValue {
  dark: boolean;
  toggle: () => void;
  failedCount: number;
}

const AppContext = createContext<AppContextValue>({
  dark: false,
  toggle: () => {},
  failedCount: 0,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [failedCount, setFailedCount] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    if (stored === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/import-history/`)
      .then((r) => r.json())
      .then((data: ImportHistoryResponse) => {
        const latest = data?.import_history?.[0];
        if (latest?.failed_jobs > 0) setFailedCount(latest.failed_jobs);
      })
      .catch(() => {});
  }, []);

  function toggle() {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  }

  return (
    <AppContext.Provider value={{ dark, toggle, failedCount }}>
      {children}
    </AppContext.Provider>
  );
}

export function useTheme() {
  return useContext(AppContext);
}
