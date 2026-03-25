// src/common/interfaces/responses/user-list-item.interface.ts

import {
  AccountStatus,
  SecurityLevel,
  YemeniVerificationLevel,
} from 'src/common/enums';

export interface UserListItem {
  // Core identification
  id: string;
  username: string;
  email: string; // masked email

  // Profile
  profileImageUrl?: string | null;
  fullName?: string; // optional full name if available

  // Location
  countryCode: string;
  governorate?: string | null;
  city?: string | null;

  // Yemeni verification
  yemeniVerified: boolean;
  yemeniVerificationLevel: YemeniVerificationLevel;

  // Account status
  accountStatus: AccountStatus;
  securityLevel: SecurityLevel;

  // Statistics
  reputationScore: number;
  reportsSubmitted: number;
  reportsAccepted: number;
  totalBountyEarned: number | string;

  // Dates
  createdAt: string; // ISO date
  lastLoginAt?: string | null; // ISO date
  lastSeenAt?: string | null; // ISO date

  // Roles and permissions (simplified for list view)
  role: string[]; // Primary roles (first few)
  permissionsCount: number; // Count of permissions (not full list)

  // Derived status flags (FIX: Added these required properties)
  isActive: boolean; // Derived from accountStatus === 'ACTIVE'
  isVerified: boolean; // Derived from yemeniVerified
  hasMfaEnabled: boolean; // From user.mfaEnabled

  // Additional metadata for filtering/sorting
  riskScore?: number;
  failedLoginAttempts?: number;
  accountLockedUntil?: string | null;
}
