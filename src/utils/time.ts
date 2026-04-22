/** Relative / short time for alert rows (ISO-8601). */
export function formatAlertTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = Date.now() - d.getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 0) return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (sec < 45) return 'Just now';
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

/** e.g. 94 → "1h 34m", 45 → "45m" */
export function formatMinutesShort(totalMinutes: number): string {
  if (!Number.isFinite(totalMinutes) || totalMinutes < 1) {
    return '—';
  }
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h <= 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
