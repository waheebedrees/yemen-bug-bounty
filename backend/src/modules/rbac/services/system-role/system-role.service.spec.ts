import { Test, TestingModule } from '@nestjs/testing';
import { SystemRoleService } from './system-role.service';

import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { ScopeType } from 'src/common/enums';
import { RoleAllowedScope, SystemRole } from 'src/database/entities';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import { AuthorizationService } from '../authorization/authorization.service';
import { CreateSystemRoleDto, UpdateSystemRoleDto } from '../../dto/dto';

describe('SystemRoleService', () => {
  let service: SystemRoleService;
  let roleRepo: Repository<SystemRole>;
  let allowedScopeRepo: Repository<RoleAllowedScope>;
  let roleAllowedScopeService: RoleAllowedScopeService;
  let authService: AuthorizationService;

  const mockRoleRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
      getMany: jest.fn(),
    })),
    softDelete: jest.fn(),
    restore: jest.fn(),
    remove: jest.fn(),
    manager: {
      connection: {
        createQueryRunner: jest.fn(),
      },
    },
  };

  const mockAllowedScopeRepo = {
    find: jest.fn(),
    count: jest.fn(),
  };

  const mockRoleAllowedScopeService = {
    setAllowedScopes: jest.fn(),
  };

  const mockAuthService = {
    authorize: jest.fn(),
  };

  // Mock QueryRunner for transaction tests
  const mockQueryRunner = {
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: {
      save: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SystemRoleService,
        {
          provide: getRepositoryToken(SystemRole),
          useValue: mockRoleRepo,
        },
        {
          provide: getRepositoryToken(RoleAllowedScope),
          useValue: mockAllowedScopeRepo,
        },
        {
          provide: RoleAllowedScopeService,
          useValue: mockRoleAllowedScopeService,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<SystemRoleService>(SystemRoleService);
    roleRepo = module.get<Repository<SystemRole>>(
      getRepositoryToken(SystemRole),
    );
    allowedScopeRepo = module.get<Repository<RoleAllowedScope>>(
      getRepositoryToken(RoleAllowedScope),
    );
    roleAllowedScopeService = module.get<RoleAllowedScopeService>(
      RoleAllowedScopeService,
    );
    authService = module.get<AuthorizationService>(AuthorizationService);

    mockRoleRepo.manager.connection.createQueryRunner.mockReturnValue(
      mockQueryRunner,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createRole', () => {
    const dto: CreateSystemRoleDto = {
      roleCode: 'admin',
      roleName: 'Administrator',
      allowedScopeTypes: [ScopeType.INSTITUTION],
    };
    const grantedByUserId = 'user-123';

    it('should create a role successfully', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue(null);
      const createdRole = { id: 'role-1', ...dto };
      mockRoleRepo.create.mockReturnValue(createdRole);
      mockQueryRunner.manager.save.mockResolvedValue(createdRole);
      mockRoleAllowedScopeService.setAllowedScopes.mockResolvedValue([]);

      const result = await service.createRole(dto, grantedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        grantedByUserId,
        'role:create',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { roleCode: dto.roleCode },
        withDeleted: true,
      });
      expect(mockRoleRepo.create).toHaveBeenCalledWith({
        ...dto,
        isSystemRole: false,
        isDefaultRole: false,
        precedenceLevel: 100,
        requiresYemeniVerification: false,
        verificationLevelRequired: 'NONE',
        isActive: true,
        createdByUserId: grantedByUserId,
      });
      expect(mockQueryRunner.startTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.manager.save).toHaveBeenCalledWith(createdRole);
      expect(mockRoleAllowedScopeService.setAllowedScopes).toHaveBeenCalledWith(
        'role-1',
        [ScopeType.INSTITUTION],
        grantedByUserId,
      );
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(result).toEqual(createdRole);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(service.createRole(dto, grantedByUserId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ConflictException if roleCode exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue({ id: 'existing' });
      await expect(service.createRole(dto, grantedByUserId)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should rollback transaction on error', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue(null);
      mockRoleRepo.create.mockReturnValue({});
      mockQueryRunner.manager.save.mockRejectedValue(new Error('DB error'));

      await expect(service.createRole(dto, grantedByUserId)).rejects.toThrow(
        'DB error',
      );
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  describe('getRoleById', () => {
    it('should return role if found and not deleted', async () => {
      const role = { id: 'role-1', roleCode: 'admin' };
      mockRoleRepo.findOne.mockResolvedValue(role);

      const result = await service.getRoleById('role-1');

      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'role-1', deletedAt: IsNull() },
      });
      expect(result).toEqual(role);
    });

    it('should return null if not found', async () => {
      mockRoleRepo.findOne.mockResolvedValue(null);
      const result = await service.getRoleById('role-1');
      expect(result).toBeNull();
    });

    it('should include deleted if includeDeleted=true', async () => {
      const role = { id: 'role-1', deletedAt: new Date() };
      mockRoleRepo.findOne.mockResolvedValue(role);

      const result = await service.getRoleById('role-1', true);

      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'role-1' }, // No deletedAt condition
      });
      expect(result).toEqual(role);
    });
  });

  describe('getRoleByCode', () => {
    it('should return role if found and not deleted', async () => {
      const role = { id: 'role-1', roleCode: 'admin' };
      mockRoleRepo.findOne.mockResolvedValue(role);

      const result = await service.getRoleByCode('admin');

      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { roleCode: 'admin', deletedAt: IsNull() },
      });
      expect(result).toEqual(role);
    });

    it('should return null if not found', async () => {
      mockRoleRepo.findOne.mockResolvedValue(null);
      const result = await service.getRoleByCode('admin');
      expect(result).toBeNull();
    });

    it('should include deleted if includeDeleted=true', async () => {
      const role = { id: 'role-1', roleCode: 'admin', deletedAt: new Date() };
      mockRoleRepo.findOne.mockResolvedValue(role);

      const result = await service.getRoleByCode('admin', true);

      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { roleCode: 'admin' }, // No deletedAt condition
      });
      expect(result).toEqual(role);
    });
  });

  describe('softDeleteRole', () => {
    it('should soft delete role', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      jest
        .spyOn(service, 'getRoleById')
        .mockResolvedValue({ id: 'role-1', isSystemRole: false } as SystemRole);
      mockRoleRepo.softDelete.mockResolvedValue({ affected: 1 });
      await service.softDeleteRole('role-1', 'user-1');
      expect(mockRoleRepo.softDelete).toHaveBeenCalledWith('role-1');
    });

    it('should throw ForbiddenException if role is system role', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      jest
        .spyOn(service, 'getRoleById')
        .mockResolvedValue({ id: 'role-1', isSystemRole: true } as SystemRole);
      await expect(service.softDeleteRole('role-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
  describe('updateRole', () => {
    const roleId = 'role-1';
    const dto: UpdateSystemRoleDto = { roleName: 'Updated' };
    const updatedByUserId = 'user-123';

    it('should update role', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      const existing = { id: roleId, roleName: 'Old', isSystemRole: false };
      jest
        .spyOn(service, 'getRoleById')
        .mockResolvedValue(existing as SystemRole);
      const updated = { ...existing, ...dto, updatedBy: updatedByUserId };
      mockRoleRepo.save.mockResolvedValue(updated);

      const result = await service.updateRole(roleId, dto, updatedByUserId);
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException if role not found', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      jest.spyOn(service, 'getRoleById').mockResolvedValue(null);
      await expect(
        service.updateRole(roleId, dto, updatedByUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if trying to convert system role', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      const existing = { id: roleId, isSystemRole: true };
      jest
        .spyOn(service, 'getRoleById')
        .mockResolvedValue(existing as SystemRole);
      await expect(
        service.updateRole(roleId, { isSystemRole: false }, updatedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
