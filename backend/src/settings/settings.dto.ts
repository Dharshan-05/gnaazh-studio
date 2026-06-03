import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';

export class UpdateSettingsDto {
  @ApiPropertyOptional({ description: 'Name of the photography studio', example: 'Gnaazh Studio' })
  @IsString()
  @IsOptional()
  studio_name?: string;

  @ApiPropertyOptional({ description: 'Name of the studio owner', example: 'Dharshan Gnaazh' })
  @IsString()
  @IsOptional()
  owner_name?: string;

  @ApiPropertyOptional({ description: 'Contact telephone', example: '+91 98765 43210' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: 'WhatsApp contact link/number', example: '+91 98765 43210' })
  @IsString()
  @IsOptional()
  whatsapp?: string;

  @ApiPropertyOptional({ description: 'Support/Contact email address', example: 'hello@gnaazhstudio.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Physical address of the studio office', example: '123 Studio Street, Mumbai' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Google Maps directions link' })
  @IsString()
  @IsOptional()
  google_maps_link?: string;

  @ApiPropertyOptional({ description: 'Operational business hours', example: 'Mon - Sat: 9:00 AM - 8:00 PM' })
  @IsString()
  @IsOptional()
  business_hours?: string;

  @ApiPropertyOptional({ description: 'About biography description of the studio' })
  @IsString()
  @IsOptional()
  about?: string;

  @ApiPropertyOptional({ description: 'Instagram handle link' })
  @IsString()
  @IsOptional()
  instagram_url?: string;

  @ApiPropertyOptional({ description: 'Facebook page link' })
  @IsString()
  @IsOptional()
  facebook_url?: string;

  @ApiPropertyOptional({ description: 'YouTube channel link' })
  @IsString()
  @IsOptional()
  youtube_url?: string;

  @ApiPropertyOptional({ description: 'URL of the logo' })
  @IsString()
  @IsOptional()
  logo_url?: string | null;

  @ApiPropertyOptional({ description: 'Cloudinary public ID of the logo' })
  @IsString()
  @IsOptional()
  logo_public_id?: string | null;

  @ApiPropertyOptional({ description: 'URL of the profile photo' })
  @IsString()
  @IsOptional()
  profile_photo_url?: string | null;

  @ApiPropertyOptional({ description: 'Cloudinary public ID of the profile photo' })
  @IsString()
  @IsOptional()
  profile_photo_public_id?: string | null;

  @ApiPropertyOptional({ description: 'URL of the home page hero center image' })
  @IsString()
  @IsOptional()
  hero_image_url?: string | null;

  @ApiPropertyOptional({ description: 'Cloudinary public ID of the hero center image' })
  @IsString()
  @IsOptional()
  hero_image_public_id?: string | null;

  @ApiPropertyOptional({ description: 'Size of the hero center image in pixels', minimum: 40, maximum: 160, default: 72 })
  @IsInt()
  @Min(40)
  @Max(160)
  @IsOptional()
  hero_image_size?: number;
}
