// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   UnauthorizedException,
//   ForbiddenException,
// } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
// import { TokenService } from 'src/auth/services/token.service';

// @Injectable()
// export class JwtAuthGuard implements CanActivate {
//   constructor(
//     private readonly reflector: Reflector,
//     private readonly tokenService: TokenService,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     // Check if route is public
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);

//     if (isPublic) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();

//     // Extract token from request
//     const token = this.tokenService.extractTokenFromRequest(request);

//     if (!token) {
//       throw new UnauthorizedException('No authentication token provided');
//     }

//     try {
//       // Validate token and get user
//       const user = await this.tokenService.validateToken(token);

//       // Attach user to request
//       request.user = user;

//       // Attach token payload
//       const payload = this.tokenService.decodeToken(token);
//       request.tokenPayload = payload;

//       return true;
//     } catch (error) {
//       if (error instanceof UnauthorizedException) {
//         throw error;
//       }

//       // Log unexpected errors
//       console.error('Authentication error:', error);
//       throw new UnauthorizedException('Authentication failed');
//     }
//   }
// }
