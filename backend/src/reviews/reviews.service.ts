import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreateReviewDto, UpdateReviewDto } from './reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findPublicApproved(page?: number, limit?: number) {
    let query = this.supabaseService
      .getClient()
      .from('reviews')
      .select('*')
      .eq('status', 'Approved')
      .order('created_at', { ascending: false });

    if (page !== undefined && limit !== undefined && page > 0 && limit > 0) {
      const from = (page - 1) * limit;
      const to = page * limit - 1;
      query = query.range(from, to);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve reviews: ${error.message}`);
    }
    return data || [];
  }

  async findAllAdmin(page?: number, limit?: number) {
    let query = this.supabaseService
      .getAdminClient()
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (page !== undefined && limit !== undefined && page > 0 && limit > 0) {
      const from = (page - 1) * limit;
      const to = page * limit - 1;
      query = query.range(from, to);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve reviews for admin: ${error.message}`);
    }
    return data || [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('reviews')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Review with ID ${id} not found.`);
    }
    return data;
  }

  async create(dto: CreateReviewDto) {
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('reviews')
      .insert({
        customer_name: dto.customer_name,
        rating: dto.rating,
        review: dto.review,
        event_type: dto.event_type,
        status: dto.status || 'Pending'
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to submit review: ${error.message}`);
    }
    return data;
  }

  async update(id: string, dto: UpdateReviewDto) {
    await this.findOne(id);

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('reviews')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to update review: ${error.message}`);
    }
    return data;
  }

  async remove(id: string) {
    await this.findOne(id);

    const { error } = await this.supabaseService
      .getAdminClient()
      .from('reviews')
      .delete()
      .eq('id', id);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete review: ${error.message}`);
    }

    return { success: true };
  }
}
