import { parseIsoDate } from '@/domain/dates';
import {
  DIFFICULTIES,
  PART_BRANDS,
  SERVICE_ITEM_IDS,
  type Car,
  type Garage,
  type MonthlyCost,
  type Part,
  type Question,
  type ServiceItem,
  type ServiceItemId,
  type Tip,
} from '@/domain/types';

/**
 * JSON imports widen unions to `string`, so the files are checked here once
 * instead of being cast. Errors name the exact path, e.g. `cars[0].vin`.
 */
type Json = Record<string, unknown>;

function fail(path: string, expected: string): never {
  throw new Error(`Invalid data at ${path}: expected ${expected}`);
}

function object(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path, 'an object');
  return value as Json;
}

function list<T>(value: unknown, path: string, parse: (entry: unknown, path: string) => T): T[] {
  if (!Array.isArray(value)) fail(path, 'a list');
  return value.map((entry, index) => parse(entry, `${path}[${index}]`));
}

function text(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.trim() === '') fail(path, 'a non-empty text');
  return value;
}

function bool(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') fail(path, 'true or false');
  return value;
}

function integer(value: unknown, path: string, min: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min) {
    fail(path, `a whole number, at least ${min}`);
  }
  return value;
}

function oneOf<T extends string>(value: unknown, path: string, options: readonly T[]): T {
  return options.find((option) => option === value) ?? fail(path, options.join(' | '));
}

function isoDate(value: unknown, path: string): string {
  const date = text(value, path);
  return parseIsoDate(date) ? date : fail(path, 'a YYYY-MM-DD date');
}

function part(value: unknown, path: string): Part {
  const raw = object(value, path);
  return {
    id: text(raw.id, `${path}.id`),
    brand: oneOf(raw.brand, `${path}.brand`, PART_BRANDS),
    name: text(raw.name, `${path}.name`),
    pricePln: integer(raw.pricePln, `${path}.pricePln`, 1),
  };
}

function serviceItem(value: unknown, path: string): ServiceItem {
  const raw = object(value, path);
  const interval = object(raw.interval, `${path}.interval`);
  const lastService = object(raw.lastService, `${path}.lastService`);
  const diy = object(raw.diy, `${path}.diy`);
  return {
    id: oneOf(raw.id, `${path}.id`, SERVICE_ITEM_IDS),
    name: text(raw.name, `${path}.name`),
    critical: bool(raw.critical, `${path}.critical`),
    interval: {
      km: integer(interval.km, `${path}.interval.km`, 1),
      ...(interval.months !== undefined && {
        months: integer(interval.months, `${path}.interval.months`, 1),
      }),
    },
    lastService: {
      km: integer(lastService.km, `${path}.lastService.km`, 0),
      date: isoDate(lastService.date, `${path}.lastService.date`),
    },
    diy: {
      difficulty: oneOf(diy.difficulty, `${path}.diy.difficulty`, DIFFICULTIES),
      minutes: integer(diy.minutes, `${path}.diy.minutes`, 1),
    },
    workshopPln: integer(raw.workshopPln, `${path}.workshopPln`, 1),
    parts: list(raw.parts, `${path}.parts`, part),
  };
}

function monthlyCost(value: unknown, path: string): MonthlyCost {
  const raw = object(value, path);
  return {
    monthsAgo: integer(raw.monthsAgo, `${path}.monthsAgo`, 0),
    amountPln: integer(raw.amountPln, `${path}.amountPln`, 0),
  };
}

function car(value: unknown, path: string): Car {
  const raw = object(value, path);
  return {
    id: text(raw.id, `${path}.id`),
    make: text(raw.make, `${path}.make`),
    model: text(raw.model, `${path}.model`),
    engine: text(raw.engine, `${path}.engine`),
    powerHp: integer(raw.powerHp, `${path}.powerHp`, 1),
    year: integer(raw.year, `${path}.year`, 1950),
    vin: text(raw.vin, `${path}.vin`),
    vinVerified: bool(raw.vinVerified, `${path}.vinVerified`),
    odometerKm: integer(raw.odometerKm, `${path}.odometerKm`, 0),
    ...(raw.note !== undefined && { note: text(raw.note, `${path}.note`) }),
    serviceItems: list(raw.serviceItems, `${path}.serviceItems`, serviceItem),
    costHistory: list(raw.costHistory, `${path}.costHistory`, monthlyCost),
  };
}

export function parseGarage(value: unknown): Garage {
  return { cars: list(object(value, 'garage').cars, 'cars', car) };
}

/** null = not tied to any service item. */
function serviceItemIdOrNull(value: unknown, path: string): ServiceItemId | null {
  return value === null ? null : oneOf(value, path, SERVICE_ITEM_IDS);
}

export function parseQuestions(value: unknown): Question[] {
  return list(value, 'questions', (entry, path) => {
    const raw = object(entry, path);
    return {
      id: text(raw.id, `${path}.id`),
      serviceItemId: serviceItemIdOrNull(raw.serviceItemId, `${path}.serviceItemId`),
      text: text(raw.text, `${path}.text`),
    };
  });
}

export function parseTips(value: unknown): Tip[] {
  return list(value, 'tips', (entry, path) => {
    const raw = object(entry, path);
    return {
      id: text(raw.id, `${path}.id`),
      serviceItemId: serviceItemIdOrNull(raw.serviceItemId, `${path}.serviceItemId`),
      title: text(raw.title, `${path}.title`),
      body: text(raw.body, `${path}.body`),
    };
  });
}
