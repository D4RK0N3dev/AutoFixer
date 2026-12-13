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
  /** Service spending by month. Relative months, so the chart never goes stale. */
  costHistory: MonthlyCost[];
}

export interface MonthlyCost {
  /** 0 = this month, 11 = the oldest one shown. */
  monthsAgo: number;
  amountPln: number;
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

/** A question chip. Its tips come from the pool of the same service item. */
export interface Question {
  id: string;
  /** null = general question, fits any car. */
  serviceItemId: ServiceItemId | null;
  text: string;
}

/** Always computed from mileage and dates, never stored in JSON. */
export type ServiceStatus = 'overdue' | 'soon' | 'ok';

export interface ItemStatus {
  /** Negative when past the mileage limit. */
  remainingKm: number;
  /** Negative when past the date limit, null when the item has no time interval. */
  remainingDays: number | null;
  /** 0 = just serviced, 1 = interval used up. Counted by `limitedBy`, like the text next to it. */
  wear: number;
  status: ServiceStatus;
  /** The limit worth showing: time only when it is in a worse state than mileage. */
  limitedBy: 'km' | 'days';
}

export interface EvaluatedItem extends ItemStatus {
  item: ServiceItem;
}

/** Everything the home screen shows for one car at one mileage. */
export interface HomeState {
  /** The card at the top. Null = all fine, the card shows `focus` as the next service. */
  priority: EvaluatedItem | null;
  /** The priority, or the nearest upcoming item. The parts rail follows it. */
  focus: EvaluatedItem;
  /** Items not already on the card, most urgent first. */
  queue: EvaluatedItem[];
}
