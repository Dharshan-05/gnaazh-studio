import { Injectable, Logger, OnModuleInit, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { MockDatabase, MockSupabaseClient } from './mock-supabase';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client!: any;
  private adminClient?: any;
  private isMockMode = false;
  private mockDatabase!: MockDatabase;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseAnonKey = this.configService.get<string>('supabase.anonKey');
    const supabaseServiceKey = this.configService.get<string>('supabase.serviceRoleKey');

    const isDummy = 
      !supabaseUrl || 
      supabaseUrl.includes('127.0.0.1') || 
      supabaseUrl.includes('localhost') || 
      supabaseUrl.includes('your_supabase_project_url_here');

    if (isDummy) {
      this.logger.warn('Using Local Mock Database (In-Memory) for Supabase client.');
      this.isMockMode = true;
      this.mockDatabase = new MockDatabase();
      this.client = new MockSupabaseClient(this.mockDatabase);
      this.adminClient = new MockSupabaseClient(this.mockDatabase);
      return;
    }

    try {
      this.client = createClient(supabaseUrl, supabaseAnonKey || '', {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });

      if (supabaseServiceKey) {
        this.adminClient = createClient(supabaseUrl, supabaseServiceKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        });
        this.logger.log('Admin Supabase client successfully initialized.');
      } else {
        this.logger.warn('Supabase service role key is missing. Admin updates will be restricted.');
      }
    } catch (err: any) {
      this.logger.warn(`Failed to initialize real Supabase client: ${err.message}. Falling back to Mock DB.`);
      this.isMockMode = true;
      this.mockDatabase = new MockDatabase();
      this.client = new MockSupabaseClient(this.mockDatabase);
      this.adminClient = new MockSupabaseClient(this.mockDatabase);
    }
  }

  getClient(): any {
    return this.client;
  }

  getAdminClient(): any {
    if (!this.adminClient) {
      throw new InternalServerErrorException(
        'SUPABASE_SERVICE_ROLE_KEY is missing in backend environment configurations. ' +
        'Server-side database operations require a valid service role key to bypass Row-Level Security.'
      );
    }
    return this.adminClient;
  }
}

