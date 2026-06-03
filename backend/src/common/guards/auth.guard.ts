import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers['authorization'];

    if (!authorization) {
      throw new UnauthorizedException('Authorization header is missing.');
    }

    const parts = authorization.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('Invalid authorization header format. Use Bearer <token>.');
    }

    const token = parts[1];

    try {
      const { data: { user }, error } = await this.supabaseService.getClient().auth.getUser(token);

      if (error || !user) {
        throw new UnauthorizedException('Active session has expired or token is invalid.');
      }

      // Authenticate the client instance with the user's session for RLS compliance locally
      await this.supabaseService.getClient().auth.setSession({ access_token: token, refresh_token: '' });

      // Attach user object to the request context
      request.user = user;
      return true;
    } catch (err: any) {
      throw new UnauthorizedException(err.message || 'Authentication failed.');
    }
  }
}
