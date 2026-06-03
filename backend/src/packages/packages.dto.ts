import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePackageDto {
  @ApiProperty({ description: 'Name of the package', example: 'Wedding Photography' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Price of the package', example: '25,000' })
  @IsString()
  @IsNotEmpty()
  price!: string;

  @ApiPropertyOptional({ description: 'Detailed description of the package', example: 'Complete full day photography' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'List of features included in the package', example: ['Full Day', '2 Photographers'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @ApiPropertyOptional({ description: 'Highlight this package as a popular choice', example: true })
  @IsBoolean()
  @IsOptional()
  featured?: boolean;
}

export class UpdatePackageDto {
  @ApiPropertyOptional({ description: 'Name of the package', example: 'Wedding Photography' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Price of the package', example: '28,000' })
  @IsString()
  @IsOptional()
  price?: string;

  @ApiPropertyOptional({ description: 'Detailed description of the package' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'List of features included' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  features?: string[];

  @ApiPropertyOptional({ description: 'Highlight this package' })
  @IsBoolean()
  @IsOptional()
  featured?: boolean;
}
