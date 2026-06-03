import { 
  Body, 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete,
  UseGuards, 
  UseInterceptors, 
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  Req
} from '@nestjs/common';
import { FileSignatureValidator } from '../common/validators/file-signature.validator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards/auth.guard';
import { UpdateSettingsDto } from './settings.dto';
import { SettingsService } from './settings.service';
import { AuditService } from '../audit/audit.service';

@ApiTags('Settings')
@Controller()
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly auditService: AuditService,
  ) {}

  @Get('settings')
  @ApiOperation({ summary: 'Retrieve active studio profile settings (Public)' })
  @ApiResponse({ status: 200, description: 'Branding and contact details' })
  async getSettings() {
    return this.settingsService.getSettings();
  }

  @Put('admin/settings')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update studio profile configurations (Admin only)' })
  @ApiResponse({ status: 200, description: 'Settings successfully updated' })
  @ApiResponse({ status: 401, description: 'Unauthorized session' })
  async updateSettings(@Body() dto: UpdateSettingsDto, @Req() req: any) {
    const result = await this.settingsService.updateSettings(dto);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPDATE_SETTINGS', 'settings', result.id || 'settings', dto);
    return result;
  }

  @Post('admin/settings/logo')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload new brand transparency logo (Admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Logo image file (Max 10MB)' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Logo uploaded and updated successfully' })
  async uploadLogo(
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
    @Req() req: any
  ) {
    const result = await this.settingsService.uploadLogo(file);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPLOAD_LOGO', 'settings', result.id || 'settings', { filename: file.originalname });
    return result;
  }

  @Post('admin/settings/profile-photo')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload new owner avatar portrait photo (Admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Portrait image file (Max 10MB)' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Avatar uploaded and updated successfully' })
  async uploadProfilePhoto(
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
    @Req() req: any
  ) {
    const result = await this.settingsService.uploadProfilePhoto(file);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPLOAD_PROFILE_PHOTO', 'settings', result.id || 'settings', { filename: file.originalname });
    return result;
  }

  @Post('admin/settings/hero-image')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload new Home Page hero center image (Admin only)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Hero image file (Max 10MB)' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Hero image uploaded and updated successfully' })
  async uploadHeroImage(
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
    @Req() req: any
  ) {
    const result = await this.settingsService.uploadHeroImage(file);
    await this.auditService.log(req.user?.email || req.user?.id, 'UPLOAD_HERO_IMAGE', 'settings', result.id || 'settings', { filename: file.originalname });
    return result;
  }

  @Delete('admin/settings/hero-image')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete/Reset Home Page hero center image (Admin only)' })
  @ApiResponse({ status: 200, description: 'Hero image successfully reset to null' })
  async deleteHeroImage(@Req() req: any) {
    const result = await this.settingsService.deleteHeroImage();
    await this.auditService.log(req.user?.email || req.user?.id, 'DELETE_HERO_IMAGE', 'settings', result.id || 'settings', {});
    return result;
  }
}
