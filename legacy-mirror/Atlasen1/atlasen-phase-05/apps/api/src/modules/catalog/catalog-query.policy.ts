export type CatalogSort = 'newest' | 'name-asc' | 'name-desc';
export interface NormalizedCatalogQuery {
  search: string | null;
  category: string | null;
  size: string | null;
  color: string | null;
  material: string | null;
  minPriceMinor: string | null;
  maxPriceMinor: string | null;
  page: number;
  pageSize: number;
  sort: CatalogSort;
}

function normalizeFacet(value: string | undefined, maxLength: number, label: string): string | null {
  if (value === undefined) return null;
  if (/[\u0000-\u001f\u007f]/.test(value)) throw new Error(`${label} filter is invalid`);
  const normalized = value.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (!normalized) return null;
  if (normalized.length > maxLength || /[<>]/.test(normalized)) throw new Error(`${label} filter is invalid`);
  return normalized;
}

function parsePriceMinor(value: string | undefined, label: string): string | null {
  if (value === undefined || value.trim() === '') return null;
  const normalized = value.trim();
  if (!/^(0|[1-9]\d{0,8})(?:\.([0-9]{1,2}))?$/.test(normalized)) {
    throw new Error(`${label} must be a non-negative TRY amount with at most two decimals`);
  }
  const [wholeRaw, fractionRaw = ''] = normalized.split('.');
  const whole = BigInt(wholeRaw ?? '0');
  const fraction = BigInt((fractionRaw + '00').slice(0, 2));
  return (whole * 100n + fraction).toString();
}

export function normalizeCatalogQuery(input: {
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
}): NormalizedCatalogQuery {
  const rawSearch = input.q ?? '';
  if (/[\u0000-\u001f\u007f]/.test(rawSearch)) throw new Error('Search query is invalid');
  const search = rawSearch.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (search.length > 100) throw new Error('Search query is invalid');

  const category = input.category?.trim().toLowerCase() ?? '';
  if (category && (category.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category))) {
    throw new Error('Category slug is invalid');
  }
  const size = normalizeFacet(input.size, 32, 'Size');
  const color = normalizeFacet(input.color, 32, 'Color');
  const material = normalizeFacet(input.material, 80, 'Material');
  const minPriceMinor = parsePriceMinor(input.minPrice, 'Minimum price');
  const maxPriceMinor = parsePriceMinor(input.maxPrice, 'Maximum price');
  if (minPriceMinor !== null && maxPriceMinor !== null && BigInt(minPriceMinor) > BigInt(maxPriceMinor)) {
    throw new Error('Minimum price cannot exceed maximum price');
  }

  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 24;
  const sort = input.sort ?? 'newest';
  if (!Number.isSafeInteger(page) || page < 1 || page > 10_000) throw new Error('Page is outside the permitted range');
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 48) throw new Error('Page size is outside the permitted range');
  if (!['newest', 'name-asc', 'name-desc'].includes(sort)) throw new Error('Sort option is invalid');
  return {
    search: search || null, category: category || null, size, color, material,
    minPriceMinor, maxPriceMinor, page, pageSize, sort,
  };
}
