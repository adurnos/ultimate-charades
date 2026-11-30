export const MIN_DURATION = 60;
export const MAX_DURATION = 240;
export const DURATION_STEP = 15;

export const DEFAULT_DURATION = MIN_DURATION;

export function clampDuration(seconds: number): number {
  const stepped = Math.round((seconds - MIN_DURATION) / DURATION_STEP) * DURATION_STEP + MIN_DURATION;
  return Math.min(MAX_DURATION, Math.max(MIN_DURATION, stepped));
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (rest === 0) return `${minutes} min`;
  if (minutes === 0) return `${rest}s`;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
