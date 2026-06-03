import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const httpCtx = context.switchToHttp();
    const req = httpCtx.getRequest();
    
    // Skip formatting check endpoints or Swagger JSON config requests
    if (req.url.includes('/health') || req.url.includes('/api-json')) {
      return next.handle();
    }

    return next.handle().pipe(
      map((data) => {
        // If response is already formatted correctly, return it unchanged
        if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
          return data;
        }
        return {
          success: true,
          data,
        };
      }),
    );
  }
}
