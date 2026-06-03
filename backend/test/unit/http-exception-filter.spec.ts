import { Test, TestingModule } from '@nestjs/testing';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';
import { HttpException, HttpStatus, ArgumentsHost } from '@nestjs/common';
import { Response, Request } from 'express';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HttpExceptionFilter],
    }).compile();

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter);

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockRequest = {
      url: '/test-route',
      method: 'GET',
    };

    mockHost = {
      switchToHttp: () => ({
        getResponse: () => mockResponse as Response,
        getRequest: () => mockRequest as Request,
      }),
    };
  });

  it('should be defined', () => {
    expect(filter).toBeDefined();
  });

  it('should catch HttpException and return standard response payload', () => {
    const message = 'Invalid packages payload';
    const exception = new HttpException(message, HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      message: message,
    });
  });

  it('should format array validation errors into unified string', () => {
    const errorBody = { message: ['name is required', 'price must be a string'] };
    const exception = new HttpException(errorBody, HttpStatus.UNPROCESSABLE_ENTITY);

    filter.catch(exception, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNPROCESSABLE_ENTITY);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'name is required, price must be a string',
    });
  });

  it('should catch database-related generic error and mask it to client', () => {
    const error = new Error('Supabase database connection failed connection reset');

    filter.catch(error, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'Database transaction failed. Please try again later.',
    });
  });

  it('should catch media/cloudinary related error and mask it to client', () => {
    const error = new Error('Cloudinary media upload failed timeout stream error');

    filter.catch(error, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      message: 'Failed to process media storage transaction.',
    });
  });

  it('should return raw error message for non-db/non-media generic errors', () => {
    const errorMessage = 'Something else went wrong';
    const error = new Error(errorMessage);

    filter.catch(error, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mockResponse.json).toHaveBeenCalledWith({
      success: false,
      message: errorMessage,
    });
  });
});
