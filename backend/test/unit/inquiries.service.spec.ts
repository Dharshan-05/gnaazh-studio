import { Test, TestingModule } from '@nestjs/testing';
import { InquiriesService } from '../../src/inquiries/inquiries.service';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { ResendService } from '../../src/resend/resend.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('InquiriesService', () => {
  let service: InquiriesService;
  let mockSupabaseClient: any;
  let mockAdminClient: any;
  let queryBuilder: any;
  let mockResendService: any;
  let mockConfigService: any;

  beforeEach(async () => {
    queryBuilder = {
      select: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      neq: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      single: jest.fn(),
    };

    const thenMock = (onfulfilled: any) => {
      return Promise.resolve({ data: queryBuilder._mockData, error: queryBuilder._mockError }).then(onfulfilled);
    };
    queryBuilder.then = thenMock;

    mockSupabaseClient = {
      from: jest.fn().mockReturnValue(queryBuilder),
    };

    mockAdminClient = {
      from: jest.fn().mockReturnValue(queryBuilder),
    };

    mockResendService = {
      sendNotificationEmail: jest.fn().mockResolvedValue({ success: true }),
    };

    mockConfigService = {
      get: jest.fn().mockReturnValue('http://test-frontend.com'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InquiriesService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
            getAdminClient: () => mockAdminClient,
          },
        },
        {
          provide: ResendService,
          useValue: mockResendService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<InquiriesService>(InquiriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return inquiries for admin without pagination', async () => {
      const mockInquiries = [{ id: '1', name: 'Alice' }];
      queryBuilder._mockData = mockInquiries;
      queryBuilder._mockError = null;

      const result = await service.findAll();
      expect(result).toEqual(mockInquiries);
    });

    it('should support pagination range limits', async () => {
      const mockInquiries = [{ id: '1', name: 'Alice' }];
      queryBuilder._mockData = mockInquiries;
      queryBuilder._mockError = null;

      await service.findAll(3, 10);
      expect(queryBuilder.range).toHaveBeenCalledWith(20, 29);
    });
  });

  describe('create', () => {
    it('should save inquiry and trigger Resend email notification', async () => {
      const dto = { name: 'Alice', phone: '123', email: 'alice@test.com', event_type: 'Wedding', message: 'Test message' };
      const created = { id: 'i1', ...dto, status: 'New' };

      queryBuilder.insert.mockReturnValue(queryBuilder);
      queryBuilder.select.mockReturnValue(queryBuilder);
      queryBuilder.single.mockResolvedValue({ data: created, error: null });

      const result = await service.create(dto);
      expect(result).toEqual(created);
      expect(mockResendService.sendNotificationEmail).toHaveBeenCalled();
    });

    it('should still succeed even if Resend email dispatch fails (failsafe)', async () => {
      const dto = { name: 'Alice', phone: '123', email: 'alice@test.com', event_type: 'Wedding', message: 'Test message' };
      const created = { id: 'i1', ...dto, status: 'New' };

      queryBuilder.insert.mockReturnValue(queryBuilder);
      queryBuilder.select.mockReturnValue(queryBuilder);
      queryBuilder.single.mockResolvedValue({ data: created, error: null });
      mockResendService.sendNotificationEmail.mockRejectedValue(new Error('Resend fail'));

      const result = await service.create(dto);
      expect(result).toEqual(created);
      // Wait to ensure promise catch branch executes
      await new Promise(resolve => setTimeout(resolve, 10));
    });
  });
});
