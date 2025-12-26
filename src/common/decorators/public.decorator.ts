import { SetMetadata } from '@nestjs/common';

/**
 * Public Route Decorator
 * Marks routes as publicly accessible, bypassing JWT authentication
 * Used for endpoints like login, register, and public product listings
 */
export const Public = () => SetMetadata('isPublic', true);