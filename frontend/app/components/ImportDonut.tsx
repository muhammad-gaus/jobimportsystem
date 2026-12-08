interface ImportDonutProps {
  fetched: number;
  imported: number;
}

export default function ImportDonut({ fetched, imported }: ImportDonutProps) {
  const pct = fetched > 0 ? Math.round((imported / fetched) * 100) : 0;
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const arcColor = pct === 100 ? "#10b981" : pct >= 80 ? "#3b82f6" : "#f59e0b";

  return (
    <div className="flex items-center gap-3">
      {/* SVG uses currentColor trick via CSS variables for the track */}
      <svg width="52" height="52" viewBox="0 0 52 52" className="-rotate-90">
        <circle cx="26" cy="26" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-slate-200 dark:text-slate-700" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke={arcColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      </svg>
      <div>
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{pct}%</p>
        <p className="text-xs text-slate-400 dark:text-slate-500">success rate</p>
      </div>
    </div>
  );
}
