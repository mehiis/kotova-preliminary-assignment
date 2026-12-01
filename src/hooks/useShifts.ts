import { useEffect, useState } from "react";
import type { Shift } from "../types/shift";
import {
  clearShiftsStorage,
  readShiftsFromStorage,
  writeShiftsToStorage,
} from "../storage/shiftStorage";

export function useShifts(initialShifts: Shift[]) {
  const [shifts, setShifts] = useState<Shift[]>(() =>
    readShiftsFromStorage(initialShifts)
  );

  useEffect(() => {
    writeShiftsToStorage(shifts);
  }, [shifts]);

  const resetShifts = () => {
    clearShiftsStorage();
    setShifts(initialShifts);
  };

  return { shifts, setShifts, resetShifts };
}