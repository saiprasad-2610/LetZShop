import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductMode, ProductStatus } from '@simply/types';

export class BulkProductRowDto {
  @ApiProperty({ example: 'Darjeeling First Flush Green Tea' })
  @IsNotEmpty({ message: 'Product name is required.' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Premium spring harvest single origin tea.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Teas & Beverages' })
  @IsOptional()
  @IsString()
  categoryName?: string;

  @ApiPropertyOptional({ example: 'TEA-DARJ-001' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({ example: 49900, description: 'Price in paise (e.g. 49900 = ₹499)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  pricePaise?: number;

  @ApiPropertyOptional({ example: 59900, description: 'Compare at price in paise' })
  @IsOptional()
  @IsInt()
  @Min(0)
  compareAtPricePaise?: number;

  @ApiPropertyOptional({ example: 50, description: 'Stock quantity' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({ enum: ProductMode, default: ProductMode.SELL_ONLINE })
  @IsOptional()
  @IsEnum(ProductMode)
  mode?: ProductMode;

  @ApiPropertyOptional({ enum: ProductStatus, default: ProductStatus.PUBLISHED })
  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minOrderQuantity?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  leadTimeDays?: number;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ type: [String], description: 'Uploaded MediaAsset IDs (up to 3 images per product)' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3)
  @IsString({ each: true })
  mediaAssetIds?: string[];

  @ApiPropertyOptional({ example: 'Weight: 250g | Grade: FTGFOP1' })
  @IsOptional()
  @IsString()
  specificationsText?: string;
}

export class BulkImportRequestDto {
  @ApiProperty({ type: [BulkProductRowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkProductRowDto)
  products: BulkProductRowDto[];

  @ApiPropertyOptional({ default: false, description: 'If true, updates existing products when matched by SKU' })
  @IsOptional()
  @IsBoolean()
  updateExisting?: boolean;
}

export interface BulkImportItemResult {
  rowNumber: number;
  name: string;
  sku: string;
  status: 'SUCCESS' | 'SKIPPED' | 'FAILED';
  action: 'CREATED' | 'UPDATED' | 'NONE';
  productId?: string;
  error?: string;
}

export interface BulkImportResponse {
  totalRows: number;
  successful: number;
  failed: number;
  skipped: number;
  planLimitReached: boolean;
  results: BulkImportItemResult[];
}
