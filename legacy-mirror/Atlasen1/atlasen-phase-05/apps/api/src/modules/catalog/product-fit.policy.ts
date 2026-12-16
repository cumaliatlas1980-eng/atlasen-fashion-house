/** Public fit information is exposed only after an explicit product-data verification timestamp. */
export const FIT_PROFILE_CODES = ['SLIM', 'REGULAR', 'RELAXED', 'OVERSIZED'] as const;
export const STRETCH_LEVEL_CODES = ['NONE', 'LOW', 'MEDIUM', 'HIGH'] as const;
export const GARMENT_MEASUREMENT_KEYS = ['chest', 'waist', 'hip', 'length', 'shoulder', 'sleeve', 'inseam', 'hem', 'rise'] as const;

export type FitProfileCode = (typeof FIT_PROFILE_CODES)[number];
export type StretchLevelCode = (typeof STRETCH_LEVEL_CODES)[number];
export type PublicGarmentMeasurements = { unit: 'CM'; measurements: Partial<Record<(typeof GARMENT_MEASUREMENT_KEYS)[number], number>> };
export interface PublicFitData {
  profileCode: FitProfileCode | null;
  stretchLevelCode: StretchLevelCode | null;
  fabricWeightGsm: number | null;
  fitNote: string | null;
  measurementMethodNote: string | null;
  measurementToleranceMm: number | null;
  verifiedAt: string;
  revision: string | null;
}

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.normalize('NFC').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  return clean ? clean.slice(0, maxLength) : null;
}

function validDate(value: unknown): string | null {
  const date = value instanceof Date ? value : (typeof value === 'string' ? new Date(value) : null);
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function toPublicFitData(input: {
  fitDataVerifiedAt: unknown;
  fitProfileCode: unknown;
  stretchLevelCode: unknown;
  fabricWeightGsm: unknown;
  fitNote: unknown;
  measurementMethodNote: unknown;
  measurementToleranceMm: unknown;
  fitDataRevision: unknown;
}): PublicFitData | null {
  const verifiedAt = validDate(input.fitDataVerifiedAt);
  if (!verifiedAt) return null;
  const profileCode = FIT_PROFILE_CODES.includes(input.fitProfileCode as FitProfileCode) ? input.fitProfileCode as FitProfileCode : null;
  const stretchLevelCode = STRETCH_LEVEL_CODES.includes(input.stretchLevelCode as StretchLevelCode) ? input.stretchLevelCode as StretchLevelCode : null;
  const fabricWeightGsm = Number.isSafeInteger(input.fabricWeightGsm) && Number(input.fabricWeightGsm) >= 20 && Number(input.fabricWeightGsm) <= 2_000
    ? Number(input.fabricWeightGsm) : null;
  const measurementToleranceMm = Number.isSafeInteger(input.measurementToleranceMm) && Number(input.measurementToleranceMm) >= 0 && Number(input.measurementToleranceMm) <= 100
    ? Number(input.measurementToleranceMm) : null;
  const revision = typeof input.fitDataRevision === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(input.fitDataRevision)
    ? input.fitDataRevision : null;
  return {
    profileCode,
    stretchLevelCode,
    fabricWeightGsm,
    fitNote: cleanText(input.fitNote, 800),
    measurementMethodNote: cleanText(input.measurementMethodNote, 500),
    measurementToleranceMm,
    verifiedAt,
    revision,
  };
}

export function toPublicGarmentMeasurements(value: unknown): PublicGarmentMeasurements | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const source = value as Record<string, unknown>;
  if (source.unit !== 'CM' || !source.measurements || typeof source.measurements !== 'object' || Array.isArray(source.measurements)) return null;
  const rawMeasurements = source.measurements as Record<string, unknown>;
  const measurements: PublicGarmentMeasurements['measurements'] = {};
  for (const key of GARMENT_MEASUREMENT_KEYS) {
    const raw = rawMeasurements[key];
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 1 || raw > 300) continue;
    measurements[key] = Math.round(raw * 10) / 10;
  }
  return Object.keys(measurements).length ? { unit: 'CM', measurements } : null;
}
