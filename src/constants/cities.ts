export const CITIES = [
  "Espoo",
  "Helsinki",
  "Järvenpää",
  "Kauniainen",
  "Kerava",
  "Nurmijärvi",
  "Tuusula",
  "Vantaa",
] as const;

export type City = (typeof CITIES)[number];