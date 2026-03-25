import { Injectable } from '@nestjs/common';
import { User } from 'src/database/entities';
import { UserMapper } from '../../user/mappers/user.mapper';

@Injectable()
export class AuthMapper {
  constructor(private readonly userMapper: UserMapper) {}

  /**
   * Builds the response for a successful registration.
   */
  async toRegisterResponse(
    user: User,
    verificationToken: string,
  ): Promise<{ verificationToken: string; user: any }> {
    const userDetail = await this.userMapper.toUserDetail(
      user,
      [],
      null,
      [],
      [],
    );
    return {
      verificationToken,
      user: {
        success: true,
        data: userDetail,
      },
    };
  }

  /**
   * Builds the response for a successful login (no MFA required).
   */
  async toLoginResponse(user: User): Promise<{ user: any }> {
    const userDetail = await this.userMapper.toUserDetail(
      user,
      [],
      null,
      [],
      [],
    );
    return {
      user: {
        success: true,
        data: userDetail,
      },
    };
  }

  /**
   * Builds the response when MFA is required.
   */
  toMfaRequiredResponse(mfaToken: string): {
    requiresMfa: boolean;
    mfaToken: string;
  } {
    return {
      requiresMfa: true,
      mfaToken,
    };
  }

  /**
   * Builds the response after MFA verification.
   */
  async toMfaVerifiedResponse(
    user: User,
  ): Promise<{ sessionId: string; user: any }> {
    const userDetail = await this.userMapper.toUserDetail(
      user,
      [],
      null,
      [],
      [],
    );
    return {
      sessionId: '', // session token is set in cookie, not returned
      user: {
        success: true,
        data: userDetail,
      },
    };
  }
}
