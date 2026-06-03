import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class ResendService implements OnModuleInit {
  private readonly logger = new Logger(ResendService.name);
  private resend?: Resend;
  private notificationEmail!: string;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('resend.apiKey');
    this.notificationEmail = this.configService.get<string>('resend.notificationEmail') || 'owner@gnaazhstudio.com';

    if (apiKey) {
      this.resend = new Resend(apiKey);
      this.logger.log('Resend Service successfully initialized.');
    } else {
      this.logger.warn('Resend API key is missing. Inquiry notifications will be logged to console only.');
    }
  }

  async sendNotificationEmail(subject: string, htmlContent: string): Promise<{ success: boolean; id?: string; error?: any }> {
    if (!this.resend) {
      this.logger.log(`[EMAIL DISPATCH SKIPPED] Subject: "${subject}". Reason: RESEND_API_KEY is not configured.`);
      return { success: false, error: 'Resend API key is not configured.' };
    }

    try {
      const response = await this.resend.emails.send({
        from: 'Gnaazh Studio Alerts <alerts@gnaazhstudio.com>',
        to: this.notificationEmail,
        subject,
        html: htmlContent,
      });

      if (response.error) {
        this.logger.error('Resend email delivery error:', response.error);
        return { success: false, error: response.error };
      }

      this.logger.log(`Notification email successfully delivered to ${this.notificationEmail}. ID: ${response.data?.id}`);
      return { success: true, id: response.data?.id };
    } catch (err: any) {
      this.logger.error('Resend failed to execute email send:', err);
      return { success: false, error: err.message || err };
    }
  }
}
