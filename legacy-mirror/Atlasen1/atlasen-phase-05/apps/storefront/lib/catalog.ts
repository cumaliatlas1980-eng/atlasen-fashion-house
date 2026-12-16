export interface PublicProduct {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description?: string | null;
  materialSummary?: string | null;
  careInstructions?: string | null;
  fit?: { profileCode: string | null; stretchLevelCode: string | null; fabricWeightGsm: number | null; fitNote: string | null; measurementMethodNote: string | null; measurementToleranceMm: number | null; verifiedAt: string; revision: string | null } | null;
  media: Array<{ imageUrl: string | null; altText: string | null; mediaType?: string }>;
  variants: Array<{
    id: string;
    sku: string;
    options: unknown;
    garmentMeasurements?: { unit: 'CM'; measurements: Record<string, number> } | null;
    price: { amountMinor: string; compareAtMinor?: string | null; currency: string } | null;
  }>;
}

export interface CatalogPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export type CatalogSort = 'newest' | 'name-asc' | 'name-desc';
export interface CatalogSearchOptions {
  q?: string;
  category?: string;
  size?: string;
  color?: string;
  material?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  pageSize?: number;
  sort?: CatalogSort;
}

export type CatalogResult =
  | { status: 'ok'; products: PublicProduct[]; pagination: CatalogPagination }
  | { status: 'unavailable'; message: string };

function getApiBase(): string | null {
  const raw = process.env.API_INTERNAL_URL ?? process.env.API_URL ?? (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4000');
  if (!raw.trim()) return null;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:' && !['localhost', '127.0.0.1', 'api'].includes(url.hostname)) return null;
    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isSafePublicImageUrl(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== 'string' || value.length > 2_048) return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && url.protocol === 'http:'))
      && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

export function isPublicProductPayload(value: unknown): value is PublicProduct {
  if (!isRecord(value) || typeof value.id !== 'string' || value.id.length > 80
    || typeof value.slug !== 'string' || value.slug.length > 180
    || typeof value.name !== 'string' || value.name.length > 240) return false;
  if (!isNullableString(value.shortDescription) || !Array.isArray(value.media) || !Array.isArray(value.variants)) return false;

  const optionalTextFields = ['description', 'materialSummary', 'careInstructions'] as const;
  if (!optionalTextFields.every((field) => value[field] === undefined || isNullableString(value[field]))) return false;
  if (value.fit !== undefined && value.fit !== null) {
    if (!isRecord(value.fit)
      || !(value.fit.profileCode === null || ['SLIM', 'REGULAR', 'RELAXED', 'OVERSIZED'].includes(String(value.fit.profileCode)))
      || !(value.fit.stretchLevelCode === null || ['NONE', 'LOW', 'MEDIUM', 'HIGH'].includes(String(value.fit.stretchLevelCode)))
      || !(value.fit.fabricWeightGsm === null || (Number.isSafeInteger(value.fit.fabricWeightGsm) && Number(value.fit.fabricWeightGsm) >= 20 && Number(value.fit.fabricWeightGsm) <= 2_000))
      || !(value.fit.measurementToleranceMm === null || (Number.isSafeInteger(value.fit.measurementToleranceMm) && Number(value.fit.measurementToleranceMm) >= 0 && Number(value.fit.measurementToleranceMm) <= 100))
      || !isNullableString(value.fit.fitNote) || !isNullableString(value.fit.measurementMethodNote)
      || !(value.fit.revision === null || (typeof value.fit.revision === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(value.fit.revision)))
      || typeof value.fit.verifiedAt !== 'string' || !Number.isFinite(Date.parse(value.fit.verifiedAt))) return false;
  }

  const validMedia = value.media.every((media) => isRecord(media)
    && isSafePublicImageUrl(media.imageUrl)
    && isNullableString(media.altText)
    && (media.altText === null || media.altText.length <= 240)
    && (media.mediaType === undefined || (typeof media.mediaType === 'string' && ['IMAGE', 'VIDEO'].includes(media.mediaType))));

  const validVariants = value.variants.every((variant) => {
    if (!isRecord(variant) || typeof variant.id !== 'string' || variant.id.length > 80
      || typeof variant.sku !== 'string' || variant.sku.length > 80) return false;
    if (variant.garmentMeasurements !== undefined && variant.garmentMeasurements !== null) {
      const measurements = variant.garmentMeasurements;
      if (!isRecord(measurements) || measurements.unit !== 'CM' || !isRecord(measurements.measurements)) return false;
      const allowedKeys = ['chest', 'waist', 'hip', 'length', 'shoulder', 'sleeve', 'inseam', 'hem', 'rise'];
      if (!Object.entries(measurements.measurements).every(([key, amount]) => allowedKeys.includes(key)
        && typeof amount === 'number' && Number.isFinite(amount) && amount >= 1 && amount <= 300)) return false;
    }
    if (variant.price === null) return true;
    if (!isRecord(variant.price)
      || typeof variant.price.amountMinor !== 'string'
      || !/^\d{1,30}$/.test(variant.price.amountMinor)
      || typeof variant.price.currency !== 'string'
      || !/^[A-Z]{3}$/.test(variant.price.currency)) return false;
    return variant.price.compareAtMinor === undefined || variant.price.compareAtMinor === null
      || (typeof variant.price.compareAtMinor === 'string' && /^\d{1,30}$/.test(variant.price.compareAtMinor));
  });
  return validMedia && validVariants;
}

