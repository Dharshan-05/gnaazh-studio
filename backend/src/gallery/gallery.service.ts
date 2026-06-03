import { 
  Injectable, 
  InternalServerErrorException, 
  NotFoundException, 
  BadRequestException,
  Logger
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateGalleryItemDto } from './gallery.dto';

@Injectable()
export class GalleryService {
  private readonly logger = new Logger(GalleryService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly cloudinaryService: CloudinaryService
  ) {}

  async findAll(page?: number, limit?: number) {
    let query = this.supabaseService
      .getClient()
      .from('gallery_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (page !== undefined && limit !== undefined && page > 0 && limit > 0) {
      const from = (page - 1) * limit;
      const to = page * limit - 1;
      query = query.range(from, to);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve gallery items: ${error.message}`);
    }
    return data || [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('gallery_items')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Gallery item with ID ${id} not found.`);
    }
    return data;
  }

  async uploadAndSave(dto: CreateGalleryItemDto, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required for gallery upload.');
    }

    // Step 1: Upload directly to Cloudinary
    const uploadResult = await this.cloudinaryService.uploadImage(file);

    // Step 2: Write metadata to Supabase
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('gallery_items')
      .insert({
        title: dto.title,
        category: dto.category,
        type: dto.type || 'photo',
        image_url: uploadResult.secure_url,
        cloudinary_public_id: uploadResult.public_id
      })
      .select()
      .single();

    if (error) {
      // In case metadata save fails, delete from Cloudinary to prevent orphans
      try {
        await this.cloudinaryService.deleteImage(uploadResult.public_id);
      } catch (delErr: any) {
        this.logger.error('Failed to clean up uploaded Cloudinary image on metadata failure', delErr.stack);
      }
      throw new InternalServerErrorException(`Failed to save gallery item metadata: ${error.message}`);
    }

    return data;
  }

  async remove(id: string) {
    // Step 1: Find item to retrieve public id
    const item = await this.findOne(id);

    // Step 2: Delete from Cloudinary if public id is present
    if (item.cloudinary_public_id) {
      try {
        await this.cloudinaryService.deleteImage(item.cloudinary_public_id);
      } catch (err: any) {
        this.logger.warn(`Cloudinary delete issue during record remove: ${err.message}. Proceeding with record delete.`);
      }
    }

    // Step 3: Delete from Supabase
    const { error } = await this.supabaseService
      .getAdminClient()
      .from('gallery_items')
      .delete()
      .eq('id', id);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete gallery item: ${error.message}`);
    }

    return { success: true };
  }
}
