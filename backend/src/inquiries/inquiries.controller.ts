import { 
  Body, 
  Controller, 
  Delete, 
  Get, 
  Param, 
  Post, 
  Put, 
  UseGuards,
  Req,
  Query
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreateInquiryDto, UpdateInquiryDto } from './inquiries.dto';
import { InquiriesService } from './inquiries.service';
import { AuditService } from '../audit/audit.service';

import { Throttle } from '@nestjs/throttler';

@ApiTags('Inquiries')
@Controller()
export class InquiriesController {
  constructor(
    private readonly inquiriesService: InquiriesService,
    private readonly auditService: AuditService,
  ) {}

  @Post('inquiries')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit a new customer inquiry (Public)' })
  @ApiResponse({ status: 201, description: 'Inquiry successfully saved and notified' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createInquiry(@Body() dto: CreateInquiryDto) {
    return this.inquiriesService.create(dto);
  }

  @Get('admin/inquiries')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retrieve all customer inquiries (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of all submitted inquiries' })
  @ApiResponse({ status: 401, description: 'Unauthorized session' })
  async getInquiries(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.inquiriesService.findAll(pageNum, limitNum);
  }

  @Put('admin/inquiries/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update inquiry status or details (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inquiry successfully updated' })
  @ApiResponse({ status: 404, description: 'Inquiry not found' })
  async updateInquiry(@Param('id') id: string, @Body() dto: UpdateInquiryDto, @Req() req: any) {
    const result = await this.inquiriesService.update(id, dto);
    const actionName = dto.status ? `INQUIRY_STATUS_${dto.status.toUpperCase()}` : 'INQUIRY_UPDATE';
    await this.auditService.log(req.user?.email || req.user?.id, actionName, 'inquiry', id, dto);
    return result;
  }

  @Delete('admin/inquiries/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a customer inquiry (Admin only)' })
  @ApiResponse({ status: 200, description: 'Inquiry successfully deleted' })
  @ApiResponse({ status: 404, description: 'Inquiry not found' })
  async deleteInquiry(@Param('id') id: string, @Req() req: any) {
    const result = await this.inquiriesService.remove(id);
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE', 'inquiry', id, { result });
    return result;
  }
}
