/** Stable ids: tips and analytics refer to service items by these. */
export const SERVICE_ITEM_IDS = [
  'front-pads',
  'front-discs',
  'brake-fluid',
  'timing-belt',
  'oil',
  'cabin-filter',
] as const;
export type ServiceItemId = (typeof SERVICE_ITEM_IDS)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const PART_BRANDS = ['Bosch', 'TRW', 'ATE', 'Brembo', 'SKF', 'Valeo'] as const;
export type PartBrand = (typeof PART_BRANDS)[number];

/** Calendar day as YYYY-MM-DD, without time or time zone. */
export type IsoDate = string;

export interface Part {
  id: string;
  brand: PartBrand;
  name: string;
  pricePln: number;
}

export interface ServiceItem {
  id: ServiceItemId;
  name: string;
  /** Neglecting it risks an accident or a destroyed engine. Raises its priority. */
  critical: boolean;
  /** Due after `km` or after `months`, whichever comes first. */
  interval: { km: number; months?: number };
  lastService: { km: number; date: IsoDate };
  diy: { difficulty: Difficulty; minutes: number };
  /** Typical independent workshop price: parts and labour. */
  workshopPln: number;
  /** Parts that fit this car by VIN. */
  parts: Part[];
}

export interface Car {
  id: string;
  make: string;
  model: string;
  engine: string;
  powerHp: number;
  year: number;
  vin: string;
  vinVerified: boolean;
  odometerKm: number;
  /** One line about what is specific to servicing this car. */
  note?: string;
  serviceItems: ServiceItem[];
}

export interface Garage {
  cars: Car[];
}

export interface Tip {
  id: string;
  /** null = general tip, fits any car. */
  serviceItemId: ServiceItemId | null;
  title: string;
  body: string;
}

/** Always computed from mileage and dates, never stored in JSON. */
export type ServiceStatus = 'overdue' | 'soon' | 'ok';

export interface ItemStatus {
  /** Negative when past the mileage limit. */
  remainingKm: number;
  /** Negative when past the date limit, null when the item has no time interval. */
  remainingDays: number | null;
  /** 0 = just serviced, 1 = interval used up. The worse of mileage and time. */
  wear: number;
  status: ServiceStatus;
}

export interface EvaluatedItem extends ItemStatus {
  item: ServiceItem;
}
