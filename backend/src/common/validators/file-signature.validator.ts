import { FileValidator } from '@nestjs/common';
import * as path from 'path';

export interface FileSignatureValidatorOptions {
  allowedExtensions: string[];
  allowedMimeTypes: string[];
}

export class FileSignatureValidator extends FileValidator<FileSignatureValidatorOptions> {
  constructor(options: FileSignatureValidatorOptions) {
    super(options);
  }

  isValid(file: Express.Multer.File): boolean {
    if (!file || !file.buffer) {
      return false;
    }

    // 1. Validate File Extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!this.validationOptions.allowedExtensions.includes(ext)) {
      return false;
    }

    // 2. Validate MIME Type
    if (!this.validationOptions.allowedMimeTypes.includes(file.mimetype)) {
      return false;
    }

    // 3. Validate Actual Image Header (Magic Numbers / File Signatures)
    const buffer = file.buffer;
    if (buffer.length < 4) {
      return false;
    }

    const hex = buffer.toString('hex', 0, 4).toUpperCase();
    
    // Check common image signatures:
    // JPEG/JPG: FFD8FF
    // PNG: 89504E47
    // GIF: 474946
    // WEBP: 52494646 (RIFF header, Webp signature)
    const isJpeg = hex.startsWith('FFD8FF');
    const isPng = hex === '89504E47';
    const isGif = hex.startsWith('474946');
    const isWebp = hex === '52494646' && buffer.length >= 12 && buffer.toString('utf8', 8, 12) === 'WEBP';

    return isJpeg || isPng || isGif || isWebp;
  }

  buildErrorMessage(file: Express.Multer.File): string {
    return `Invalid file format or header signature check failed. Allowed extensions are: ${this.validationOptions.allowedExtensions.join(', ')}.`;
  }
}
