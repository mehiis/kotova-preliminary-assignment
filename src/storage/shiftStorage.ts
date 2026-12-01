import type { Shift } from "../types/shift";

const SHIFTS_STORAGE_KEY = "kotova_shifts_v1";

export function readShiftsFromStorage(fallback: Shift[]): Shift[] {
  try {
    const raw = window.localStorage.getItem(SHIFTS_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Shift[]) : fallback;
  } catch {
    return fallback;
  }
}

export function writeShiftsToStorage(shifts: Shift[]): void {
  try {
    window.localStorage.setItem(SHIFTS_STORAGE_KEY, JSON.stringify(shifts));
  } catch {
    // Ohitetaan kiintiö- tai tallennusrajoitukset demossa
  }
}

export function clearShiftsStorage(): void {
  try {
    window.localStorage.removeItem(SHIFTS_STORAGE_KEY);
  } catch {
    // Ohitetaan virheet demossa
  }
}