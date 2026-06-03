import { 
  Body, 
  Controller, 
  Delete, 
  Get, 
  Param, 
  Post, 
  UseGuards, 
  UseInterceptors, 
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  Req,
  Query
} from '@nestjs/common';
import { FileSignatureValidator } from '../common/validators/file-signature.validator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreateGalleryItemDto, GalleryUploadResponseDto } from './gallery.dto';
import { GalleryService } from './gallery.service';
import { AuditService } from '../audit/audit.service';

@ApiTags('Gallery')
@Controller()
export class GalleryController {
  constructor(
    private readonly galleryService: GalleryService,
    private readonly auditService: AuditService,
  ) {}

  @Get('gallery')
  @ApiOperation({ summary: 'Retrieve all portfolio gallery items' })
  @ApiResponse({ status: 200, description: 'List of portfolio items' })
  async getGallery(@Query('page') page?: string, @Query('limit') limit?: string) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.galleryService.findAll(pageNum, limitNum);
  }

  @Post('admin/gallery/upload')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a portfolio image to Cloudinary and save metadata to Supabase (Admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'title', 'category'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Image file (Max 10MB)' },
        title: { type: 'string', example: 'Bride candid close-up' },
        category: { type: 'string', example: 'Wedding Photography' },
        type: { type: 'string', example: 'photo', default: 'photo' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Image uploaded and saved successfully', type: GalleryUploadResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error or file size/type mismatch' })
  @ApiResponse({ status: 401, description: 'Unauthorized session' })
  async uploadGalleryItem(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024, message: 'Image size must be less than 10MB' }),
          new FileSignatureValidator({
            allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
            allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
          }),
        ],
      }),
    ) file: Express.Multer.File,
    @Body() dto: CreateGalleryItemDto,
    @Req() req: any
  ) {
    const result = await this.galleryService.uploadAndSave(dto, file);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPLOAD', 'gallery_item', result.id, { title: dto.title, category: dto.category });
    return result;
  }

  @Delete('admin/gallery/:id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a portfolio gallery item (Admin only)' })
  @ApiResponse({ status: 200, description: 'Gallery item deleted' })
  @ApiResponse({ status: 404, description: 'Gallery item not found' })
  async deleteGalleryItem(@Param('id') id: string, @Req() req: any) {
    const result = await this.galleryService.remove(id);
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE', 'gallery_item', id, { result });
    return result;
  }
}
