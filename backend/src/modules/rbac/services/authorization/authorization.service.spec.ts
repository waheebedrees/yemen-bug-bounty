import { Test, TestingModule } from '@nestjs/testing';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  ForbiddenException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { AuthorizationService } from './authorization.service';
import { UserRoleService } from '../user-role/user-role.service';
import { RolePermissionService } from '../role-permission/role-permission.service';
import { UserPermissionService } from '../user-permission/user-permission.service';
import { SystemRoleService } from '../system-role/system-role.service';
import { PermissionService } from '../permission/permission.service';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import {
  Permission,
  SystemRole,
  UserRole,
  UserPermission,
  RolePermission,
} from 'src/database/entities';
import { ScopeType } from 'src/common/enums';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';

describe('AuthorizationService', () => {
  let service: AuthorizationService;
  let userRoleService: jest.Mocked<UserRoleService>;
  let rolePermissionService: jest.Mocked<RolePermissionService>;
  let userPermissionService: jest.Mocked<UserPermissionService>;
  let systemRoleService: jest.Mocked<SystemRoleService>;
  let permissionService: jest.Mocked<PermissionService>;
  let roleAllowedScopeService: jest.Mocked<RoleAllowedScopeService>;
  let cacheManager: { get: jest.Mock; set: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthorizationService,
        {
          provide: UserRoleService,
          useValue: {
            findMany: jest.fn(),
            getUserRoles: jest.fn(),
            getUsersByRole: jest.fn(),
            getPendingApprovals: jest.fn(),
            getPendingYemeniApprovals: jest.fn(),
            approveUserRole: jest.fn(),
            yemeniApproveUserRole: jest.fn(),
            findOneById: jest.fn(),
          },
        },
        {
          provide: RolePermissionService,
          useValue: {
            getPermissionsForRole: jest.fn(),
            roleHasPermission: jest.fn(),
            findMany: jest.fn(),
          },
        },
        {
          provide: UserPermissionService,
          useValue: {
            findOne: jest.fn(),
            findMany: jest.fn(),
          },
        },
        {
          provide: SystemRoleService,
          useValue: {
            getRoleById: jest.fn(),
            getAllRoles: jest.fn(),
          },
        },
        {
          provide: PermissionService,
          useValue: {
            getPermissionByCode: jest.fn(),
            getPermissionById: jest.fn(),
            getAllPermissions: jest.fn(),
          },
        },
        {
          provide: RoleAllowedScopeService,
          useValue: {
            getRolesByAllowedScope: jest.fn(),
          },
        },
        {
          provide: CACHE_MANAGER,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthorizationService>(AuthorizationService);
    userRoleService = module.get(UserRoleService);
    rolePermissionService = module.get(RolePermissionService);
    userPermissionService = module.get(UserPermissionService);
    systemRoleService = module.get(SystemRoleService);
    permissionService = module.get(PermissionService);
    roleAllowedScopeService = module.get(RoleAllowedScopeService);
    cacheManager = module.get(CACHE_MANAGER);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // --------------------------------------------------------------------------
  // authorize
  // --------------------------------------------------------------------------
  describe('authorize', () => {
    const userId = 'user-1';
    const permCode = 'test:perm';
    const scopeType = ScopeType.INSTITUTION;
    const scopeId = 'inst-1';

    it('should return false if permission not found', async () => {
      permissionService.getPermissionByCode.mockResolvedValue(null);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
      );
      expect(result).toEqual({
        allowed: false,
        reason: 'Permission not found',
      });
      expect(permissionService.getPermissionByCode).toHaveBeenCalledWith(
        permCode,
      );
    });

    it('should return cached result if available and not ignored', async () => {
      const cached = { allowed: true, reason: 'cached' };
      cacheManager.get.mockResolvedValue(cached);
      permissionService.getPermissionByCode.mockResolvedValue({
        id: 'p1',
      } as Permission);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
        { ignoreCache: false },
      );
      expect(result).toEqual(cached);
      expect(cacheManager.get).toHaveBeenCalledWith(
        `auth:${userId}:${permCode}:${scopeType}:${scopeId}`,
      );
      expect(userPermissionService.findOne).not.toHaveBeenCalled();
    });

    it('should return false if direct DENY exists', async () => {
      permissionService.getPermissionByCode.mockResolvedValue({
        id: 'p1',
      } as Permission);
      userPermissionService.findOne.mockResolvedValue({
        id: 'grant1',
        isAllow: false,
        isActive: true,
      } as UserPermission);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
      );
      expect(result).toEqual({
        allowed: false,
        reason: 'Explicitly denied by direct permission',
        source: { type: 'direct', id: 'grant1', permissionCode: permCode },
      });
      expect(cacheManager.set).toHaveBeenCalled();
    });

    it('should return true if direct ALLOW exists (highest precedence)', async () => {
      permissionService.getPermissionByCode.mockResolvedValue({
        id: 'p1',
      } as Permission);
      userPermissionService.findOne.mockResolvedValue(null);
      userPermissionService.findMany.mockResolvedValue([
        { id: 'allow1', precedence: 100, isAllow: true } as UserPermission,
        { id: 'allow2', precedence: 200, isAllow: true } as UserPermission,
      ]);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
      );
      expect(result).toEqual({
        allowed: true,
        reason: 'Allowed by direct permission',
        source: { type: 'direct', id: 'allow2', permissionCode: permCode },
      });
    });

    it('should return true if role has permission', async () => {
      permissionService.getPermissionByCode.mockResolvedValue({
        id: 'p1',
      } as Permission);
      userPermissionService.findOne.mockResolvedValue(null);
      userPermissionService.findMany.mockResolvedValue([]);
      userRoleService.findMany.mockResolvedValue([
        { roleId: 'r1' } as UserRole,
      ]);
      rolePermissionService.roleHasPermission.mockResolvedValue(true);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
      );
      expect(result).toEqual({
        allowed: true,
        reason: 'Allowed by role',
        source: { type: 'role', id: 'r1', permissionCode: permCode },
      });
    });

    it('should return false if no grant found', async () => {
      permissionService.getPermissionByCode.mockResolvedValue({
        id: 'p1',
      } as Permission);
      userPermissionService.findOne.mockResolvedValue(null);
      userPermissionService.findMany.mockResolvedValue([]);
      userRoleService.findMany.mockResolvedValue([]);
      const result = await service.authorize(
        userId,
        permCode,
        scopeType,
        scopeId,
      );
      expect(result).toEqual({
        allowed: false,
        reason: 'No granting permission found',
      });
    });
  });

  // --------------------------------------------------------------------------
  // authorizeBatch
  // --------------------------------------------------------------------------
  describe('authorizeBatch', () => {
    it('should return a map of results for each permission code', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });
      const results = await service.authorizeBatch(
        'user1',
        ['read', 'write'],
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(results).toEqual({
        read: { allowed: true },
        write: { allowed: false },
      });
      expect(service.authorize).toHaveBeenCalledTimes(2);
    });
  });

  // --------------------------------------------------------------------------
  // getUserEffectivePermissions
  // --------------------------------------------------------------------------
  describe('getUserEffectivePermissions', () => {
    const userId = 'user1';
    const scopeType = ScopeType.INSTITUTION;
    const scopeId = 'inst1';

    it('should combine role and direct permissions correctly', async () => {
      // Mock user roles
      userRoleService.findMany.mockResolvedValue([
        { roleId: 'r1', role: { roleCode: 'admin' } } as UserRole,
        { roleId: 'r2', role: { roleCode: 'reviewer' } } as UserRole,
      ]);

      // Mock permissions for each role
      rolePermissionService.getPermissionsForRole
        .mockResolvedValueOnce([
          { id: 'p1', permissionCode: 'read' } as Permission,
          { id: 'p2', permissionCode: 'write' } as Permission,
        ])
        .mockResolvedValueOnce([
          { id: 'p1', permissionCode: 'read' } as Permission,
          { id: 'p3', permissionCode: 'delete' } as Permission,
        ]);

      // Mock direct grants
      userPermissionService.findMany.mockResolvedValue([
        {
          permissionId: 'p2',
          isAllow: false,
          precedence: 100,
          expiresAt: null,
        } as UserPermission, // DENY
        {
          permissionId: 'p3',
          isAllow: true,
          precedence: 200,
          expiresAt: null,
        } as UserPermission, // ALLOW higher precedence than role
        {
          permissionId: 'p4',
          isAllow: true,
          precedence: 150,
          expiresAt: null,
        } as UserPermission, // ALLOW new permission
      ]);

      // Mock permission details for p4 (since it's not from roles)
      permissionService.getPermissionById.mockResolvedValue({
        id: 'p4',
        permissionCode: 'manage',
      } as Permission);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      // Expected:
      // p1: from roles (admin and reviewer) – allowed
      // p2: from roles but DENY – should be denied
      // p3: from reviewer and direct ALLOW (precedence 200 > role) – allowed
      // p4: only direct ALLOW – allowed
      expect(result).toHaveLength(4);

      const p1 = result.find((p) => p.permission.id === 'p1');
      expect(p1?.isAllowed).toBe(true);
      expect(p1?.grantedVia).toHaveLength(2);
      expect(p1?.grantedVia[0].type).toBe('role');
      expect(p1?.grantedVia[1].type).toBe('role');

      const p2 = result.find((p) => p.permission.id === 'p2');
      expect(p2?.isAllowed).toBe(false);
      expect(p2?.grantedVia).toHaveLength(1);
      expect(p2?.grantedVia[0].type).toBe('direct');
      expect(p2?.grantedVia[0].precedence).toBe(100);

      const p3 = result.find((p) => p.permission.id === 'p3');
      expect(p3?.isAllowed).toBe(true);
      expect(p3?.grantedVia).toHaveLength(2); // role + direct
      expect(p3?.grantedVia.some((g) => g.type === 'role')).toBe(true);
      expect(p3?.grantedVia.some((g) => g.type === 'direct')).toBe(true);

      const p4 = result.find((p) => p.permission.id === 'p4');
      expect(p4?.isAllowed).toBe(true);
      expect(p4?.grantedVia).toHaveLength(1);
      expect(p4?.grantedVia[0].type).toBe('direct');
    });

    it('should handle case with no roles', async () => {
      userRoleService.findMany.mockResolvedValue([]);
      userPermissionService.findMany.mockResolvedValue([
        {
          permissionId: 'p1',
          isAllow: true,
          precedence: 100,
        } as UserPermission,
      ]);
      permissionService.getPermissionById.mockResolvedValue({
        id: 'p1',
        permissionCode: 'read',
      } as Permission);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );
      expect(result).toHaveLength(1);
      expect(result[0].permission.id).toBe('p1');
      expect(result[0].isAllowed).toBe(true);
    });
  });

  // --------------------------------------------------------------------------
  // getUserRoles
  // --------------------------------------------------------------------------
  describe('getUserRoles', () => {
    it('should call userRoleService.getUserRoles with correct args', async () => {
      const mockResult = [{ id: 'ur1' }] as UserRole[];
      userRoleService.getUserRoles.mockResolvedValue(mockResult);
      const result = await service.getUserRoles(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
        true,
      );
      expect(userRoleService.getUserRoles).toHaveBeenCalledWith(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
        true,
      );
      expect(result).toBe(mockResult);
    });
  });

  // --------------------------------------------------------------------------
  // getUserDirectPermissions
  // --------------------------------------------------------------------------
  describe('getUserDirectPermissions', () => {
    it('should call userPermissionService.findMany with correct filter', async () => {
      const mockResult = [{ id: 'up1' }] as UserPermission[];
      userPermissionService.findMany.mockResolvedValue(mockResult);
      const result = await service.getUserDirectPermissions(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(userPermissionService.findMany).toHaveBeenCalledWith({
        userId: 'user1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst1',
        includeExpired: false,
        includeDeleted: false,
      });
      expect(result).toBe(mockResult);
    });
  });

  // --------------------------------------------------------------------------
  // userHasScopeType
  // --------------------------------------------------------------------------
  describe('userHasScopeType', () => {
    it('should return true if user has any role in the scope type', async () => {
      userRoleService.findMany.mockResolvedValue([{ id: 'ur1' }] as UserRole[]);
      const result = await service.userHasScopeType(
        'user1',
        ScopeType.INSTITUTION,
      );
      expect(result).toBe(true);
      expect(userRoleService.findMany).toHaveBeenCalledWith({
        userId: 'user1',
        scopeType: ScopeType.INSTITUTION,
        isActive: true,
        includeExpired: false,
        includeDeleted: false,
      });
    });

    it('should return false if no roles', async () => {
      userRoleService.findMany.mockResolvedValue([]);
      const result = await service.userHasScopeType(
        'user1',
        ScopeType.INSTITUTION,
      );
      expect(result).toBe(false);
    });
  });

  // --------------------------------------------------------------------------
  // getUserAccessibleScopes
  // --------------------------------------------------------------------------
  describe('getUserAccessibleScopes', () => {
    it('should return unique scope IDs for a specific scope type', async () => {
      userRoleService.findMany.mockResolvedValue([
        { scopeId: 's1' },
        { scopeId: 's2' },
        { scopeId: 's1' },
      ] as UserRole[]);
      const result = await service.getUserAccessibleScopes(
        'user1',
        ScopeType.INSTITUTION,
      );
      expect(result).toEqual(['s1', 's2']);
      expect(userRoleService.findMany).toHaveBeenCalledWith({
        userId: 'user1',
        scopeType: ScopeType.INSTITUTION,
        isActive: true,
        includeExpired: false,
        // includeDeleted is NOT passed
      });
    });

    it('should return all scopes if no scopeType provided', async () => {
      userRoleService.findMany.mockResolvedValue([
        { scopeId: 's1' },
        { scopeId: 's2' },
      ] as UserRole[]);
      const result = await service.getUserAccessibleScopes('user1');
      expect(result).toEqual(['s1', 's2']);
      expect(userRoleService.findMany).toHaveBeenCalledWith({
        userId: 'user1',
        isActive: true,
        includeExpired: false,
      });
    });
  });

  // --------------------------------------------------------------------------
  // validateScopeAccess
  // --------------------------------------------------------------------------
  describe('validateScopeAccess', () => {
    it('should pass if user has access', async () => {
      userRoleService.findMany.mockResolvedValue([{ id: 'ur1' }] as UserRole[]);
      await expect(
        service.validateScopeAccess('user1', ScopeType.INSTITUTION, 'inst1'),
      ).resolves.not.toThrow();
    });

    it('should throw UnauthorizedException if no access', async () => {
      userRoleService.findMany.mockResolvedValue([]);
      await expect(
        service.validateScopeAccess('user1', ScopeType.INSTITUTION, 'inst1'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  // --------------------------------------------------------------------------
  // canAssignRole
  // --------------------------------------------------------------------------
  describe('canAssignRole', () => {
    const granterId = 'granter';
    const targetRoleId = 'target';
    const scopeType = ScopeType.INSTITUTION;
    const scopeId = 'inst1';

    it('should return false if granter lacks role:assign', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: false });
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(false);
    });

    it('should return true if granter has role:assign-any', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true }) // role:assign
        .mockResolvedValueOnce({ allowed: true }); // role:assign-any
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(true);
    });

    it('should return false if target role not found', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });
      systemRoleService.getRoleById.mockResolvedValue(null);
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(false);
    });

    it('should return false if granter has no roles in scope', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });
      systemRoleService.getRoleById.mockResolvedValue({
        id: targetRoleId,
        precedenceLevel: 20,
      } as SystemRole);
      userRoleService.findMany.mockResolvedValue([]);
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(false);
    });

    it('should return false if granter highest precedence >= target precedence', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });
      systemRoleService.getRoleById.mockResolvedValue({
        id: targetRoleId,
        precedenceLevel: 10,
      } as SystemRole);
      userRoleService.findMany.mockResolvedValue([
        { roleId: 'r1' },
        { roleId: 'r2' },
      ] as UserRole[]);
      systemRoleService.getAllRoles.mockResolvedValue([
        { id: 'r1', precedenceLevel: 5 },
        { id: 'r2', precedenceLevel: 15 },
      ] as SystemRole[]);
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(true); // target 10 > granter highest 5 → can assign
    });

    it('should return true if granter highest precedence < target precedence', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });
      systemRoleService.getRoleById.mockResolvedValue({
        id: targetRoleId,
        precedenceLevel: 20,
      } as SystemRole);
      userRoleService.findMany.mockResolvedValue([
        { roleId: 'r1' },
      ] as UserRole[]);
      systemRoleService.getAllRoles.mockResolvedValue([
        { id: 'r1', precedenceLevel: 10 },
      ] as SystemRole[]);
      const result = await service.canAssignRole(
        granterId,
        targetRoleId,
        scopeType,
        scopeId,
      );
      expect(result).toBe(true);
    });
  });

  // --------------------------------------------------------------------------
  // getAssignableRoles
  // --------------------------------------------------------------------------
  describe('getAssignableRoles', () => {
    it('should filter roles based on canAssignRole', async () => {
      const allowedRoles = [
        {
          id: 'r1',
          roleCode: 'ADMIN',
          roleName: 'Admin',
          precedenceLevel: 10,
          isActive: true,
        },
        {
          id: 'r2',
          roleCode: 'MANAGER',
          roleName: 'Manager',
          precedenceLevel: 20,
          isActive: true,
        },
        {
          id: 'r3',
          roleCode: 'USER',
          roleName: 'User',
          precedenceLevel: 30,
          isActive: true,
        },
      ] as SystemRole[];
      roleAllowedScopeService.getRolesByAllowedScope.mockResolvedValue(
        allowedRoles,
      );
      jest
        .spyOn(service, 'canAssignRole')
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);
      const result = await service.getAssignableRoles(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(result).toEqual([allowedRoles[0], allowedRoles[2]]);
      expect(service.canAssignRole).toHaveBeenCalledTimes(3);
    });
  });

  // --------------------------------------------------------------------------
  // canGrantPermission
  // --------------------------------------------------------------------------
  describe('canGrantPermission', () => {
    it('should return true if granter has permission:grant', async () => {
      jest.spyOn(service, 'authorize').mockResolvedValueOnce({ allowed: true });
      const result = await service.canGrantPermission(
        'user1',
        'perm:code',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(result).toBe(true);
    });

    it('should return false if granter lacks permission:grant', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: false });
      const result = await service.canGrantPermission(
        'user1',
        'perm:code',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(result).toBe(false);
    });
  });

  // --------------------------------------------------------------------------
  // getGrantablePermissions
  // --------------------------------------------------------------------------
  describe('getGrantablePermissions', () => {
    it('should return all permissions if user has permission:grant-any', async () => {
      jest.spyOn(service, 'authorize').mockResolvedValueOnce({ allowed: true }); // permission:grant-any
      const allPerms = [{ id: 'p1' }, { id: 'p2' }] as Permission[];
      permissionService.getAllPermissions.mockResolvedValue(allPerms);
      const result = await service.getGrantablePermissions(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(result).toEqual(allPerms);
      expect(permissionService.getAllPermissions).toHaveBeenCalledWith({
        isActive: true,
      });
    });

    it('should return user’s own permissions otherwise', async () => {
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: false }); // no grant-any
      const effective = [
        { permission: { id: 'p1' }, isAllowed: true },
        { permission: { id: 'p2' }, isAllowed: false },
        { permission: { id: 'p3' }, isAllowed: true },
      ] as any;
      jest
        .spyOn(service, 'getUserEffectivePermissions')
        .mockResolvedValue(effective);
      const result = await service.getGrantablePermissions(
        'user1',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(result).toEqual([{ id: 'p1' }, { id: 'p3' }]);
    });
  });

  // --------------------------------------------------------------------------
  // getRolePermissions
  // --------------------------------------------------------------------------
  describe('getRolePermissions', () => {
    it('should call rolePermissionService.findMany with correct filter', async () => {
      const mockResult = [{ id: 'rp1' }] as RolePermission[];
      rolePermissionService.findMany.mockResolvedValue(mockResult);
      const result = await service.getRolePermissions(
        'role1',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(rolePermissionService.findMany).toHaveBeenCalledWith({
        roleId: 'role1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst1',
        includeExpired: false,
        includeInactive: false,
        includeDeleted: false,
      });
      expect(result).toBe(mockResult);
    });
  });

  // --------------------------------------------------------------------------
  // getUsersWithRole
  // --------------------------------------------------------------------------
  describe('getUsersWithRole', () => {
    it('should call userRoleService.getUsersByRole', async () => {
      const mockResult = [{ id: 'u1' }] as any;
      userRoleService.getUsersByRole.mockResolvedValue(mockResult);
      const result = await service.getUsersWithRole(
        'role1',
        ScopeType.INSTITUTION,
        'inst1',
        true,
      );
      expect(userRoleService.getUsersByRole).toHaveBeenCalledWith(
        'role1',
        ScopeType.INSTITUTION,
        'inst1',
        true,
      );
      expect(result).toBe(mockResult);
    });
  });

  // --------------------------------------------------------------------------
  // getRolesAllowedInScope
  // --------------------------------------------------------------------------
  describe('getRolesAllowedInScope', () => {
    it('should call roleAllowedScopeService.getRolesByAllowedScope', async () => {
      const mockResult = [{ id: 'r1' }] as SystemRole[];
      roleAllowedScopeService.getRolesByAllowedScope.mockResolvedValue(
        mockResult,
      );
      const result = await service.getRolesAllowedInScope(
        ScopeType.INSTITUTION,
      );
      expect(
        roleAllowedScopeService.getRolesByAllowedScope,
      ).toHaveBeenCalledWith(ScopeType.INSTITUTION);
      expect(result).toBe(mockResult);
    });
  });

  // --------------------------------------------------------------------------
  // Pending Approvals
  // --------------------------------------------------------------------------
  describe('getPendingRoleApprovals', () => {
    it('should filter pending approvals by authorization', async () => {
      const pending = [
        { id: 'a1', scopeType: ScopeType.INSTITUTION, scopeId: 'inst1' },
        { id: 'a2', scopeType: ScopeType.INSTITUTION, scopeId: 'inst2' },
        { id: 'a3', scopeType: ScopeType.PROGRAM, scopeId: 'prog1' },
      ] as UserRole[];
      userRoleService.getPendingApprovals.mockResolvedValue(pending);
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false })
        .mockResolvedValueOnce({ allowed: true });

      const result = await service.getPendingRoleApprovals(
        'approver',
        ScopeType.INSTITUTION,
      );
      expect(result).toEqual([pending[0], pending[2]]);
      expect(service.authorize).toHaveBeenCalledTimes(3);
    });
  });

  describe('getPendingYemeniApprovals', () => {
    it('should filter pending Yemeni approvals by authorization', async () => {
      const pending = [
        { id: 'a1', scopeType: ScopeType.INSTITUTION, scopeId: 'inst1' },
        { id: 'a2', scopeType: ScopeType.INSTITUTION, scopeId: 'inst2' },
      ] as UserRole[];
      userRoleService.getPendingYemeniApprovals.mockResolvedValue(pending);
      jest
        .spyOn(service, 'authorize')
        .mockResolvedValueOnce({ allowed: true })
        .mockResolvedValueOnce({ allowed: false });

      const result = await service.getPendingYemeniApprovals('approver');
      expect(result).toEqual([pending[0]]);
    });
  });

  // --------------------------------------------------------------------------
  // approveRoleAssignment
  // --------------------------------------------------------------------------
  describe('approveRoleAssignment', () => {
    it('should approve assignment if authorized', async () => {
      const assignment = {
        id: 'a1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst1',
        requiresApproval: true,
        approvedByUserId: null,
        isActive: false,
      } as UserRole; // cast as UserRole (only data fields)

      userRoleService.findOneById.mockResolvedValue(assignment);
      jest.spyOn(service, 'authorize').mockResolvedValueOnce({ allowed: true });

      const approved = {
        ...assignment,
        approvedByUserId: 'approver',
        approvedAt: new Date(),
        isActive: true,
      } as UserRole; // cast as UserRole

      userRoleService.approveUserRole.mockResolvedValue(approved);

      const result = await service.approveRoleAssignment(
        'a1',
        'approver',
        'notes',
      );

      expect(userRoleService.findOneById).toHaveBeenCalledWith('a1');
      expect(service.authorize).toHaveBeenCalledWith(
        'approver',
        'user-role:approve',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(userRoleService.approveUserRole).toHaveBeenCalledWith('a1', {
        approvedByUserId: 'approver',
        approvalNotes: 'notes',
      });
      expect(result).toBe(approved);
    });
  });

  // --------------------------------------------------------------------------
  // yemeniApproveRoleAssignment
  // --------------------------------------------------------------------------
  describe('yemeniApproveRoleAssignment', () => {
    it('should approve Yemeni if authorized', async () => {
      const assignment = {
        id: 'a1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst1',
        yemeniApprovalRequired: true,
        yemeniApprovedByUserId: null,
        isActive: false,
      } as UserRole;

      userRoleService.findOneById.mockResolvedValue(assignment);
      jest.spyOn(service, 'authorize').mockResolvedValueOnce({ allowed: true });

      const approved = {
        ...assignment,
        yemeniApprovedByUserId: 'yemeniApprover',
        yemeniApprovedAt: new Date(),
        isActive: true,
      } as UserRole;

      userRoleService.yemeniApproveUserRole.mockResolvedValue(approved);

      const result = await service.yemeniApproveRoleAssignment(
        'a1',
        'yemeniApprover',
      );

      expect(userRoleService.findOneById).toHaveBeenCalledWith('a1');
      expect(service.authorize).toHaveBeenCalledWith(
        'yemeniApprover',
        'user-role:yemeni-approve',
        ScopeType.INSTITUTION,
        'inst1',
      );
      expect(userRoleService.yemeniApproveUserRole).toHaveBeenCalledWith('a1', {
        yemeniApprovedByUserId: 'yemeniApprover',
      });
      expect(result).toBe(approved);
    });
  });

  // --------------------------------------------------------------------------
  // invalidateUserCache
  // --------------------------------------------------------------------------
  describe('invalidateUserCache', () => {
    it('should not throw', async () => {
      await expect(service.invalidateUserCache('user1')).resolves.not.toThrow();
      // No-op, so nothing to check
    });
  });
});
