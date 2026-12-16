import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { CatalogQueryDto } from './catalog-query.dto';

@ApiTags('catalog')
@Controller('products')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'List published products with bounded search, category filter and pagination' })
  @ApiQuery({ name: 'market', required: false, example: 'TR' })
  @ApiQuery({ name: 'currency', required: false, example: 'TRY' })
  @ApiQuery({ name: 'q', required: false, maxLength: 100 })
  @ApiQuery({ name: 'category', required: false, maxLength: 180 })
  @ApiQuery({ name: 'size', required: false, maxLength: 32 })
  @ApiQuery({ name: 'color', required: false, maxLength: 32 })
  @ApiQuery({ name: 'material', required: false, maxLength: 80 })
  @ApiQuery({ name: 'minPrice', required: false, description: 'TRY amount, major units, up to 2 decimals' })
  @ApiQuery({ name: 'maxPrice', required: false, description: 'TRY amount, major units, up to 2 decimals' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'pageSize', required: false, example: 24 })
  @ApiQuery({ name: 'sort', required: false, enum: ['newest', 'name-asc', 'name-desc'] })
  list(@Query() query: CatalogQueryDto) {
    return this.catalog.listPublished(query);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Retrieve a published product by its public slug' })
  async getBySlug(@Param('slug') slug: string, @Query('market') market?: string, @Query('currency') currency?: string) {
    const product = await this.catalog.getPublishedBySlug(slug, market ?? 'TR', currency ?? 'TRY');
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
}
