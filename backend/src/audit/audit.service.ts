import { Injectable, Logger } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  async log(adminId: string, action: string, entityType: string, entityId: string, details: any = {}) {
    try {
      const { error } = await this.supabaseService
        .getAdminClient()
        .from('admin_audit_logs')
        .insert({
          admin_id: adminId || 'unknown-admin',
          action,
          entity_type: entityType,
          entity_id: entityId,
          details
        });

      if (error) {
        this.logger.error(`Failed to insert audit log: ${error.message}`);
      }
    } catch (err: any) {
      this.logger.error(`Error writing audit log: ${err.message}`, err.stack);
    }
  }
}
