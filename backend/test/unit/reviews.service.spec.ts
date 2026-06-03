import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from '../../src/reviews/reviews.service';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let mockSupabaseClient: any;
  let mockAdminClient: any;
  let queryBuilder: any;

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

    // Make queryBuilder thenable to handle `await query`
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
            getAdminClient: () => mockAdminClient,
          },
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findPublicApproved', () => {
    it('should return approved reviews without pagination', async () => {
      const mockReviews = [{ id: '1', status: 'Approved' }];
      queryBuilder._mockData = mockReviews;
      queryBuilder._mockError = null;

      const result = await service.findPublicApproved();
      expect(result).toEqual(mockReviews);
      expect(queryBuilder.eq).toHaveBeenCalledWith('status', 'Approved');
    });

    it('should support pagination limits', async () => {
      const mockReviews = [{ id: '1', status: 'Approved' }];
      queryBuilder._mockData = mockReviews;
      queryBuilder._mockError = null;

      await service.findPublicApproved(2, 5);
      expect(queryBuilder.range).toHaveBeenCalledWith(5, 9);
    });
  });

  describe('create', () => {
    it('should create a review with Pending status by default', async () => {
      const dto = { customer_name: 'John', rating: 5, review: 'Good', event_type: 'Pre-wedding' };
      const created = { id: 'r1', ...dto, status: 'Pending' };

      queryBuilder.insert.mockReturnValue(queryBuilder);
      queryBuilder.select.mockReturnValue(queryBuilder);
      queryBuilder.single.mockResolvedValue({ data: created, error: null });

      const result = await service.create(dto);
      expect(result).toEqual(created);
    });
  });
});
