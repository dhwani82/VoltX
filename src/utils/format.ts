export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

export function formatRangeKm(km: number): string {
  return `${Math.round(km)} km`;
}

export function formatTemperatureC(temp: number): string {
  return `${temp.toFixed(1)}°C`;
}
