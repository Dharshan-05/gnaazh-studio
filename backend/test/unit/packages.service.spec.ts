import { Test, TestingModule } from '@nestjs/testing';
import { PackagesService } from '../../src/packages/packages.service';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('PackagesService', () => {
  let service: PackagesService;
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
      single: jest.fn().mockReturnThis(),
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
        PackagesService,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
            getAdminClient: () => mockAdminClient,
          },
        },
      ],
    }).compile();

    service = module.get<PackagesService>(PackagesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all packages', async () => {
      const mockPackages = [{ id: '1', name: 'Standard' }];
      queryBuilder._mockData = mockPackages;
      queryBuilder._mockError = null;

      const result = await service.findAll();
      expect(result).toEqual(mockPackages);
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('packages');
    });

    it('should throw InternalServerErrorException on database error', async () => {
      queryBuilder._mockData = null;
      queryBuilder._mockError = { message: 'DB Error' };

      await expect(service.findAll()).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('findOne', () => {
    it('should return a package by ID', async () => {
      const mockPackage = { id: '1', name: 'Standard' };
      queryBuilder._mockData = mockPackage;
      queryBuilder._mockError = null;

      const result = await service.findOne('1');
      expect(result).toEqual(mockPackage);
    });

    it('should throw NotFoundException if package is missing', async () => {
      queryBuilder._mockData = null;
      queryBuilder._mockError = { message: 'Not found' };

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new package', async () => {
      const dto = { name: 'New', price: '2,000', description: 'Desc', features: [], featured: false };
      const created = { id: '2', ...dto };
      queryBuilder._mockData = created;
      queryBuilder._mockError = null;

      const result = await service.create(dto);
      expect(result).toEqual(created);
    });

    it('should reset existing featured packages if new package is featured', async () => {
      const dto = { name: 'New Featured', price: '3,000', description: 'Desc', features: [], featured: true };
      const created = { id: '3', ...dto };
      
      queryBuilder._mockData = created;
      queryBuilder._mockError = null;

      const result = await service.create(dto);
      expect(result).toEqual(created);
      expect(queryBuilder.update).toHaveBeenCalledWith({ featured: false });
    });

    it('should throw InternalServerErrorException if reset featured fails', async () => {
      const dto = { name: 'New Featured', price: '3,000', description: 'Desc', features: [], featured: true };
      
      queryBuilder._mockData = null;
      queryBuilder._mockError = { message: 'Reset failed' };

      await expect(service.create(dto)).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('update', () => {
    it('should update a package', async () => {
      const dto = { price: '5,000' };
      const existing = { id: '1', name: 'Existing', price: '2,000', featured: false };
      const updated = { ...existing, ...dto };

      queryBuilder._mockData = existing;
      queryBuilder._mockError = null;

      // We expect findOne to succeed first
      const findResult = await service.findOne('1');
      expect(findResult).toEqual(existing);

      // Now set mock data for update
      queryBuilder._mockData = updated;
      const result = await service.update('1', dto);
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException if package to update does not exist', async () => {
      queryBuilder._mockData = null;
      queryBuilder._mockError = { message: 'Not found' };

      await expect(service.update('1', { price: '5,000' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a package', async () => {
      const existing = { id: '1', name: 'Existing' };
      
      queryBuilder._mockData = existing;
      queryBuilder._mockError = null;

      // findOne succeeds, then delete succeeds
      const result = await service.remove('1');
      expect(result).toEqual({ success: true });
    });

    it('should throw NotFoundException if package to delete does not exist', async () => {
      queryBuilder._mockData = null;
      queryBuilder._mockError = { message: 'Not found' };

      await expect(service.remove('1')).rejects.toThrow(NotFoundException);
    });
  });
});