async function readJsonWithLimit(response: Response, maxBytes = 2_000_000): Promise<unknown> {
  const advertisedLength = response.headers.get('content-length');
  if (advertisedLength && /^\d+$/.test(advertisedLength) && Number(advertisedLength) > maxBytes) {
    throw new Error('Catalog response exceeds the configured size limit');
  }
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > maxBytes) throw new Error('Catalog response exceeds the configured size limit');
  return JSON.parse(body) as unknown;
}

function unavailable(message: string): CatalogResult {
  return { status: 'unavailable', message };
}

export function isCatalogListPayload(value: unknown): value is { items: PublicProduct[]; pagination: CatalogPagination } {
  if (!isRecord(value) || !Array.isArray(value.items) || !value.items.every(isPublicProductPayload) || !isRecord(value.pagination)) return false;
  const pagination = value.pagination;
  const integerFields = ['page', 'pageSize', 'total', 'totalPages'] as const;
  if (!integerFields.every((field) => Number.isSafeInteger(pagination[field]) && Number(pagination[field]) >= 0)) return false;
  if (typeof pagination.hasPreviousPage !== 'boolean' || typeof pagination.hasNextPage !== 'boolean') return false;
  const page = Number(pagination.page);
  const pageSize = Number(pagination.pageSize);
  const total = Number(pagination.total);
  const totalPages = Number(pagination.totalPages);
  return page >= 1 && pageSize >= 1 && pageSize <= 48
    && totalPages === Math.ceil(total / pageSize)
    && page <= Math.max(totalPages, 1)
    && pagination.hasPreviousPage === (page > 1)
    && pagination.hasNextPage === (page < totalPages);
}

export async function getProducts(options: CatalogSearchOptions = {}): Promise<CatalogResult> {
  const apiBase = getApiBase();
  if (!apiBase) return unavailable('Catalog API URL is not configured safely for this environment.');
  try {
    const query = new URLSearchParams({ market: 'TR', currency: 'TRY' });
    if (options.q?.trim()) query.set('q', options.q.trim());
    if (options.category?.trim()) query.set('category', options.category.trim());
    if (options.size?.trim()) query.set('size', options.size.trim());
    if (options.color?.trim()) query.set('color', options.color.trim());
    if (options.material?.trim()) query.set('material', options.material.trim());
    if (options.minPrice?.trim()) query.set('minPrice', options.minPrice.trim());
    if (options.maxPrice?.trim()) query.set('maxPrice', options.maxPrice.trim());
    if (options.page !== undefined) query.set('page', String(options.page));
    if (options.pageSize !== undefined) query.set('pageSize', String(options.pageSize));
    if (options.sort) query.set('sort', options.sort);
    const response = await fetch(`${apiBase}/api/v1/products?${query.toString()}`, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(4_000),
    });
    if (!response.ok) return unavailable(`Catalog API returned HTTP ${response.status}.`);
    const payload: unknown = await readJsonWithLimit(response);
    if (!isCatalogListPayload(payload)) return unavailable('Catalog API response did not match the expected schema.');
    return { status: 'ok', products: payload.items, pagination: payload.pagination };
  } catch {
    return unavailable('Catalog service is not reachable in this environment.');
  }
}

export async function getProduct(slug: string): Promise<PublicProduct | null | 'unavailable'> {
  const apiBase = getApiBase();
  if (!apiBase) return 'unavailable';
  try {
    const response = await fetch(`${apiBase}/api/v1/products/${encodeURIComponent(slug)}`, {
      headers: { accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(4_000),
    });
    if (response.status === 404) return null;
    if (!response.ok) return 'unavailable';
    const product: unknown = await readJsonWithLimit(response);
    return isPublicProductPayload(product) ? product : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
