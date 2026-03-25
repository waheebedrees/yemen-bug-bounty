import { Test, TestingModule } from '@nestjs/testing';
import { RolePermissionService } from './role-permission.service';
import { IRolePermissionService } from '../../interfaces/authorization/authorization';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  RolePermissionFilterDto,
  GrantRolePermissionDto,
} from '../../dto/dto';

import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { Permission, RolePermission } from 'src/database/entities';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
describe('RolePermissionService', () => {
  let service: RolePermissionService;
  let rolePermissionRepo: Repository<RolePermission>;
  let permissionRepo: Repository<Permission>;
  let authService: AuthorizationService;

  // Define a reusable mock query builder
  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoinAndSelect: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getCount: jest.fn(),
    getOne: jest.fn(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    execute: jest.fn(),
  };

  const mockRolePermissionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder), // <-- always return the same mock
    softDelete: jest.fn(),
    remove: jest.fn(),
  };

  const mockPermissionRepo = {
    findOne: jest.fn(),
  };

  const mockAuthService = {
    authorize: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolePermissionService,
        {
          provide: getRepositoryToken(RolePermission),
          useValue: mockRolePermissionRepo,
        },
        {
          provide: getRepositoryToken(Permission),
          useValue: mockPermissionRepo,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<RolePermissionService>(RolePermissionService);
    rolePermissionRepo = module.get<Repository<RolePermission>>(
      getRepositoryToken(RolePermission),
    );
    permissionRepo = module.get<Repository<Permission>>(
      getRepositoryToken(Permission),
    );
    authService = module.get<AuthorizationService>(AuthorizationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('grantPermissionToRole', () => {
    const dto: GrantRolePermissionDto = {
      roleId: 'role-1',
      permissionId: 'perm-1',
      scopeType: ScopeType.INSTITUTION,
      scopeId: 'inst-1',
    };
    const grantedByUserId = 'user-123';

    it('should grant permission successfully', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRolePermissionRepo.findOne.mockResolvedValue(null);
      mockPermissionRepo.findOne.mockResolvedValue({
        id: 'perm-1',
        isActive: true,
      });
      const created = { id: 'rp-1', ...dto };
      mockRolePermissionRepo.create.mockReturnValue(created);
      mockRolePermissionRepo.save.mockResolvedValue(created);

      const result = await service.grantPermissionToRole(dto, grantedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        grantedByUserId,
        'role-permission:grant',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockRolePermissionRepo.findOne).toHaveBeenCalledWith({
        where: {
          roleId: dto.roleId,
          permissionId: dto.permissionId,
          scopeType: dto.scopeType,
          scopeId: dto.scopeId,
        },
        withDeleted: true,
      });
      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { id: dto.permissionId, isActive: true },
      });
      expect(mockRolePermissionRepo.create).toHaveBeenCalledWith({
        ...dto,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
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
        service.grantPermissionToRole(dto, grantedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException if grant already exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRolePermissionRepo.findOne.mockResolvedValue({ id: 'existing' });
      await expect(
        service.grantPermissionToRole(dto, grantedByUserId),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException if permission not found/inactive', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRolePermissionRepo.findOne.mockResolvedValue(null);
      mockPermissionRepo.findOne.mockResolvedValue(null);
      await expect(
        service.grantPermissionToRole(dto, grantedByUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('revokePermissionFromRole', () => {
    it('should soft delete grant', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRolePermissionRepo.findOne.mockResolvedValue({ id: 'rp-1' });

      await service.revokePermissionFromRole(
        'role-1',
        'perm-1',
        ScopeType.INSTITUTION,
        'inst-1',
        'user-1',
      );

      expect(mockRolePermissionRepo.softDelete).toHaveBeenCalledWith('rp-1');
    });

    it('should throw NotFoundException if grant not found', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRolePermissionRepo.findOne.mockResolvedValue(null);

      await expect(
        service.revokePermissionFromRole(
          'role-1',
          'perm-1',
          ScopeType.INSTITUTION,
          'inst-1',
          'user-1',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.revokePermissionFromRole(
          'role-1',
          'perm-1',
          ScopeType.INSTITUTION,
          'inst-1',
          'user-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('findMany', () => {
    it('should apply filters correctly', async () => {
      const filter: RolePermissionFilterDto = {
        roleId: 'role-1',
        scopeType: ScopeType.INSTITUTION,
        includeExpired: false,
        includeInactive: false,
        includeDeleted: false,
      };
      mockQueryBuilder.getMany.mockResolvedValue([]); // use the shared mock

      await service.findMany(filter);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'rp.roleId = :roleId',
        { roleId: 'role-1' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'rp.scopeType = :scopeType',
        { scopeType: ScopeType.INSTITUTION },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'rp.isActive = true',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(rp.expiresAt IS NULL OR rp.expiresAt > NOW())',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'rp.deletedAt IS NULL',
      );
    });
  });
  describe('deactivateExpiredGrants', () => {
    it('should deactivate expired grants', async () => {
      const executeMock = jest.fn().mockResolvedValue({ affected: 5 });
      mockRolePermissionRepo.createQueryBuilder.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        execute: executeMock,
      });

      const result = await service.deactivateExpiredGrants();
      expect(result).toBe(5);
    });
  });
});
