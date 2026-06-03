import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateGalleryItemDto {
  @ApiProperty({ description: 'Title of the portfolio gallery photo', example: 'Sunset Waltz' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Category under portfolio (e.g., Wedding Photography, Pre-Wedding Shoots)', example: 'Wedding Photography' })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiPropertyOptional({ description: 'Type of asset', example: 'photo', default: 'photo' })
  @IsString()
  @IsOptional()
  type?: string;
}

export class GalleryUploadResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  image_url!: string;

  @ApiProperty()
  cloudinary_public_id!: string;

  @ApiProperty()
  created_at!: string;
}
