import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected internal server error occurred.';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();
      
      if (typeof responseBody === 'object' && responseBody !== null) {
        const msgVal = (responseBody as any).message;
        message = Array.isArray(msgVal) ? msgVal.join(', ') : (msgVal || exception.message);
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      // Log the real stack trace on the server for admin troubleshooting
      this.logger.error(
        `Unhandled Error at ${request.method} ${request.url}: ${exception.message}`,
        exception.stack,
      );
      
      const errMsg = exception.message.toLowerCase();
      // Mask raw Supabase/PostgreSQL/Cloudinary messages to client
      if (errMsg.includes('supabase') || errMsg.includes('postgres') || errMsg.includes('db') || errMsg.includes('connection') || errMsg.includes('query')) {
        message = 'Database transaction failed. Please try again later.';
      } else if (errMsg.includes('cloudinary') || errMsg.includes('upload') || errMsg.includes('multer') || errMsg.includes('stream')) {
        message = 'Failed to process media storage transaction.';
      } else {
        message = exception.message;
      }
    } else {
      this.logger.error(`Unknown Exception type caught at ${request.method} ${request.url}`, exception);
    }

    response.status(status).json({
      success: false,
      message,
    });
  }
}
