import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseService } from '../supabase/supabase.service';
import { ConfigService } from '@nestjs/config';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Backend service and dependencies status verification' })
  @ApiResponse({ status: 200, description: 'Service health report' })
  async getHealth() {
    let supabaseStatus = 'connected';
    try {
      const { error } = await this.supabaseService
        .getClient()
        .from('studio_settings')
        .select('id')
        .limit(1);

      if (error) {
        supabaseStatus = 'failed';
      }
    } catch (err) {
      supabaseStatus = 'failed';
    }

    const cloudName = this.configService.get<string>('cloudinary.cloudName');
    const apiKey = this.configService.get<string>('cloudinary.apiKey');
    const apiSecret = this.configService.get<string>('cloudinary.apiSecret');
    const cloudinaryStatus = (cloudName && apiKey && apiSecret) ? 'configured' : 'not_configured';

    const resendApiKey = this.configService.get<string>('resend.apiKey');
    const resendStatus = resendApiKey ? 'configured' : 'not_configured';

    return {
      status: 'ok',
      backend: 'running',
      timestamp: new Date().toISOString(),
      supabase: supabaseStatus,
      cloudinary: cloudinaryStatus,
      resend: resendStatus,
    };
  }
}
