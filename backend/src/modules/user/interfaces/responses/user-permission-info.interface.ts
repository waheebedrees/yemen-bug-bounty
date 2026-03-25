// src/common/interfaces/responses/user-permission-info.interface.ts

import { PermissionCode } from 'src/common/constants';

export interface UserPermissionInfo {
  // User identification
  userId: string;

  // Assigned roles
  roles: string[]; // Role codes

  // All permissions (flattened list)
  permissions: PermissionCode[];

  // Permission check methods (for frontend convenience)
  hasPermission: (permission: PermissionCode) => boolean;
  hasAnyPermission: (permissions: PermissionCode[]) => boolean;
  hasAllPermissions: (permissions: PermissionCode[]) => boolean;
  hasRole: (role: string) => boolean;

  // Permission map for quick lookups
  permissionMap?: Record<string, boolean>;

  // Scoped permissions (if needed)
  scopedPermissions?: {
    global: PermissionCode[];
    institution?: Record<string, PermissionCode[]>;
    program?: Record<string, PermissionCode[]>;
  };

  // Metadata
  // fetchedAt: string; // ISO timestamp
  // expiresAt?: string; // Optional cache expiry
}

// Alternative simplified version for API responses
export interface UserPermissionInfoResponse {
  userId: string;
  roles: string[];
  permissions: PermissionCode[];
  permissionMap: Record<string, boolean>;
  scopedPermissions?: {
    global: PermissionCode[];
    institution: Record<string, PermissionCode[]>;
    program: Record<string, PermissionCode[]>;
  };
}

// For frontend state management
export interface PermissionState {
  roles: string[];
  permissions: PermissionCode[];
  isLoading: boolean;
  lastUpdated: number | null;
  error?: string;
}
