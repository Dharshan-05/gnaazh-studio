import { Injectable, InternalServerErrorException, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UpdateSettingsDto } from './settings.dto';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly cloudinaryService: CloudinaryService
  ) {}

  async getSettings() {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('studio_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve studio settings: ${error.message}`);
    }

    if (!data) {
      throw new NotFoundException('Studio settings record not found. Run seed script.');
    }

    return data;
  }

  async updateSettings(dto: UpdateSettingsDto) {
    const current = await this.getSettings();

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('studio_settings')
      .update(dto)
      .eq('id', current.id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to update studio settings: ${error.message}`);
    }

    return data;
  }

  async uploadLogo(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required for logo upload.');
    }

    const current = await this.getSettings();
    const oldPublicId = current.logo_public_id;

    // Step 1: Upload new logo to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadImage(file);

    // Step 2: Update Supabase record immediately
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('studio_settings')
      .update({
        logo_url: uploadResult.secure_url,
        logo_public_id: uploadResult.public_id
      })
      .eq('id', current.id)
      .select()
      .single();

    if (error) {
      // Cleanup Cloudinary file on DB insert failure
      try {
        await this.cloudinaryService.deleteImage(uploadResult.public_id);
      } catch (cleanupErr: any) {
        this.logger.error('Failed to clean up uploaded brand logo on database update failure', cleanupErr.stack);
      }
      throw new InternalServerErrorException(`Failed to update branding logo URL: ${error.message}`);
    }

    // Step 3: Purge old logo asset from Cloudinary
    if (oldPublicId) {
      try {
        await this.cloudinaryService.deleteImage(oldPublicId);
      } catch (delErr: any) {
        this.logger.warn(`Old brand logo purge failed: ${delErr.message}. Proceeding successfully.`);
      }
    }

    return data;
  }

  async uploadProfilePhoto(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required for profile photo upload.');
    }

    const current = await this.getSettings();
    const oldPublicId = current.profile_photo_public_id;

    // Step 1: Upload new avatar to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadImage(file);

    // Step 2: Update Supabase record immediately
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('studio_settings')
      .update({
        profile_photo_url: uploadResult.secure_url,
        profile_photo_public_id: uploadResult.public_id
      })
      .eq('id', current.id)
      .select()
      .single();

    if (error) {
      // Cleanup Cloudinary file on DB insert failure
      try {
        await this.cloudinaryService.deleteImage(uploadResult.public_id);
      } catch (cleanupErr: any) {
        this.logger.error('Failed to clean up uploaded avatar on database update failure', cleanupErr.stack);
      }
      throw new InternalServerErrorException(`Failed to update profile photo URL: ${error.message}`);
    }

    // Step 3: Purge old avatar from Cloudinary
    if (oldPublicId) {
      try {
        await this.cloudinaryService.deleteImage(oldPublicId);
      } catch (delErr: any) {
        this.logger.warn(`Old profile avatar purge failed: ${delErr.message}. Proceeding successfully.`);
      }
    }

    return data;
  }

  async uploadHeroImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required for hero image upload.');
    }

    const current = await this.getSettings();
    const oldPublicId = current.hero_image_public_id;

    // Step 1: Upload new hero image to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadImage(file, 'gnaazh-studio/settings');

    // Step 2: Update Supabase record immediately
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('studio_settings')
      .update({
        hero_image_url: uploadResult.secure_url,
        hero_image_public_id: uploadResult.public_id
      })
      .eq('id', current.id)
      .select()
      .single();

    if (error) {
      // Cleanup Cloudinary file on DB insert failure
      try {
        await this.cloudinaryService.deleteImage(uploadResult.public_id);
      } catch (cleanupErr: any) {
        this.logger.error('Failed to clean up uploaded hero image on database update failure', cleanupErr.stack);
      }
      throw new InternalServerErrorException(`Failed to update hero image URL: ${error.message}`);
    }

    // Step 3: Purge old hero image from Cloudinary
    if (oldPublicId) {
      try {
        await this.cloudinaryService.deleteImage(oldPublicId);
      } catch (delErr: any) {
        this.logger.warn(`Old hero image purge failed: ${delErr.message}. Proceeding successfully.`);
      }
    }

    return data;
  }

  async deleteHeroImage() {
    const current = await this.getSettings();
    const oldPublicId = current.hero_image_public_id;

    // Step 1: Update Supabase record immediately
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('studio_settings')
      .update({
        hero_image_url: null,
        hero_image_public_id: null
      })
      .eq('id', current.id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to reset hero image details: ${error.message}`);
    }

    // Step 2: Purge old hero image from Cloudinary
    if (oldPublicId) {
      try {
        await this.cloudinaryService.deleteImage(oldPublicId);
      } catch (delErr: any) {
        this.logger.warn(`Old hero image purge failed: ${delErr.message}. Proceeding successfully.`);
      }
    }

    return data;
  }
}
