import { Injectable, Logger, OnModuleInit, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client!: SupabaseClient;
  private adminClient?: SupabaseClient;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseAnonKey = this.configService.get<string>('supabase.anonKey');
    const supabaseServiceKey = this.configService.get<string>('supabase.serviceRoleKey');

    if (!supabaseUrl || !supabaseAnonKey) {
      this.logger.warn('Supabase URL or Anon Key is missing in configurations.');
    }

    this.client = createClient(supabaseUrl || '', supabaseAnonKey || '', {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    if (supabaseServiceKey) {
      this.adminClient = createClient(supabaseUrl || '', supabaseServiceKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      this.logger.log('Admin Supabase client successfully initialized.');
    } else {
      this.logger.warn('Supabase service role key is missing. Admin updates will be restricted.');
    }
  }

  getClient(): SupabaseClient {
    return this.client;
  }

  getAdminClient(): SupabaseClient {
    if (!this.adminClient) {
      throw new InternalServerErrorException(
        'SUPABASE_SERVICE_ROLE_KEY is missing in backend environment configurations. ' +
        'Server-side database operations require a valid service role key to bypass Row-Level Security.'
      );
    }
    return this.adminClient;
  }
}
