import type { MotionStatus } from '../types';

type PermissionEvent = {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

const SMOOTHING_SAMPLES = 3;

let listening = false;
let readings: number[] = [];
let latest: number | null = null;

function handleMotion(event: DeviceMotionEvent): void {
  const gravity = event.accelerationIncludingGravity;
  if (!gravity || gravity.z == null || Number.isNaN(gravity.z)) return;

  readings.push(gravity.z);
  if (readings.length > SMOOTHING_SAMPLES) readings.shift();
  latest = readings.reduce((total, value) => total + value, 0) / readings.length;
}

export function startMotion(): void {
  if (listening || typeof window === 'undefined') return;
  listening = true;
  window.addEventListener('devicemotion', handleMotion, true);
}

export function stopMotion(): void {
  if (!listening) return;
  listening = false;
  window.removeEventListener('devicemotion', handleMotion, true);
}

export function getTiltZ(): number | null {
  return latest;
}

export function resetMotion(): void {
  readings = [];
  latest = null;
}

export async function requestMotionPermission(): Promise<MotionStatus> {
  if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
    return 'unsupported';
  }

  const motionCtor = window.DeviceMotionEvent as unknown as PermissionEvent | undefined;
  const orientationCtor = (
    window as unknown as { DeviceOrientationEvent?: PermissionEvent }
  ).DeviceOrientationEvent;

  const request =
    typeof motionCtor?.requestPermission === 'function'
      ? () => motionCtor.requestPermission!()
      : typeof orientationCtor?.requestPermission === 'function'
        ? () => orientationCtor.requestPermission!()
        : null;

  if (!request) return 'granted';

  try {
    const result = await request();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}
