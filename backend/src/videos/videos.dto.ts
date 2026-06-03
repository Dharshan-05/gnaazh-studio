import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateVideoDto {
  @ApiProperty({ description: 'Title of the cinematic video', example: 'Sharma Wedding Highlights' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Category of video (e.g., Wedding, Pre-Wedding)', example: 'Wedding' })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({ description: 'YouTube video link or embed link', example: 'https://www.youtube.com/watch?v=ysz5S6PUM-U' })
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'Must be a valid YouTube URL' })
  video_url!: string;

  @ApiPropertyOptional({ description: 'Source type', example: 'url', default: 'url' })
  @IsString()
  @IsOptional()
  source_type?: string;
}

export class UpdateVideoDto {
  @ApiPropertyOptional({ description: 'Title of the cinematic video', example: 'Sharma Wedding Highlights' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ description: 'Category of video', example: 'Wedding' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'YouTube video link', example: 'https://www.youtube.com/watch?v=ysz5S6PUM-U' })
  @IsString()
  @IsOptional()
  @IsUrl()
  video_url?: string;

  @ApiPropertyOptional({ description: 'Source type', example: 'url' })
  @IsString()
  @IsOptional()
  source_type?: string;
}
