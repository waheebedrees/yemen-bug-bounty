import { Test, TestingModule } from '@nestjs/testing';
import { UserPermissionService } from './user-permission.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UserRoleService } from '../user-role/user-role.service';
import {
  Permission,
  UserPermission,
  UserRole,
  RolePermission,
} from 'src/database/entities';
import { RolePermissionService } from '../role-permission/role-permission.service';
import { GrantUserPermissionDto, UserPermissionFilterDto } from '../../dto/dto';
import { IsNull, Repository } from 'typeorm';

// Mock IsNull function to return a predictable value for assertions
jest.mock('typeorm', () => ({
  ...jest.requireActual('typeorm'),
  IsNull: jest.fn().mockReturnValue('IS_NULL_MOCK'),
  In: jest.fn().mockImplementation((args) => args),
}));

describe('UserPermissionService', () => {
  let service: UserPermissionService;
  let userPermissionRepo: Repository<UserPermission>;
  let permissionRepo: Repository<Permission>;
  let userRoleRepo: Repository<UserRole>;
  let rolePermissionRepo: Repository<RolePermission>;
  let authService: AuthorizationService;
  let userRoleService: UserRoleService;
  let rolePermissionService: RolePermissionService;

  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoinAndSelect: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getCount: jest.fn(),
    getOne: jest.fn(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    execute: jest.fn(),
    setParameters: jest.fn().mockReturnThis(),
  };

  const mockUserPermissionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    softDelete: jest.fn(),
    remove: jest.fn(),
    find: jest.fn(),
  };

  const mockPermissionRepo = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockUserRoleRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  const mockRolePermissionRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  const mockAuthService = {
    authorize: jest.fn(),
  };

  const mockUserRoleService = {
    findMany: jest.fn(),
  };

  const mockRolePermissionService = {
    getPermissionsForRole: jest.fn(),
    roleHasPermission: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserPermissionService,
        {
          provide: getRepositoryToken(UserPermission),
          useValue: mockUserPermissionRepo,
        },
        {
          provide: getRepositoryToken(Permission),
          useValue: mockPermissionRepo,
        },
        {
          provide: getRepositoryToken(UserRole),
          useValue: mockUserRoleRepo,
        },
        {
          provide: getRepositoryToken(RolePermission),
          useValue: mockRolePermissionRepo,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthService,
        },
        {
          provide: UserRoleService,
          useValue: mockUserRoleService,
        },
        {
          provide: RolePermissionService,
          useValue: mockRolePermissionService,
        },
      ],
    }).compile();

    service = module.get<UserPermissionService>(UserPermissionService);
    userPermissionRepo = module.get<Repository<UserPermission>>(
      getRepositoryToken(UserPermission),
    );
    permissionRepo = module.get<Repository<Permission>>(
      getRepositoryToken(Permission),
    );
    userRoleRepo = module.get<Repository<UserRole>>(
      getRepositoryToken(UserRole),
    );
    rolePermissionRepo = module.get<Repository<RolePermission>>(
      getRepositoryToken(RolePermission),
    );
    authService = module.get<AuthorizationService>(AuthorizationService);
    userRoleService = module.get<UserRoleService>(UserRoleService);
    rolePermissionService = module.get<RolePermissionService>(
      RolePermissionService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('grantPermissionToUser', () => {
    const dto: GrantUserPermissionDto = {
      userId: 'user-1',
      permissionId: 'perm-1',
      scopeType: ScopeType.INSTITUTION,
      scopeId: 'inst-1',
      isAllow: true,
      precedence: 200,
    };
    const grantedByUserId = 'granter-1';

    it('should grant permission successfully', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'perm-1',
        isActive: true,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      const created = { id: 'up-1', ...dto };
      mockUserPermissionRepo.create.mockReturnValue(created);
      mockUserPermissionRepo.save.mockResolvedValue(created);

      const result = await service.grantPermissionToUser(dto, grantedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        grantedByUserId,
        'user-permission:grant',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'perm-1', isActive: true },
      });
      expect(mockUserPermissionRepo.findOne).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
          permissionId: 'perm-1',
          scopeType: ScopeType.INSTITUTION,
          scopeId: 'inst-1',
        },
        withDeleted: true,
      });
      expect(mockUserPermissionRepo.create).toHaveBeenCalledWith({
        ...dto,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
        isAllow: true,
        precedence: 200,
        expiresAt: null,
        grantReason: null,
        isActive: true,
        grantedByUserId: grantedByUserId,
      });
      expect(result).toEqual(created);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.grantPermissionToUser(dto, grantedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if permission not found/inactive', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue(null);
      await expect(
        service.grantPermissionToUser(dto, grantedByUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if grant already exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'perm-1',
        isActive: true,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'existing',
        deletedAt: null,
      });
      await expect(
        service.grantPermissionToUser(dto, grantedByUserId),
      ).rejects.toThrow(ConflictException);
    });

    it('should handle soft-deleted existing grant', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'perm-1',
        isActive: true,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'existing',
        deletedAt: new Date(),
      });
      await expect(
        service.grantPermissionToUser(dto, grantedByUserId),
      ).rejects.toThrow(ConflictException);
      expect(mockUserPermissionRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('revokePermissionFromUser', () => {
    it('should soft delete grant', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      });
      mockAuthService.authorize.mockResolvedValue({ allowed: true });

      await service.revokePermissionFromUser(
        'user-1',
        'perm-1',
        ScopeType.INSTITUTION,
        'inst-1',
        'user-2',
      );

      expect(mockUserPermissionRepo.softDelete).toHaveBeenCalledWith('up-1');
    });

    it('should throw NotFoundException if grant not found', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      await expect(
        service.revokePermissionFromUser(
          'user-1',
          'perm-1',
          ScopeType.INSTITUTION,
          'inst-1',
          'user-2',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      });
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.revokePermissionFromUser(
          'user-1',
          'perm-1',
          ScopeType.INSTITUTION,
          'inst-1',
          'user-2',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should work without revokedByUserId', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      });

      await service.revokePermissionFromUser(
        'user-1',
        'perm-1',
        ScopeType.INSTITUTION,
        'inst-1',
      );

      expect(mockAuthService.authorize).not.toHaveBeenCalled();
      expect(mockUserPermissionRepo.softDelete).toHaveBeenCalledWith('up-1');
    });
  });

  describe('hardDeleteUserPermission', () => {
    it('should permanently delete grant', async () => {
      const grant = {
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      };
      mockUserPermissionRepo.findOne.mockResolvedValue(grant);
      mockAuthService.authorize.mockResolvedValue({ allowed: true });

      await service.hardDeleteUserPermission('up-1', 'user-2');

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        'user-2',
        'user-permission:hard-delete',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockUserPermissionRepo.remove).toHaveBeenCalledWith(grant);
    });

    it('should throw NotFoundException if grant not found', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      await expect(service.hardDeleteUserPermission('up-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue({
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      });
      mockAuthService.authorize.mockResolvedValue({ allowed: false });

      await expect(
        service.hardDeleteUserPermission('up-1', 'user-2'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('updateUserPermission', () => {
    it('should update grant', async () => {
      const grant = {
        id: 'up-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      };
      const updateDto = { isAllow: false, precedence: 300 };

      mockUserPermissionRepo.findOne.mockResolvedValue(grant);
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockUserPermissionRepo.save.mockResolvedValue({ ...grant, ...updateDto });

      const result = await service.updateUserPermission(
        'up-1',
        updateDto,
        'user-2',
      );

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        'user-2',
        'user-permission:update',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockUserPermissionRepo.save).toHaveBeenCalled();
      expect(result).toEqual({ ...grant, ...updateDto });
    });

    it('should throw NotFoundException if grant not found', async () => {
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      await expect(service.updateUserPermission('up-1', {})).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('should find grant by composite key', async () => {
      const expectedGrant = { id: 'up-1' };
      mockQueryBuilder.getOne.mockResolvedValue(expectedGrant);

      const result = await service.findOne(
        'user-1',
        'perm-1',
        ScopeType.INSTITUTION,
        'inst-1',
      );

      expect(mockUserPermissionRepo.createQueryBuilder).toHaveBeenCalledWith(
        'up',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'up.userId = :userId',
        { userId: 'user-1' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'up.permissionId = :permissionId',
        { permissionId: 'perm-1' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'up.scopeType = :scopeType',
        { scopeType: ScopeType.INSTITUTION },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'up.scopeId = :scopeId',
        { scopeId: 'inst-1' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'up.deletedAt IS NULL',
      );
      expect(result).toEqual(expectedGrant);
    });

    it('should include deleted when requested', async () => {
      mockQueryBuilder.getOne.mockResolvedValue({
        id: 'up-1',
        deletedAt: new Date(),
      });

      const result = await service.findOne(
        'user-1',
        'perm-1',
        ScopeType.INSTITUTION,
        'inst-1',
        true,
      );

      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'up.deletedAt IS NULL',
      );
      expect(result).toBeDefined();
    });
  });

  describe('findMany', () => {
    it('should apply filters correctly', async () => {
      const filter: UserPermissionFilterDto = {
        userId: 'user-1',
        permissionId: 'perm-1',
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
        isAllow: true,
        isActive: true,
        includeExpired: false,
        includeDeleted: false,
      };

      const queryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };
      mockUserPermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      await service.findMany(filter);

      expect(mockUserPermissionRepo.createQueryBuilder).toHaveBeenCalledWith(
        'up',
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.userId = :userId',
        { userId: 'user-1' },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.permissionId = :permissionId',
        { permissionId: 'perm-1' },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.scopeType = :scopeType',
        { scopeType: ScopeType.INSTITUTION },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.scopeId = :scopeId',
        { scopeId: 'inst-1' },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.isAllow = :isAllow',
        { isAllow: true },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.isActive = :isActive',
        { isActive: true },
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        '(up.expiresAt IS NULL OR up.expiresAt > NOW())',
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.deletedAt IS NULL',
      );
    });

    it('should handle empty filter', async () => {
      const filter: UserPermissionFilterDto = {};

      // Create a fresh query builder for this test
      const queryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };

      mockUserPermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      await service.findMany(filter);

      // Verify createQueryBuilder was called
      expect(mockUserPermissionRepo.createQueryBuilder).toHaveBeenCalledWith(
        'up',
      );

      // Since includeExpired and includeDeleted default to false in the DTO,
      // they will be applied even with an empty filter
      expect(queryBuilder.andWhere).toHaveBeenCalledTimes(2);
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        '(up.expiresAt IS NULL OR up.expiresAt > NOW())',
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'up.deletedAt IS NULL',
      );

      // Verify getMany was called
      expect(queryBuilder.getMany).toHaveBeenCalled();
    });
  });

  describe('userHasPermission', () => {
    const userId = 'user-1';
    const permissionCode = 'read';
    const scopeType = ScopeType.INSTITUTION;
    const scopeId = 'inst-1';

    it('should return false if permission not found', async () => {
      mockPermissionRepo.findOne.mockResolvedValue(null);
      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );
      expect(result).toBe(false);
    });

    it('should return false if DENY grant exists', async () => {
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'p1',
        permissionCode,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue({ id: 'deny' });

      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );

      expect(result).toBe(false);
      expect(mockUserPermissionRepo.findOne).toHaveBeenCalledWith({
        where: {
          userId,
          permissionId: 'p1',
          scopeType,
          scopeId,
          isAllow: false,
          isActive: true,
          deletedAt: IsNull(),
        },
      });
    });

    it('should return true if direct ALLOW exists', async () => {
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'p1',
        permissionCode,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue(null); // no DENY
      mockUserPermissionRepo.find.mockResolvedValue([{ id: 'allow' }]); // ALLOW grants

      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );

      expect(result).toBe(true);
      expect(mockUserPermissionRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          permissionId: 'p1',
          scopeType,
          scopeId,
          isAllow: true,
          isActive: true,
          deletedAt: IsNull(),
        },
      });
    });

    it('should return true if role has permission', async () => {
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'p1',
        permissionCode,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue(null); // no DENY
      mockUserPermissionRepo.find.mockResolvedValue([]); // no ALLOW
      mockUserRoleService.findMany.mockResolvedValue([{ roleId: 'role-1' }]);
      mockRolePermissionService.roleHasPermission.mockResolvedValue(true);

      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );

      expect(result).toBe(true);
      expect(mockUserRoleService.findMany).toHaveBeenCalledWith({
        userId,
        scopeType,
        scopeId,
        isActive: true,
        includeExpired: false,
      });
    });

    it('should return false if no grant', async () => {
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'p1',
        permissionCode,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      mockUserPermissionRepo.find.mockResolvedValue([]);
      mockUserRoleService.findMany.mockResolvedValue([{ roleId: 'role-1' }]);
      mockRolePermissionService.roleHasPermission.mockResolvedValue(false);

      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );

      expect(result).toBe(false);
    });

    it('should handle multiple roles', async () => {
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'p1',
        permissionCode,
      });
      mockUserPermissionRepo.findOne.mockResolvedValue(null);
      mockUserPermissionRepo.find.mockResolvedValue([]);
      mockUserRoleService.findMany.mockResolvedValue([
        { roleId: 'role-1' },
        { roleId: 'role-2' },
      ]);

      mockRolePermissionService.roleHasPermission
        .mockResolvedValueOnce(false) // role-1 doesn't have permission
        .mockResolvedValueOnce(true); // role-2 has permission

      const result = await service.userHasPermission(
        userId,
        permissionCode,
        scopeType,
        scopeId,
      );

      expect(result).toBe(true);
      expect(mockRolePermissionService.roleHasPermission).toHaveBeenCalledTimes(
        2,
      );
    });
  });

  describe('deactivateExpiredGrants', () => {
    it('should deactivate expired grants', async () => {
      const executeMock = jest.fn().mockResolvedValue({ affected: 2 });
      const updateMock = jest.fn().mockReturnThis();
      const setMock = jest.fn().mockReturnThis();
      const whereMock = jest.fn().mockReturnThis();
      const andWhereMock = jest.fn().mockReturnThis();

      mockUserPermissionRepo.createQueryBuilder.mockReturnValue({
        update: updateMock,
        set: setMock,
        where: whereMock,
        andWhere: andWhereMock,
        execute: executeMock,
      });

      const result = await service.deactivateExpiredGrants();

      expect(result).toBe(2);
      expect(updateMock).toHaveBeenCalledWith(UserPermission);
      expect(setMock).toHaveBeenCalledWith({ isActive: false });
      expect(whereMock).toHaveBeenCalledWith('expiresAt <= NOW()');
      expect(andWhereMock).toHaveBeenCalledWith('isActive = true');
    });

    it('should return 0 when no grants affected', async () => {
      const executeMock = jest.fn().mockResolvedValue({ affected: 0 });
      mockUserPermissionRepo.createQueryBuilder.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        execute: executeMock,
      });

      const result = await service.deactivateExpiredGrants();
      expect(result).toBe(0);
    });
  });

  describe('getUserEffectivePermissions', () => {
    const userId = 'user-1';
    const scopeType = ScopeType.INSTITUTION;
    const scopeId = 'inst-1';

    beforeEach(() => {
      // Reset all mocks before each test
      jest.clearAllMocks();
    });

    it('should return empty permissions when user has no roles and no direct grants', async () => {
      // Mock no user roles
      mockUserRoleRepo.find.mockResolvedValue([]);

      // Mock no direct grants
      mockUserPermissionRepo.find.mockResolvedValue([]);

      // Mock permissionRepo.find to return empty array
      mockPermissionRepo.find.mockResolvedValue([]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result).toEqual({ allowed: [], denied: [] });

      // Verify that userRoleRepo.find was called with the correct parameters
      // The service adds expiresAt: IsNull() when includeExpired is false
      expect(mockUserRoleRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          expiresAt: IsNull(),
        },
      });

      // Verify that userPermissionRepo.find was called with the correct parameters
      expect(mockUserPermissionRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          deletedAt: IsNull(),
          expiresAt: IsNull(),
        },
      });

      // Verify that rolePermissionRepo.createQueryBuilder was NOT called (since no roles)
      expect(mockRolePermissionRepo.createQueryBuilder).not.toHaveBeenCalled();

      // Verify that permissionRepo.find was NOT called (since no permission IDs)
      expect(mockPermissionRepo.find).not.toHaveBeenCalled();
    });

    it('should combine role permissions correctly', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([
        { roleId: 'role-1' },
        { roleId: 'role-2' },
      ]);

      // Mock role permissions
      const rolePermissions = [
        {
          permission: { id: 'p1', permissionCode: 'read', name: 'Read' },
          roleId: 'role-1',
        },
        {
          permission: { id: 'p2', permissionCode: 'write', name: 'Write' },
          roleId: 'role-1',
        },
        {
          permission: { id: 'p1', permissionCode: 'read', name: 'Read' },
          roleId: 'role-2',
        },
      ];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock no direct grants
      mockUserPermissionRepo.find.mockResolvedValue([]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
        { id: 'p2', permissionCode: 'write', name: 'Write' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(2);
      expect(result.denied).toHaveLength(0);

      const allowedIds = result.allowed.map((p) => p.id);
      expect(allowedIds).toContain('p1');
      expect(allowedIds).toContain('p2');
    });

    it('should apply direct ALLOW grants with precedence over role permissions', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([{ roleId: 'role-1' }]);

      // Mock role permissions
      const rolePermissions = [
        {
          permission: { id: 'p1', permissionCode: 'read', name: 'Read' },
          roleId: 'role-1',
        },
      ];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        {
          permissionId: 'p1',
          isAllow: true,
          precedence: 200,
          userId,
          scopeType,
          scopeId,
        },
      ]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(1);
      expect(result.allowed[0].id).toBe('p1');
      expect(result.denied).toHaveLength(0);
    });

    it('should handle multiple direct ALLOW grants with different precedence', async () => {
      // Mock no user roles
      mockUserRoleRepo.find.mockResolvedValue([]);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        {
          permissionId: 'p1',
          isAllow: true,
          precedence: 100,
          userId,
          scopeType,
          scopeId,
        },
        {
          permissionId: 'p1',
          isAllow: true,
          precedence: 300,
          userId,
          scopeType,
          scopeId,
        },
        {
          permissionId: 'p2',
          isAllow: true,
          precedence: 200,
          userId,
          scopeType,
          scopeId,
        },
      ]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
        { id: 'p2', permissionCode: 'write', name: 'Write' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(2);
      expect(result.denied).toHaveLength(0);

      expect(result.allowed.map((p) => p.id)).toContain('p1');
      expect(result.allowed.map((p) => p.id)).toContain('p2');
    });

    it('should apply DENY grants to remove permissions', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([{ roleId: 'role-1' }]);

      // Mock role permissions
      const rolePermissions = [
        {
          permission: { id: 'p1', permissionCode: 'read', name: 'Read' },
          roleId: 'role-1',
        },
        {
          permission: { id: 'p2', permissionCode: 'write', name: 'Write' },
          roleId: 'role-1',
        },
      ];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        {
          permissionId: 'p1',
          isAllow: false,
          precedence: 100,
          userId,
          scopeType,
          scopeId,
        },
      ]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
        { id: 'p2', permissionCode: 'write', name: 'Write' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(1);
      expect(result.allowed[0].id).toBe('p2');
      expect(result.denied).toHaveLength(1);
      expect(result.denied[0].id).toBe('p1');
    });

    it('should handle both ALLOW and DENY grants correctly', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([{ roleId: 'role-1' }]);

      // Mock role permissions
      const rolePermissions = [
        { permission: { id: 'p1' } },
        { permission: { id: 'p2' } },
        { permission: { id: 'p3' } },
      ];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        { permissionId: 'p1', isAllow: false, precedence: 100 },
        { permissionId: 'p2', isAllow: true, precedence: 200 },
        { permissionId: 'p4', isAllow: true, precedence: 150 },
      ]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
        { id: 'p2', permissionCode: 'write', name: 'Write' },
        { id: 'p3', permissionCode: 'delete', name: 'Delete' },
        { id: 'p4', permissionCode: 'execute', name: 'Execute' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(3);
      expect(result.denied).toHaveLength(1);

      const allowedIds = result.allowed.map((p) => p.id);
      expect(allowedIds).toContain('p2');
      expect(allowedIds).toContain('p3');
      expect(allowedIds).toContain('p4');
      expect(allowedIds).not.toContain('p1');

      expect(result.denied[0].id).toBe('p1');
    });

    it('should respect includeExpired parameter', async () => {
      // Test with includeExpired = true
      mockUserRoleRepo.find.mockResolvedValue([]);
      mockUserPermissionRepo.find.mockResolvedValue([]);

      await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
        true,
      );

      // When includeExpired is true, no expiresAt filter should be applied
      expect(mockUserRoleRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          // No expiresAt filter
        },
      });

      expect(mockUserPermissionRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          deletedAt: IsNull(),
          // No expiresAt filter
        },
      });

      // Reset mocks
      jest.clearAllMocks();

      // Test with includeExpired = false (default)
      mockUserRoleRepo.find.mockResolvedValue([]);
      mockUserPermissionRepo.find.mockResolvedValue([]);

      await service.getUserEffectivePermissions(userId, scopeType, scopeId);

      // When includeExpired is false, expiresAt: IsNull() should be applied
      expect(mockUserRoleRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          expiresAt: IsNull(),
        },
      });

      expect(mockUserPermissionRepo.find).toHaveBeenCalledWith({
        where: {
          userId,
          scopeType,
          scopeId,
          isActive: true,
          deletedAt: IsNull(),
          expiresAt: IsNull(),
        },
      });
    });

    it('should handle permissions that are not found in permissionRepo', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([{ roleId: 'role-1' }]);

      // Mock role permissions
      const rolePermissions = [{ permission: { id: 'p1' } }];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        { permissionId: 'p2', isAllow: true, precedence: 100 },
      ]);

      // Mock permission details - only p1 exists in DB
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(1);
      expect(result.allowed[0].id).toBe('p1');
      expect(result.denied).toHaveLength(0);
    });

    it('should handle expired direct grants when includeExpired=false', async () => {
      // Mock no user roles
      mockUserRoleRepo.find.mockResolvedValue([]);

      const now = new Date();
      const expiredDate = new Date(now.getTime() - 86400000);
      const futureDate = new Date(now.getTime() + 86400000);

      mockUserPermissionRepo.find.mockResolvedValue([
        {
          permissionId: 'p2',
          isAllow: true,
          precedence: 100,
          expiresAt: futureDate,
        },
      ]);

      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p2', permissionCode: 'write', name: 'Write' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(1);
      expect(result.allowed[0].id).toBe('p2');
    });

    it('should handle complex scenario with multiple roles and grants', async () => {
      // Mock user roles
      mockUserRoleRepo.find.mockResolvedValue([
        { roleId: 'role-1' },
        { roleId: 'role-2' },
      ]);

      // Mock role permissions
      const rolePermissions = [
        { permission: { id: 'p1' } },
        { permission: { id: 'p2' } },
        { permission: { id: 'p2' } },
        { permission: { id: 'p3' } },
        { permission: { id: 'p5' } },
      ];

      const queryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(rolePermissions),
      };

      mockRolePermissionRepo.createQueryBuilder.mockReturnValue(queryBuilder);

      // Mock direct grants
      mockUserPermissionRepo.find.mockResolvedValue([
        { permissionId: 'p2', isAllow: false, precedence: 100 },
        { permissionId: 'p3', isAllow: true, precedence: 200 },
        { permissionId: 'p4', isAllow: true, precedence: 150 },
        { permissionId: 'p5', isAllow: false, precedence: 100 },
      ]);

      // Mock permission details
      mockPermissionRepo.find.mockResolvedValue([
        { id: 'p1', permissionCode: 'read', name: 'Read' },
        { id: 'p2', permissionCode: 'write', name: 'Write' },
        { id: 'p3', permissionCode: 'delete', name: 'Delete' },
        { id: 'p4', permissionCode: 'execute', name: 'Execute' },
        { id: 'p5', permissionCode: 'admin', name: 'Admin' },
      ]);

      const result = await service.getUserEffectivePermissions(
        userId,
        scopeType,
        scopeId,
      );

      expect(result.allowed).toHaveLength(3);
      expect(result.denied).toHaveLength(2);

      const allowedIds = result.allowed.map((p) => p.id);
      expect(allowedIds).toContain('p1');
      expect(allowedIds).toContain('p3');
      expect(allowedIds).toContain('p4');
      expect(allowedIds).not.toContain('p2');
      expect(allowedIds).not.toContain('p5');

      const deniedIds = result.denied.map((p) => p.id);
      expect(deniedIds).toContain('p2');
      expect(deniedIds).toContain('p5');
    });
  });
});
