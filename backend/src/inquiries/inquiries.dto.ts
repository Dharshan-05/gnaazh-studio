import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateInquiryDto {
  @ApiProperty({ description: 'Name of the sender', example: 'Priya Sharma' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Phone number of the sender', example: '+91 98765 43210' })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({ description: 'Email address of the sender', example: 'priya@example.com' })
  @IsEmail({}, { message: 'Must be a valid email address' })
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Type of photography event', example: 'Wedding Photography' })
  @IsString()
  @IsNotEmpty()
  event_type!: string;

  @ApiPropertyOptional({ description: 'Name of the selected package', example: 'Wedding Photography' })
  @IsString()
  @IsOptional()
  package_name?: string;

  @ApiProperty({ description: 'Inquiry message', example: 'Hi, we are looking for a photographer for our wedding.' })
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiPropertyOptional({ description: 'Status of inquiry', example: 'New', enum: ['New', 'Contacted', 'Converted', 'Closed'] })
  @IsString()
  @IsOptional()
  @IsIn(['New', 'Contacted', 'Converted', 'Closed'])
  status?: string;
}

export class UpdateInquiryDto {
  @ApiPropertyOptional({ description: 'Name of the sender' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: 'Email address' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Type of event' })
  @IsString()
  @IsOptional()
  event_type?: string;

  @ApiPropertyOptional({ description: 'Name of package' })
  @IsString()
  @IsOptional()
  package_name?: string;

  @ApiPropertyOptional({ description: 'Message' })
  @IsString()
  @IsOptional()
  message?: string;

  @ApiPropertyOptional({ description: 'Status of inquiry', enum: ['New', 'Contacted', 'Converted', 'Closed'] })
  @IsString()
  @IsOptional()
  @IsIn(['New', 'Contacted', 'Converted', 'Closed'])
  status?: string;
}
