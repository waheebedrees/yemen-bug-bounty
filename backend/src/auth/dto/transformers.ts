import { plainToClass } from 'class-transformer';
import { User } from 'src/database/entities';
import { UserResponseDto } from './user.response.dto';
export class UserTransformer {
  static toResponseDto(user: User): UserResponseDto {
    return plainToClass(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  static toSafeObject(user: User): any {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
    };
  }
}
