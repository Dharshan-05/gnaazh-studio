import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreatePackageDto, UpdatePackageDto } from './packages.dto';

@Injectable()
export class PackagesService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('packages')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve packages: ${error.message}`);
    }
    return data || [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('packages')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Package with ID ${id} not found.`);
    }
    return data;
  }

  async create(dto: CreatePackageDto) {
    // Enforce single-featured business rule: strip from other rows if new package is featured
    if (dto.featured) {
      const { error: resetError } = await this.supabaseService
        .getAdminClient()
        .from('packages')
        .update({ featured: false })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (resetError) {
        throw new InternalServerErrorException(`Failed to reset existing featured packages: ${resetError.message}`);
      }
    }

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('packages')
      .insert(dto)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to create package: ${error.message}`);
    }
    return data;
  }

  async update(id: string, dto: UpdatePackageDto) {
    // Verify existence first
    await this.findOne(id);

    // Enforce single-featured business rule: strip from other rows if modified package is featured
    if (dto.featured) {
      const { error: resetError } = await this.supabaseService
        .getAdminClient()
        .from('packages')
        .update({ featured: false })
        .neq('id', id);

      if (resetError) {
        throw new InternalServerErrorException(`Failed to reset existing featured packages: ${resetError.message}`);
      }
    }

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('packages')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to update package: ${error.message}`);
    }
    return data;
  }

  async remove(id: string) {
    await this.findOne(id);

    const { error } = await this.supabaseService
      .getAdminClient()
      .from('packages')
      .delete()
      .eq('id', id);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete package: ${error.message}`);
    }
    return { success: true };
  }
}
