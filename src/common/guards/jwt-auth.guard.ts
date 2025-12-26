import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

/**
 * JWT Authentication Guard
 * Protects routes by validating JWT tokens in Authorization header
 * Integrates with Passport JWT strategy for seamless authentication
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Determines if the current request should be authenticated
   * Checks for public route metadata to allow unauthenticated access
   * @param context - Execution context containing request information
   * @returns Boolean indicating if authentication is required
   */
  canActivate(context: ExecutionContext) {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true; // Allow access to public routes
    }

    // Proceed with JWT authentication for protected routes
    return super.canActivate(context);
  }
}