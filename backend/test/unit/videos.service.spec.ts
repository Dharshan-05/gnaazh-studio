import { Test, TestingModule } from '@nestjs/testing';
import { VideosService } from '../../src/videos/videos.service';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('VideosService', () => {
  let service: VideosService;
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
        VideosService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
            getAdminClient: () => mockAdminClient,
          },
        },
      ],
    }).compile();

    service = module.get<VideosService>(VideosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sanitizeYoutubeUrl', () => {
    it('should correctly parse standard watch URL', () => {
      const url = 'https://www.youtube.com/watch?v=ysz5S6PUM-U';
      expect(service.sanitizeYoutubeUrl(url)).toBe('https://www.youtube.com/embed/ysz5S6PUM-U');
    });

    it('should correctly parse youtu.be URL', () => {
      const url = 'https://youtu.be/ysz5S6PUM-U';
      expect(service.sanitizeYoutubeUrl(url)).toBe('https://www.youtube.com/embed/ysz5S6PUM-U');
    });

    it('should correctly parse shorts URL', () => {
      const url = 'https://www.youtube.com/shorts/ysz5S6PUM-U';
      expect(service.sanitizeYoutubeUrl(url)).toBe('https://www.youtube.com/embed/ysz5S6PUM-U');
    });

    it('should leave already formatted embed URL alone', () => {
      const url = 'https://www.youtube.com/embed/ysz5S6PUM-U';
      expect(service.sanitizeYoutubeUrl(url)).toBe('https://www.youtube.com/embed/ysz5S6PUM-U');
    });

    it('should return original URL as fail-safe for invalid URLs', () => {
      const url = 'not-a-url';
      expect(service.sanitizeYoutubeUrl(url)).toBe('not-a-url');
    });
  });
});
