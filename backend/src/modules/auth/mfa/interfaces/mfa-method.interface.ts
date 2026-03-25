// src/auth/mfa/providers/mfa-provider.interface.ts

import { User } from 'src/database/entities';
import { UserMfaMethod } from 'src/database/entities/user/user-mfa-method.entity';

export type SetupResult =
  | { qrCode: string; secret: string } // TOTP
  | { phoneNumber: string } // SMS
  | { email: string } // Email
  | { backupCodes: string[] }; // Backup Codes

export type SetupResponse =
  | { qrCode: string } // TOTP response (without secret)
  | { phoneNumber: string }
  | { email: string }
  | { backupCodes: string[] };

export interface MfaSetupOptions {
  contact?: string; // Plaintext contact for setup (phone or email)
}

/**
 * Contract that every MFA provider must implement.
 */
export interface MfaProvider {
  /** Unique type identifier (e.g., 'totp', 'sms') */
  readonly type: string;

  /**
   * Start the setup process for this provider.
   * @param user - The user setting up MFA.
   * @param options - Optional partial method (e.g., with contact override).
   * @returns Data to be returned to the client (e.g., QR code, masked phone).
   */
  setup(user: User, options?: MfaSetupOptions): Promise<SetupResult>;

  /**
   * Complete setup by verifying the first code.
   * @param user - The user.
   * @param method - The method record (should be unverified at this point).
   * @param code - Code entered by the user.
   * @returns true if verification succeeds.
   */
  verifySetup(
    user: User,
    method: UserMfaMethod,
    code: string,
  ): Promise<boolean>;

  /**
   * Generate a challenge for an existing verified method (e.g., send an SMS/email OTP).
   * @param user - The user.
   * @param method - The verified method.
   * @param context - Optional context (e.g., sessionId to scope the challenge).
   */
  generateChallenge(
    user: User,
    method: UserMfaMethod,
    context?: any,
  ): Promise<void>;

  /**
   * Verify a challenge response.
   * @param user - The user.
   * @param method - The verified method.
   * @param code - Code entered by the user.
   * @param context - Same context used in generateChallenge.
   * @returns true if the code is valid.
   */
  verify(
    user: User,
    method: UserMfaMethod,
    code: string,
    context?: any,
  ): Promise<boolean>;
}
