import { ScopeType, SystemRole, User } from 'src/database/entities';
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RBACService } from 'src/modules/user/rbac.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AccountStatus, SecurityLevel } from 'src/common/enums/enums';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(SystemRole)
    private systemRoleRepo: Repository<SystemRole>,
    private rbacService: RBACService,
  ) {}

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.role'], // if role details needed
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async getUser(identifier: string): Promise<User> {
    let user;
    user = await this.userRepository.findOne({
      where: { email: identifier },
    });
    if (!user) {
      user = await this.userRepository.findOne({
        where: { username: identifier },
      });
    }
    return user;
  }
  async exists(email: string) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new BadRequestException('Email already in use');
    }
    const user = new User();
    user.email = createUserDto.email;
    user.username = createUserDto.username;
    // user.phoneNumberHash = createUserDto.phoneNumber;
    user.passwordHash = await bcrypt.hash(createUserDto.password, 12);

    user.accountStatus = AccountStatus.PENDING_VERIFICATION;
    user.securityLevel = SecurityLevel.STANDARD;
    user.lastPasswordChangeAt = new Date();
    user.emailVerified = false;

    user.passwordChangedAt = new Date();
    user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days
    const savedUser = await this.userRepository.save(user);
    // Assign default roles via RBAC
    await this.assignDefaultRolesToUser(savedUser.id, { type: ScopeType.GLOBAL });
    return savedUser;
  }

  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<User> {
    const user = await this.findOne(userId);

    // Update simple fields
    if (updateProfileDto.username) user.username = updateProfileDto.username;
    if (updateProfileDto.phoneNumber)
      user.phoneNumberHash = updateProfileDto.phoneNumber;

    // Handle password change
    if (updateProfileDto.newPassword) {
      if (!updateProfileDto.currentPassword) {
        throw new BadRequestException(
          'Current password is required to change password',
        );
      }
      const isValid = await user.validatePassword(
        updateProfileDto.currentPassword,
      );
      if (!isValid) {
        throw new ForbiddenException('Invalid current password');
      }
      user.passwordHash = await bcrypt.hash(updateProfileDto.newPassword, 12);
      user.passwordChangedAt = new Date();
      user.passwordVersion += 1;
    }

    return this.userRepository.save(user);
  }

  toSafeObject(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isActive: user.isActive,
      isEmailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      requiresMfa: user.mfaEnabled && user.mfaType,
    };
  }

  async getProfile(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['sessions'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toSafeObject(user);
  }

  async setAccountStatus(id: string, status: AccountStatus): Promise<User> {
    const user = await this.findOne(id);
    user.accountStatus = status;
    return this.userRepository.save(user);
  }

  private async handleFailedLogin(user: User): Promise<void> {
    const maxAttempts = 5;
    const lockDuration = 15 * 60 * 1000; // 15 minutes

    const updatedAttempts = user.failedLoginAttempts + 1;

    const updateData: any = {
      failedLoginAttempts: updatedAttempts,
    };

    if (updatedAttempts >= maxAttempts) {
      updateData.accountLockedUntil = new Date(Date.now() + lockDuration);
    }

    await this.userRepository.update(user.id, updateData);
  }

  async validateUser(user: User, deviceInfo: any) {
    // if (user.accountStatus !== AccountStatus.ACTIVE) {
    //   throw new UnauthorizedException(`Account is ${user.accountStatus}`);
    // }
    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.accountLockedUntil.getTime() - Date.now()) / (1000 * 60),
      );
      throw new UnauthorizedException(
        `Account is locked. Try again in ${minutesLeft} minutes.`,
      );
    }
    if (user.passwordExpiresAt && user.passwordExpiresAt < new Date()) {
      throw new UnauthorizedException(
        'Password has expired. Please reset your password.',
      );
    }
  }

  async assignDefaultRolesToUser(
    userId: string,
    scope: RbacScope,
    assignedBy?: string | null,
  ): Promise<void> {
    const defaultRoles = await this.systemRoleRepo.find({
      where: { isDefaultRole: true },
    });
    for (const role of defaultRoles) {
      await this.rbacService.assignRoleToUser(
        userId,
        role.roleCode,
        scope,
        assignedBy,
      );
    }
  }

  async mapToResponse(user: User) {
    const role = await this.rbacService.getUserRoles(user.id);
    const permissionsSet = await this.rbacService.getUserPermissions(user.id, {
      type: ScopeType.GLOBAL,
    });
    const permissions = Array.from(permissionsSet);
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isActive: user.isActive,
      isEmailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      requiresMfa: user.mfaEnabled && user.mfaType,
      role: role,
      permissions: permissions,
    };
  }
}
