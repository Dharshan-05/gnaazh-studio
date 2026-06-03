import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService implements OnModuleInit {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const cloudName = this.configService.get<string>('cloudinary.cloudName');
    const apiKey = this.configService.get<string>('cloudinary.apiKey');
    const apiSecret = this.configService.get<string>('cloudinary.apiSecret');

    if (!cloudName || !apiKey || !apiSecret) {
      this.logger.warn('Cloudinary environment credentials are incomplete.');
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    this.logger.log('Cloudinary successfully configured.');
  }

  async uploadImage(file: Express.Multer.File, folder: string = 'gnaazh_gallery'): Promise<{ secure_url: string; public_id: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
        },
        (error, result) => {
          if (error) {
            this.logger.error('Cloudinary upload error:', error);
            reject(new Error(error.message || 'Failed to upload image to Cloudinary'));
          } else {
            resolve({
              secure_url: result!.secure_url,
              public_id: result!.public_id,
            });
          }
        },
      );
      uploadStream.end(file.buffer);
    });
  }

  async deleteImage(publicId: string): Promise<{ success: boolean; result: string }> {
    try {
      const response = await cloudinary.uploader.destroy(publicId);
      if (response.result !== 'ok' && response.result !== 'not found') {
        throw new Error(`Cloudinary delete response failed: ${response.result}`);
      }
      return { success: true, result: response.result };
    } catch (error: any) {
      this.logger.error('Cloudinary delete error:', error);
      throw new Error(error.message || 'Failed to delete image from Cloudinary');
    }
  }
}
