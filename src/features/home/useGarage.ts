import { useState } from 'react';

import { useToday } from './useToday';

import { garage } from '@/data';
import { getHomeState, getNewlyOverdue } from '@/domain/service';
import type { Car, HomeState } from '@/domain/types';
import { track } from '@/lib/analytics';
import { haptics } from '@/lib/haptics';

export const KM_STEP = 500;

interface GarageModel {
  cars: Car[];
  car: Car;
  odometerKm: number;
  today: Date;
  home: HomeState;
  canUndo: boolean;
  addKm: () => void;
  undoKm: () => void;
  selectCar: (carId: string) => void;
}

/** Selected car and mileage added in this session. Everything else is computed in src/domain. */
export function useGarage(): GarageModel {
  const { cars } = garage;
  const today = useToday();
  const [carId, setCarId] = useState(cars[0]?.id);
  const [addedKmByCar, setAddedKmByCar] = useState<Record<string, number>>({});

  const car = cars.find((entry) => entry.id === carId);
  if (!car) throw new Error('The garage is empty');

  const addedKm = addedKmByCar[car.id] ?? 0;
  const odometerKm = car.odometerKm + addedKm;

  const changeKm = (deltaKm: number) => {
    const nextKm = odometerKm + deltaKm;
    const newlyOverdue = getNewlyOverdue(car.serviceItems, odometerKm, nextKm, today);
    setAddedKmByCar({ ...addedKmByCar, [car.id]: addedKm + deltaKm });
    if (newlyOverdue.length > 0) haptics.becameOverdue();
    else haptics.mileageChanged();
    if (deltaKm > 0) {
      track('add_km', { carId: car.id, addedKm: deltaKm, odometerKm: nextKm, newlyOverdue });
    }
  };

  return {
    cars,
    car,
    odometerKm,
    today,
    home: getHomeState(car, odometerKm, today),
    canUndo: addedKm > 0,
    addKm: () => changeKm(KM_STEP),
    undoKm: () => changeKm(-KM_STEP),
    selectCar: (nextId) => {
      if (nextId === car.id) return;
      setCarId(nextId);
      haptics.vehicleChanged();
      track('vehicle_switch', { fromCarId: car.id, toCarId: nextId });
    },
  };
}
