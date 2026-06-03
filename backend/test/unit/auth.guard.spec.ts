import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../../src/common/guards/auth.guard';
import { SupabaseService } from '../../src/supabase/supabase.service';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let supabaseService: any;
  let mockSupabaseClient: any;

  beforeEach(async () => {
    mockSupabaseClient = {
      auth: {
        getUser: jest.fn(),
        setSession: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: SupabaseService,
          useValue: {
            getClient: () => mockSupabaseClient,
          },
        },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
    supabaseService = module.get<SupabaseService>(SupabaseService);
  });

  const createMockContext = (authHeader?: string): ExecutionContext => {
    const request = {
      headers: {
        authorization: authHeader,
      },
    } as any;

    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as any;
  };

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should throw UnauthorizedException if authorization header is missing', async () => {
    const context = createMockContext();
    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Authorization header is missing.'),
    );
  });

  it('should throw UnauthorizedException if header is not Bearer', async () => {
    const context = createMockContext('Basic dGVzdDp0ZXN0');
    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid authorization header format. Use Bearer <token>.'),
    );
  });

  it('should throw UnauthorizedException if token is invalid or expired', async () => {
    const context = createMockContext('Bearer invalid_token');
    mockSupabaseClient.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: new Error('Invalid token'),
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Active session has expired or token is invalid.'),
    );
  });

  it('should authorize the request and attach user if token is valid', async () => {
    const context = createMockContext('Bearer valid_token');
    const mockUser = { id: 'user_123', email: 'test@example.com' };
    
    mockSupabaseClient.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });
    mockSupabaseClient.auth.setSession.mockResolvedValue({ data: {}, error: null });

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
    
    const request = context.switchToHttp().getRequest();
    expect(request.user).toEqual(mockUser);
    expect(mockSupabaseClient.auth.setSession).toHaveBeenCalledWith({
      access_token: 'valid_token',
      refresh_token: '',
    });
  });
});
