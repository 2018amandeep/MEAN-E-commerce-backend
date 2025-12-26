import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../database/entities/user.entity';

/**
 * Authentication Module
 * Configures JWT authentication, Passport strategies, and user management
 * Provides secure authentication infrastructure for the entire application
 */
@Module({
  imports: [
    // User entity for database operations
    TypeOrmModule.forFeature([User]),
    
    // Passport configuration for authentication strategies
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // JWT module with async configuration for environment variables
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: '24h', // Token expiration time
          issuer: 'ecommerce-api', // Token issuer
          audience: 'ecommerce-client', // Token audience
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy, // JWT authentication strategy
  ],
  exports: [
    AuthService,
    JwtStrategy,
    PassportModule, // Export for use in other modules
  ],
})
export class AuthModule {}