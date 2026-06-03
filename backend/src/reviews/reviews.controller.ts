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
import { CreateReviewDto, UpdateReviewDto } from './reviews.dto';
import { ReviewsService } from './reviews.service';
import { AuditService } from '../audit/audit.service';

import { Throttle } from '@nestjs/throttler';

@ApiTags('Reviews')
@Controller()
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly auditService: AuditService,
  ) {}

  @Get('reviews')
  @ApiOperation({ summary: 'Retrieve approved customer reviews (Public)' })
  @ApiResponse({ status: 200, description: 'List of approved reviews' })
  async getApprovedReviews(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.reviewsService.findPublicApproved(pageNum, limitNum);
  }

  @Post('reviews')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit a new customer review (Public)' })
  @ApiResponse({ status: 201, description: 'Review successfully submitted for moderation' })
  async submitPublicReview(@Body() dto: CreateReviewDto) {
    const publicDto = { ...dto, status: 'Pending' };
    return this.reviewsService.create(publicDto);
  }

  @Get('admin/reviews')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retrieve all customer reviews with moderation statuses (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of all reviews' })
  @ApiResponse({ status: 401, description: 'Unauthorized session' })
  async getAdminReviews(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.reviewsService.findAllAdmin(pageNum, limitNum);
  }

  @Post('admin/reviews')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new review with initial state (Admin only)' })
  @ApiResponse({ status: 201, description: 'Review successfully created' })
  async createReview(@Body() dto: CreateReviewDto, @Req() req: any) {
    const result = await this.reviewsService.create(dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'CREATE', 'review', result.id, { customer_name: dto.customer_name, status: dto.status });
    return result;
  }

  @Put('admin/reviews/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve, Reject or Modify a review (Admin only)' })
  @ApiResponse({ status: 200, description: 'Review successfully moderated/updated' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async updateReview(@Param('id') id: string, @Body() dto: UpdateReviewDto, @Req() req: any) {
    const result = await this.reviewsService.update(id, dto);
    const actionName = dto.status ? `MODERATE_${dto.status.toUpperCase()}` : 'UPDATE';
    await this.auditService.log(req.user?.email || req.user?.id, actionName, 'review', id, dto);
    return result;
  }

  @Delete('admin/reviews/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a customer review (Admin only)' })
  @ApiResponse({ status: 200, description: 'Review successfully deleted' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  async deleteReview(@Param('id') id: string, @Req() req: any) {
    const result = await this.reviewsService.remove(id);
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE', 'review', id, { result });
    return result;
  }
}
