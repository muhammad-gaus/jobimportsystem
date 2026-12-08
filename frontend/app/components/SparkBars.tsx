interface SparkBarsProps {
  newJobs: number;
  updated: number;
  failed: number;
}

export default function SparkBars({ newJobs, updated, failed }: SparkBarsProps) {
  const total = newJobs + updated + failed;
  if (total === 0) return <span className="text-xs text-slate-300">—</span>;

  const pct = (n: number) => Math.max(4, Math.round((n / total) * 100));

  const bars = [
    { value: newJobs, color: "bg-emerald-400", label: "New" },
    { value: updated, color: "bg-violet-400", label: "Updated" },
    { value: failed, color: "bg-red-400", label: "Failed" },
  ];

  return (
    <div className="flex items-end gap-0.5 h-6" title={`New: ${newJobs} · Updated: ${updated} · Failed: ${failed}`}>
      {bars.map(({ value, color, label }) =>
        value > 0 ? (
          <div
            key={label}
            className={`${color} rounded-sm w-2.5 transition-all`}
            style={{ height: `${pct(value)}%` }}
          />
        ) : null
      )}
    </div>
  );
}
