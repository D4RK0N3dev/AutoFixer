import type { ServiceItemId } from '@/domain/types';

/** Every event the app can send, with its exact properties. */
interface AnalyticsEvents {
  open_adam: {
    carId: string;
    source: 'button' | 'chip';
    questionId: string | null;
    tipId: string;
  };
  add_km: { carId: string; addedKm: number; odometerKm: number; newlyOverdue: ServiceItemId[] };
  part_tap: { carId: string; partId: string; serviceItemId: ServiceItemId };
  vehicle_switch: { fromCarId: string; toCarId: string };
}

/** Stand-in for a real SDK. Screens only know this function. */
export function track<Name extends keyof AnalyticsEvents>(
  name: Name,
  properties: AnalyticsEvents[Name],
): void {
  console.log(`[analytics] ${name}`, JSON.stringify(properties));
}
