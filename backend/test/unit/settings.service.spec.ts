import { Test, TestingModule } from '@nestjs/testing';
import { SettingsService } from '../../src/settings/settings.service';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { CloudinaryService } from '../../src/cloudinary/cloudinary.service';
import { NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';

describe('SettingsService', () => {
  let service: SettingsService;
  let mockSupabaseClient: any;
  let mockAdminClient: any;
  let queryBuilder: any;
  let mockCloudinaryService: any;

  beforeEach(async () => {
    queryBuilder = {
      select: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      single: jest.fn(),
    };

    mockSupabaseClient = {
      from: jest.fn().mockReturnValue(queryBuilder),
    };

    mockAdminClient = {
      from: jest.fn().mockReturnValue(queryBuilder),
    };

    mockCloudinaryService = {
      uploadImage: jest.fn().mockResolvedValue({
        secure_url: 'https://new-logo.png',
        public_id: 'new_logo_id',
      }),
      deleteImage: jest.fn().mockResolvedValue({ result: 'ok' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SettingsService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
            getAdminClient: () => mockAdminClient,
          },
        },
        {
          provide: CloudinaryService,
          useValue: mockCloudinaryService,
        },
      ],
    }).compile();

    service = module.get<SettingsService>(SettingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSettings', () => {
    it('should return studio settings', async () => {
      const mockSettings = { id: 's1', business_hours: '9-5' };
      queryBuilder.single.mockResolvedValue({ data: mockSettings, error: null });

      const result = await service.getSettings();
      expect(result).toEqual(mockSettings);
    });

    it('should throw NotFoundException if settings is missing', async () => {
      queryBuilder.single.mockResolvedValue({ data: null, error: null });

      await expect(service.getSettings()).rejects.toThrow(NotFoundException);
    });
  });

  describe('uploadLogo', () => {
    it('should throw BadRequestException if no file is provided', async () => {
      await expect(service.uploadLogo(null as any)).rejects.toThrow(BadRequestException);
    });

    it('should upload new logo and delete old logo from Cloudinary', async () => {
      const current = { id: 's1', logo_public_id: 'old_logo_id' };
      const updated = { id: 's1', logo_url: 'https://new-logo.png', logo_public_id: 'new_logo_id' };

      // getSettings mock
      queryBuilder.single.mockResolvedValueOnce({ data: current, error: null });
      // update mock
      queryBuilder.update.mockReturnValue(queryBuilder);
      queryBuilder.eq.mockReturnValue(queryBuilder);
      queryBuilder.select.mockReturnValue(queryBuilder);
      queryBuilder.single.mockResolvedValueOnce({ data: updated, error: null });

      const mockFile = { buffer: Buffer.from('') } as Express.Multer.File;
      const result = await service.uploadLogo(mockFile);

      expect(result).toEqual(updated);
      expect(mockCloudinaryService.uploadImage).toHaveBeenCalledWith(mockFile);
      expect(mockCloudinaryService.deleteImage).toHaveBeenCalledWith('old_logo_id');
    });

    it('should trigger rollback delete if database update fails during upload', async () => {
      const current = { id: 's1', logo_public_id: 'old_logo_id' };

      // getSettings mock
      queryBuilder.single.mockResolvedValueOnce({ data: current, error: null });
      // update mock fails
      queryBuilder.update.mockReturnValue(queryBuilder);
      queryBuilder.eq.mockReturnValue(queryBuilder);
      queryBuilder.select.mockReturnValue(queryBuilder);
      queryBuilder.single.mockResolvedValueOnce({ data: null, error: { message: 'Insert failed' } });

      const mockFile = { buffer: Buffer.from('') } as Express.Multer.File;
      await expect(service.uploadLogo(mockFile)).rejects.toThrow(InternalServerErrorException);
      expect(mockCloudinaryService.deleteImage).toHaveBeenCalledWith('new_logo_id');
    });
  });
});
