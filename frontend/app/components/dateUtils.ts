/** Ensures a UTC timestamp string (without timezone suffix) is parsed as UTC, not local time. */
function toUTC(date: string): Date {
  const s = date.endsWith("Z") || date.includes("+") ? date : date + "Z";
  return new Date(s);
}

export function formatDateTime(date: string | null): string {
  if (!date) return "In progress";
  return toUTC(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function formatDateOnly(date: string): string {
  return toUTC(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
