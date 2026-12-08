import type { ImportStatus } from "../lib/types";

export default function StatusBadge({ status }: { status: ImportStatus | string }) {
  const cls =
    status === "completed"
      ? "badge badge-green"
      : status === "completed_with_errors"
        ? "badge badge-amber"
        : status === "running"
          ? "badge badge-blue"
          : "badge badge-red";
  return <span className={cls}>{status.replace(/_/g, " ")}</span>;
}
