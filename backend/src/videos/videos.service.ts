import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateVideoDto, UpdateVideoDto } from './videos.dto';

@Injectable()
export class VideosService {
  constructor(private readonly supabaseService: SupabaseService) {}

  sanitizeYoutubeUrl(url: string): string {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      let videoId = '';

      if (parsed.hostname.includes('youtube.com')) {
        if (parsed.pathname === '/watch') {
          videoId = parsed.searchParams.get('v') || '';
        } else if (parsed.pathname.startsWith('/embed/')) {
          return url; // Already in embed format
        } else if (parsed.pathname.startsWith('/live/')) {
          videoId = parsed.pathname.split('/')[2] || '';
        } else if (parsed.pathname.startsWith('/shorts/')) {
          videoId = parsed.pathname.split('/')[2] || '';
        }
      } else if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1);
      }

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } catch (e) {
      // Fail-safe returns original string
    }
    return url;
  }

  async findAll(page?: number, limit?: number) {
    let query = this.supabaseService
      .getClient()
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false });

    if (page !== undefined && limit !== undefined && page > 0 && limit > 0) {
      const from = (page - 1) * limit;
      const to = page * limit - 1;
      query = query.range(from, to);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve videos: ${error.message}`);
    }
    return data || [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('videos')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Video with ID ${id} not found.`);
    }
    return data;
  }

  async create(dto: CreateVideoDto) {
    const sanitizedUrl = this.sanitizeYoutubeUrl(dto.video_url);

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('videos')
      .insert({
        title: dto.title,
        category: dto.category,
        video_url: sanitizedUrl,
        source_type: dto.source_type || 'url'
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to save video: ${error.message}`);
    }
    return data;
  }

  async update(id: string, dto: UpdateVideoDto) {
    await this.findOne(id);

    const updatePayload: any = { ...dto };
    if (dto.video_url) {
      updatePayload.video_url = this.sanitizeYoutubeUrl(dto.video_url);
    }

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('videos')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to update video: ${error.message}`);
    }
    return data;
  }

  async remove(id: string) {
    await this.findOne(id);

    const { error } = await this.supabaseService
      .getAdminClient()
      .from('videos')
      .delete()
      .eq('id', id);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete video: ${error.message}`);
    }

    return { success: true };
  }
}
