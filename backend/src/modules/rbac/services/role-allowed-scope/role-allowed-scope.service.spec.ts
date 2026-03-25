import { RoleAllowedScopeService } from './role-allowed-scope.service';

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import { RoleAllowedScope, SystemRole } from 'src/database/entities';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

describe('RoleAllowedScopeService', () => {
  let service: RoleAllowedScopeService;
  let allowedScopeRepo: Repository<RoleAllowedScope>;
  let roleRepo: Repository<SystemRole>;
  let authService: AuthorizationService;

  const mockAllowedScopeRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
    manager: {
      connection: {
        createQueryRunner: jest.fn(),
      },
    },
  };

  const mockRoleRepo = {
    findOne: jest.fn(),
  };

  const mockAuthService = {
    authorize: jest.fn(),
  };

  // Mock QueryRunner
  const mockQueryRunner = {
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: {
      delete: jest.fn(),
      save: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleAllowedScopeService,
        {
          provide: getRepositoryToken(RoleAllowedScope),
          useValue: mockAllowedScopeRepo,
        },
        {
          provide: getRepositoryToken(SystemRole),
          useValue: mockRoleRepo,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<RoleAllowedScopeService>(RoleAllowedScopeService);
    allowedScopeRepo = module.get<Repository<RoleAllowedScope>>(
      getRepositoryToken(RoleAllowedScope),
    );
    roleRepo = module.get<Repository<SystemRole>>(
      getRepositoryToken(SystemRole),
    );
    authService = module.get<AuthorizationService>(AuthorizationService);

    mockAllowedScopeRepo.manager.connection.createQueryRunner.mockReturnValue(
      mockQueryRunner,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('addAllowedScope', () => {
    const roleId = 'role-1';
    const scopeType = ScopeType.INSTITUTION;
    const addedByUserId = 'user-1';

    it('should add allowed scope successfully', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue({ id: roleId });
      mockAllowedScopeRepo.findOne.mockResolvedValue(null);
      const created = { id: 'ras-1', roleId, scopeType };
      mockAllowedScopeRepo.create.mockReturnValue(created);
      mockAllowedScopeRepo.save.mockResolvedValue(created);

      const result = await service.addAllowedScope(
        roleId,
        scopeType,
        addedByUserId,
      );

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        addedByUserId,
        'role-allowed-scope:add',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { id: roleId },
      });
      expect(mockAllowedScopeRepo.findOne).toHaveBeenCalledWith({
        where: { roleId, scopeType },
      });
      expect(mockAllowedScopeRepo.create).toHaveBeenCalledWith({
        roleId,
        scopeType,
        // createdBy: addedByUserId,
      });
      expect(result).toEqual(created);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.addAllowedScope(roleId, scopeType, addedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if role not found', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue(null);
      await expect(
        service.addAllowedScope(roleId, scopeType, addedByUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if already exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue({ id: roleId });
      mockAllowedScopeRepo.findOne.mockResolvedValue({ id: 'existing' });
      await expect(
        service.addAllowedScope(roleId, scopeType, addedByUserId),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('removeAllowedScope', () => {
    const roleId = 'role-1';
    const scopeType = ScopeType.INSTITUTION;
    const removedByUserId = 'user-1';

    it('should remove allowed scope', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      const entry = { id: 'ras-1' };
      mockAllowedScopeRepo.findOne.mockResolvedValue(entry);
      mockAllowedScopeRepo.remove.mockResolvedValue(entry);

      await service.removeAllowedScope(roleId, scopeType, removedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        removedByUserId,
        'role-allowed-scope:remove',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(mockAllowedScopeRepo.findOne).toHaveBeenCalledWith({
        where: { roleId, scopeType },
      });
      expect(mockAllowedScopeRepo.remove).toHaveBeenCalledWith(entry);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.removeAllowedScope(roleId, scopeType, removedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if entry not found', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockAllowedScopeRepo.findOne.mockResolvedValue(null);
      await expect(
        service.removeAllowedScope(roleId, scopeType, removedByUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('setAllowedScopes', () => {
    const roleId = 'role-1';
    const scopeTypes = [ScopeType.INSTITUTION, ScopeType.PROGRAM];
    const updatedByUserId = 'user-1';

    it('should replace allowed scopes', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue({ id: roleId });
      mockQueryRunner.manager.delete.mockResolvedValue(undefined);
      const newEntries = [
        { id: 'ras-1', roleId, scopeType: ScopeType.INSTITUTION },
        { id: 'ras-2', roleId, scopeType: ScopeType.PROGRAM },
      ];
      mockAllowedScopeRepo.create
        .mockReturnValueOnce(newEntries[0])
        .mockReturnValueOnce(newEntries[1]);
      mockQueryRunner.manager.save.mockResolvedValue(newEntries);

      const result = await service.setAllowedScopes(
        roleId,
        scopeTypes,
        updatedByUserId,
      );

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        updatedByUserId,
        'role-allowed-scope:set',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(mockRoleRepo.findOne).toHaveBeenCalledWith({
        where: { id: roleId },
      });
      expect(mockQueryRunner.manager.delete).toHaveBeenCalledWith(
        RoleAllowedScope,
        { roleId },
      );
      expect(mockAllowedScopeRepo.create).toHaveBeenCalledTimes(2);
      expect(mockQueryRunner.manager.save).toHaveBeenCalledWith(newEntries);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(result).toEqual(newEntries);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.setAllowedScopes(roleId, scopeTypes, updatedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if role not found', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue(null);
      await expect(
        service.setAllowedScopes(roleId, scopeTypes, updatedByUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should rollback transaction on error', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockRoleRepo.findOne.mockResolvedValue({ id: roleId });
      mockQueryRunner.manager.delete.mockRejectedValue(new Error('DB error'));

      await expect(
        service.setAllowedScopes(roleId, scopeTypes, updatedByUserId),
      ).rejects.toThrow('DB error');
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalled();
    });
  });

  describe('getAllowedScopesForRole', () => {
    it('should return scope types', async () => {
      mockAllowedScopeRepo.find.mockResolvedValue([
        { scopeType: ScopeType.INSTITUTION },
        { scopeType: ScopeType.PROGRAM },
      ]);
      const result = await service.getAllowedScopesForRole('role-1');
      expect(result).toEqual([ScopeType.INSTITUTION, ScopeType.PROGRAM]);
    });
  });

  describe('isScopeAllowed', () => {
    it('should return true if count > 0', async () => {
      mockAllowedScopeRepo.count.mockResolvedValue(1);
      const result = await service.isScopeAllowed(
        'role-1',
        ScopeType.INSTITUTION,
      );
      expect(result).toBe(true);
    });

    it('should return false if count = 0', async () => {
      mockAllowedScopeRepo.count.mockResolvedValue(0);
      const result = await service.isScopeAllowed(
        'role-1',
        ScopeType.INSTITUTION,
      );
      expect(result).toBe(false);
    });
  });

  describe('getRolesByAllowedScope', () => {
    it('should return active roles', async () => {
      const entries = [
        { role: { id: 'r1', isActive: true } },
        { role: { id: 'r2', isActive: false } },
        { role: { id: 'r3', isActive: true } },
      ];
      mockAllowedScopeRepo.find.mockResolvedValue(entries);
      const result = await service.getRolesByAllowedScope(
        ScopeType.INSTITUTION,
      );
      expect(result).toEqual([
        { id: 'r1', isActive: true },
        { id: 'r3', isActive: true },
      ]);
      expect(mockAllowedScopeRepo.find).toHaveBeenCalledWith({
        where: { scopeType: ScopeType.INSTITUTION },
        relations: ['role'],
      });
    });
  });
});
