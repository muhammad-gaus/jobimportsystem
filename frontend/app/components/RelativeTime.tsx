"use client";

import { useEffect, useState } from "react";

function getRelative(date: string): { label: string; isRecent: boolean } {
  // Backend stores timestamps in UTC without a timezone suffix.
  // Appending "Z" forces correct UTC parsing regardless of the browser's local timezone.
  const utc = date.endsWith("Z") || date.includes("+") ? date : date + "Z";
  const diff = Math.floor((Date.now() - new Date(utc).getTime()) / 1000);
  if (diff < 60)    return { label: "just now",                        isRecent: true };
  if (diff < 3600)  return { label: `${Math.floor(diff / 60)}m ago`,   isRecent: true };
  if (diff < 86400) return { label: `${Math.floor(diff / 3600)}h ago`, isRecent: false };
  return              { label: `${Math.floor(diff / 86400)}d ago`,     isRecent: false };
}

export default function RelativeTime({ date }: { date: string }) {
  const [state, setState] = useState(() => getRelative(date));

  useEffect(() => {
    setState(getRelative(date));
    const id = setInterval(() => setState(getRelative(date)), 30_000);
    return () => clearInterval(id);
  }, [date]);

  return (
    <span className="inline-flex items-center gap-1.5">
      {state.isRecent && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      )}
      <span className={state.isRecent ? "font-semibold text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}>
        {state.label}
      </span>
    </span>
  );
}
