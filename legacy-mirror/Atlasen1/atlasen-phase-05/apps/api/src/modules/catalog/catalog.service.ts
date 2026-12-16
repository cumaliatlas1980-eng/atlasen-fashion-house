import { BadRequestException, Injectable } from '@nestjs/common';
import { AtlasenDatabase } from '@atlasen/database';
import type { CatalogQueryDto } from './catalog-query.dto';
import { normalizeCatalogQuery, type NormalizedCatalogQuery } from './catalog-query.policy';
import { toPublicFitData, toPublicGarmentMeasurements } from './product-fit.policy';

type PublicMedia = {
  imageUrl: string | null;
  altText: string | null;
  mediaType?: string;
};

@Injectable()
export class CatalogService {
  constructor(private readonly database: AtlasenDatabase) {}

  private assertEnabledMarket(marketCode: string, currency: string): void {
    // Turkey is the only market configured in this first deployment baseline.
    if (marketCode !== 'TR' || currency !== 'TRY') {
      throw new BadRequestException('The requested market/currency combination is not enabled');
    }
  }

  /** Converts a private object-storage key to a public CDN URL, if one is configured. */
  private toPublicMedia(storageKey: string, altText: string | null, mediaType?: string): PublicMedia {
    const cdnValue = process.env.CDN_URL;
    if (!cdnValue) return { imageUrl: null, altText, ...(mediaType ? { mediaType } : {}) };

    try {
      const cdn = new URL(cdnValue);
      const isProduction = process.env.NODE_ENV === 'production';
      if (
        cdn.username || cdn.password || cdn.search || cdn.hash ||
        (isProduction && cdn.protocol !== 'https:') ||
        (!isProduction && !['https:', 'http:'].includes(cdn.protocol))
      ) {
        return { imageUrl: null, altText, ...(mediaType ? { mediaType } : {}) };
      }

      const segments = storageKey.split('/');
      if (
        segments.length === 0 ||
        segments.some((segment) => !segment || segment === '.' || segment === '..' || /[\\\u0000-\u001f]/.test(segment))
      ) {
        return { imageUrl: null, altText, ...(mediaType ? { mediaType } : {}) };
      }

      const base = cdn.toString().replace(/\/$/, '');
      const imageUrl = `${base}/${segments.map((segment) => encodeURIComponent(segment)).join('/')}`;
      return { imageUrl, altText, ...(mediaType ? { mediaType } : {}) };
    } catch {
      return { imageUrl: null, altText, ...(mediaType ? { mediaType } : {}) };
    }
  }

  async listPublished(input: CatalogQueryDto = {}) {
    const marketCode = input.market ?? 'TR';
    const currency = input.currency ?? 'TRY';
    this.assertEnabledMarket(marketCode, currency);
    let query: NormalizedCatalogQuery;
    try {
      query = normalizeCatalogQuery(input);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : 'Catalog query is invalid');
    }

    const now = new Date();
    const marketPriceWhere = {
      marketCode,
      currency,
      validFrom: { lte: now },
      OR: [{ validUntil: null }, { validUntil: { gt: now } }],
    };
    const amountMinorFilter = {
      ...(query.minPriceMinor !== null ? { gte: BigInt(query.minPriceMinor) } : {}),
      ...(query.maxPriceMinor !== null ? { lte: BigInt(query.maxPriceMinor) } : {}),
    };
    const variantConditions: Record<string, unknown>[] = [
      { prices: { some: {
        ...marketPriceWhere,
        ...(Object.keys(amountMinorFilter).length > 0 ? { amountMinor: amountMinorFilter } : {}),
      } } },
    ];
    if (query.size) variantConditions.push({ optionData: { path: ['size'], equals: query.size } });
    if (query.color) variantConditions.push({ optionData: { path: ['color'], equals: query.color } });

