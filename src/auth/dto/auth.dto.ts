import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object for user registration
 * Validates email format and password strength requirements
 */
export class RegisterDto {
  @ApiProperty({ 
    example: 'user@example.com',
    description: 'User email address (must be unique)'
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({ 
    example: 'SecurePass123',
    description: 'Password (minimum 6 characters)',
    minLength: 6,
    maxLength: 50
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(50, { message: 'Password cannot exceed 50 characters' })
  password: string;
}

/**
 * Data Transfer Object for user login
 * Validates email and password for authentication
 */
export class LoginDto {
  @ApiProperty({ 
    example: 'user@example.com',
    description: 'User email address'
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({ 
    example: 'SecurePass123',
    description: 'User password'
  })
  @IsString()
  password: string;
}