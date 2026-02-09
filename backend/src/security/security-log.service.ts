// import { Injectable } from '@nestjs/common';
// // import { User } from 'src/database/entities/user.entity';

// @Injectable()
// export class SecurityLogService {
//   async logRegistration(
//     user: User,
//     ip: string,
//     userAgent: string,
//   ): Promise<void> {
//     console.log(
//       `User registered: ${user.email} from IP: ${ip} with agent: ${userAgent}`,
//     );
//   }

//   async logSuccessfulLogin(user: User, ip: string): Promise<void> {
//     console.log(`User logged in: ${user.email} from IP: ${ip}`);
//   }

//   async logFailedLogin(
//     email: string,
//     ip: string,
//     reason: string,
//   ): Promise<void> {
//     console.log(
//       `Failed login for email: ${email} from IP: ${ip}, reason: ${reason}`,
//     );
//   }

//   async logPasswordResetRequest(user: User, ip: string): Promise<void> {
//     console.log(
//       `Password reset requested for user: ${user.email} from IP: ${ip}`,
//     );
//   }

//   async logPasswordReset(user: User, ip: string): Promise<void> {
//     console.log(`Password reset for user: ${user.email} from IP: ${ip}`);
//   }

//   async logLogout(userId: string): Promise<void> {
//     console.log(`User logged out: ${userId}`);
//   }
// }
