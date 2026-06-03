import { Injectable, InternalServerErrorException, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { ResendService } from '../resend/resend.service';
import { CreateInquiryDto, UpdateInquiryDto } from './inquiries.dto';

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger(InquiriesService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly resendService: ResendService,
    private readonly configService: ConfigService
  ) {}

  async findAll(page?: number, limit?: number) {
    let query = this.supabaseService
      .getAdminClient()
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (page !== undefined && limit !== undefined && page > 0 && limit > 0) {
      const from = (page - 1) * limit;
      const to = page * limit - 1;
      query = query.range(from, to);
    }

    const { data, error } = await query;

    if (error) {
      throw new InternalServerErrorException(`Failed to retrieve inquiries: ${error.message}`);
    }
    return data || [];
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('inquiries')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Inquiry with ID ${id} not found.`);
    }
    return data;
  }

  async create(dto: CreateInquiryDto) {
    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('inquiries')
      .insert({
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
        event_type: dto.event_type,
        package_name: dto.package_name || null,
        message: dto.message,
        status: dto.status || 'New'
      })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to save inquiry: ${error.message}`);
    }

    const frontendUrl = this.configService.get<string>('frontendUrl') || 'http://localhost:3000';
    // Trigger asynchronous Resend email notification
    const emailSubject = `✨ New Inquiry Received from ${dto.name} - ${dto.event_type}`;
    const emailHtmlContent = `
      <div style="background-color: #0b0f19; color: #f3f4f6; font-family: sans-serif; padding: 30px; border-radius: 12px; border: 1px solid #d4af37; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4af37; border-b: 1px solid #2d3748; padding-bottom: 15px; margin-top: 0; font-family: serif; letter-spacing: 1px; font-weight: 300; font-size: 24px;">
          Gnaazh Studio — New Booking Inquiry
        </h2>
        
        <p style="font-size: 14px; color: #a0aec0; margin-bottom: 25px;">
          You have received a new customer inquiry funnel submission. Below are the contact details and request message:
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
          <tbody>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #d4af37; width: 120px;">Customer Name:</td>
              <td style="padding: 8px 0; font-size: 14px; color: #f3f4f6;">${dto.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #d4af37;">Phone Number:</td>
              <td style="padding: 8px 0; font-size: 14px; color: #f3f4f6;">${dto.phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #d4af37;">Email Address:</td>
              <td style="padding: 8px 0; font-size: 14px; color: #f3f4f6;"><a href="mailto:${dto.email}" style="color: #d4af37; text-decoration: underline;">${dto.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #d4af37;">Event Category:</td>
              <td style="padding: 8px 0; font-size: 14px; color: #f3f4f6;">${dto.event_type}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #d4af37;">Select Package:</td>
              <td style="padding: 8px 0; font-size: 14px; color: #e2e8f0; font-weight: 500;">${dto.package_name || 'None Selected'}</td>
            </tr>
          </tbody>
        </table>
        
        <div style="background-color: #171d2b; padding: 20px; border-radius: 8px; border-left: 3px solid #d4af37; margin-bottom: 20px;">
          <h4 style="color: #d4af37; margin-top: 0; margin-bottom: 10px; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Message Details</h4>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1; margin: 0; white-space: pre-wrap;">${dto.message}</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; border-top: 1px solid #2d3748; padding-top: 20px;">
          <a href="${frontendUrl}/admin/inquiries" style="background-color: #d4af37; color: #0b0f19; text-decoration: none; padding: 12px 25px; border-radius: 6px; font-size: 14px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1); transition: background 0.3s;">
            Open Admin Dashboard
          </a>
        </div>
      </div>
    `;

    // Dispatch email async so it does not block the API response
    this.resendService.sendNotificationEmail(emailSubject, emailHtmlContent).catch(err => {
      this.logger.error('Inquiries email dispatch fail-safe caught error', err.stack);
    });

    return data;
  }

  async update(id: string, dto: UpdateInquiryDto) {
    await this.findOne(id);

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .from('inquiries')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Failed to update inquiry: ${error.message}`);
    }
    return data;
  }

  async remove(id: string) {
    await this.findOne(id);

    const { error } = await this.supabaseService
      .getAdminClient()
      .from('inquiries')
      .delete()
      .eq('id', id);

    if (error) {
      throw new InternalServerErrorException(`Failed to delete inquiry: ${error.message}`);
    }

    return { success: true };
  }
}
