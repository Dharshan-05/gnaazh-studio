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
import { CreateVideoDto, UpdateVideoDto } from './videos.dto';
import { VideosService } from './videos.service';
import { AuditService } from '../audit/audit.service';

@ApiTags('Videos')
@Controller()
export class VideosController {
  constructor(
    private readonly videosService: VideosService,
    private readonly auditService: AuditService,
  ) {}

  @Get('videos')
  @ApiOperation({ summary: 'Retrieve all cinematic videos' })
  @ApiResponse({ status: 200, description: 'List of portfolio videos' })
  async getVideos(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.videosService.findAll(pageNum, limitNum);
  }

  @Post('admin/videos')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new cinematic video reference (Admin only)' })
  @ApiResponse({ status: 201, description: 'Video successfully created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized session' })
  async createVideo(@Body() dto: CreateVideoDto, @Req() req: any) {
    const result = await this.videosService.create(dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'CREATE', 'video', result.id, { title: dto.title, category: dto.category });
    return result;
  }

  @Put('admin/videos/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing cinematic video details (Admin only)' })
  @ApiResponse({ status: 200, description: 'Video successfully updated' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async updateVideo(@Param('id') id: string, @Body() dto: UpdateVideoDto, @Req() req: any) {
    const result = await this.videosService.update(id, dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPDATE', 'video', id, dto);
    return result;
  }

  @Delete('admin/videos/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a cinematic video (Admin only)' })
  @ApiResponse({ status: 200, description: 'Video successfully deleted' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async deleteVideo(@Param('id') id: string, @Req() req: any) {
    const result = await this.videosService.remove(id);
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE', 'video', id, { result });
    return result;
  }
}
