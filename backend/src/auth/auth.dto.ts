import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'Admin email address', example: 'admin@gnaazhstudio.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Admin login password', example: 'securePassword123' })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password!: string;
}

export class LoginResponseDto {
  @ApiProperty({ description: 'Supabase JWT access token' })
  access_token!: string;

  @ApiProperty({ description: 'Expiration seconds' })
  expires_in!: number;

  @ApiProperty({ description: 'Logged in user email' })
  email!: string;
}