    const matchingVariantWhere = { status: 'ACTIVE' as const, AND: variantConditions };
    const where = {
      status: 'ACTIVE' as const,
      publishedAt: { lte: now },
      variants: { some: matchingVariantWhere },
      ...(query.search ? {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { shortDescription: { contains: query.search, mode: 'insensitive' as const } },
          { variants: { some: { status: 'ACTIVE' as const, sku: { contains: query.search, mode: 'insensitive' as const } } } },
        ],
      } : {}),
      ...(query.category ? {
        categories: { some: { category: { slug: query.category } } },
      } : {}),
      ...(query.material ? { materialSummary: { contains: query.material, mode: 'insensitive' as const } } : {}),
    };
    const orderBy = query.sort === 'name-asc' ? [{ name: 'asc' as const }, { id: 'asc' as const }]
      : query.sort === 'name-desc' ? [{ name: 'desc' as const }, { id: 'asc' as const }]
        : [{ publishedAt: 'desc' as const }, { id: 'desc' as const }];
    const result = await this.database.$transaction(async (tx) => {
      const total = await tx.product.count({ where });
      const totalPages = Math.ceil(total / query.pageSize);
      const page = totalPages === 0 ? 1 : Math.min(query.page, totalPages);
      const skip = (page - 1) * query.pageSize;
      const products = await tx.product.findMany({
        where,
        orderBy,
        skip,
        take: query.pageSize,
        select: {
          id: true,
          slug: true,
          name: true,
          shortDescription: true,
          media: {
            where: { mediaType: 'IMAGE' },
            orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
            take: 1,
            select: { storageKey: true, altText: true },
          },
          variants: {
            where: matchingVariantWhere,
            orderBy: { sku: 'asc' },
            select: {
              id: true,
              sku: true,
              optionData: true,
              prices: {
                where: marketPriceWhere,
                orderBy: { validFrom: 'desc' },
                take: 1,
                select: { amountMinor: true, compareAtMinor: true, currency: true },
              },
            },
          },
        },
      });
      return { total, totalPages, page, products };
    }, { isolationLevel: 'RepeatableRead', maxWait: 5_000, timeout: 10_000 });

    return {
      items: result.products.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        shortDescription: product.shortDescription,
        media: product.media.map((item) => this.toPublicMedia(item.storageKey, item.altText)),
        variants: product.variants.map((variant) => ({
          id: variant.id,
          sku: variant.sku,
          options: variant.optionData,
          price: variant.prices[0]
            ? {
                amountMinor: variant.prices[0].amountMinor.toString(),
                compareAtMinor: variant.prices[0].compareAtMinor?.toString() ?? null,
                currency: variant.prices[0].currency,
              }
            : null,
        })),
      })),
      pagination: {
        page: result.page,
        pageSize: query.pageSize,
        total: result.total,
        totalPages: result.totalPages,
        hasPreviousPage: result.page > 1,
        hasNextPage: result.page < result.totalPages,
      },
      filters: { search: query.search, category: query.category, size: query.size, color: query.color, material: query.material, minPrice: query.minPriceMinor, maxPrice: query.maxPriceMinor, sort: query.sort },
    };
  }

  async getPublishedBySlug(slug: string, marketCode = 'TR', currency = 'TRY') {
    this.assertEnabledMarket(marketCode, currency);
    const now = new Date();
    const product = await this.database.product.findFirst({
      where: { slug, status: 'ACTIVE', publishedAt: { lte: now } },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        shortDescription: true,
        materialSummary: true,
        careInstructions: true,
        fitProfileCode: true,
        stretchLevelCode: true,
        fabricWeightGsm: true,
        fitNote: true,
        measurementMethodNote: true,
        measurementToleranceMm: true,
        fitDataVerifiedAt: true,
        fitDataRevision: true,
        media: {
          where: { mediaType: 'IMAGE' },
          orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }],
          select: { storageKey: true, altText: true, mediaType: true },
        },
        variants: {
          where: { status: 'ACTIVE' },
          select: {
            id: true,
            sku: true,
            optionData: true,
            garmentMeasurements: true,
            prices: {
              where: {
                marketCode,
                currency,
                validFrom: { lte: now },
                OR: [{ validUntil: null }, { validUntil: { gt: now } }],
              },
              orderBy: { validFrom: 'desc' },
              take: 1,
              select: { amountMinor: true, currency: true },
            },
          },
        },
      },
    });

    if (!product) return null;
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      description: product.description,
      shortDescription: product.shortDescription,
      materialSummary: product.materialSummary,
      careInstructions: product.careInstructions,
      fit: toPublicFitData({ fitDataVerifiedAt: product.fitDataVerifiedAt, fitProfileCode: product.fitProfileCode, stretchLevelCode: product.stretchLevelCode, fabricWeightGsm: product.fabricWeightGsm, fitNote: product.fitNote, measurementMethodNote: product.measurementMethodNote, measurementToleranceMm: product.measurementToleranceMm, fitDataRevision: product.fitDataRevision }),
      media: product.media.map((item) => this.toPublicMedia(item.storageKey, item.altText, item.mediaType)),
      variants: product.variants.map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        options: variant.optionData,
        garmentMeasurements: product.fitDataVerifiedAt ? toPublicGarmentMeasurements(variant.garmentMeasurements) : null,
        price: variant.prices[0]
          ? { amountMinor: variant.prices[0].amountMinor.toString(), currency: variant.prices[0].currency }
          : null,
      })),
    };
  }
}
