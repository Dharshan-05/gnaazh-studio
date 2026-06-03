import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ description: 'Name of the customer', example: 'Priya & Rahul' })
  @IsString()
  @IsNotEmpty()
  customer_name!: string;

  @ApiProperty({ description: 'Review rating score (1 to 5)', example: 5, minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiProperty({ description: 'Review comment text', example: 'Amazing photography service!' })
  @IsString()
  @IsNotEmpty()
  review!: string;

  @ApiProperty({ description: 'Type of event', example: 'Wedding Photography' })
  @IsString()
  @IsNotEmpty()
  event_type!: string;

  @ApiPropertyOptional({ description: 'Approval status of the review', example: 'Pending', enum: ['Approved', 'Pending', 'Rejected'] })
  @IsString()
  @IsOptional()
  @IsIn(['Approved', 'Pending', 'Rejected'])
  status?: string;
}

export class UpdateReviewDto {
  @ApiPropertyOptional({ description: 'Name of the customer' })
  @IsString()
  @IsOptional()
  customer_name?: string;

  @ApiPropertyOptional({ description: 'Review rating score (1 to 5)', minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  @ApiPropertyOptional({ description: 'Review comment text' })
  @IsString()
  @IsOptional()
  review?: string;

  @ApiPropertyOptional({ description: 'Type of event' })
  @IsString()
  @IsOptional()
  event_type?: string;

  @ApiPropertyOptional({ description: 'Approval status', enum: ['Approved', 'Pending', 'Rejected'] })
  @IsString()
  @IsOptional()
  @IsIn(['Approved', 'Pending', 'Rejected'])
  status?: string;
}
