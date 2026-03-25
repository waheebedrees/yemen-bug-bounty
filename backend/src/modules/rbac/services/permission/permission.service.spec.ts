import { Test, TestingModule } from '@nestjs/testing';
import { PermissionService } from './permission.service';
import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { PermissionRiskLevel, ScopeType } from 'src/common/enums';
import {
  Permission,
  RoleAllowedScope,
  SystemRole,
} from 'src/database/entities';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import { AuthorizationService } from '../authorization/authorization.service';
import {
  CreatePermissionDto,
  CreateSystemRoleDto,
  UpdateSystemRoleDto,
} from '../../dto/dto';

describe('PermissionService', () => {
  let service: PermissionService;
  let permissionRepo: Repository<Permission>;
  let authService: AuthorizationService;

  // Define a reusable mock query builder
  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
    getMany: jest.fn(),
  };

  const mockPermissionRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder), // <-- return the same mock
    softDelete: jest.fn(),
    restore: jest.fn(),
    remove: jest.fn(),
  };
  const mockAuthService = {
    authorize: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermissionService,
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

    service = module.get<PermissionService>(PermissionService);
    permissionRepo = module.get<Repository<Permission>>(
      getRepositoryToken(Permission),
    );
    authService = module.get<AuthorizationService>(AuthorizationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createPermission', () => {
    const dto: CreatePermissionDto = {
      permissionCode: 'test:create',
      permissionName: 'Test Create',
      permissionCategory: 'Test',
      riskLevel: PermissionRiskLevel.LOW,
    };
    const grantedByUserId = 'user-123';

    it('should create a permission successfully', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue(null);
      const savedPermission = { id: 'perm-1', ...dto };
      mockPermissionRepo.create.mockReturnValue(savedPermission);
      mockPermissionRepo.save.mockResolvedValue(savedPermission);

      const result = await service.createPermission(dto, grantedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        grantedByUserId,
        'permission:create',
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { permissionCode: dto.permissionCode },
        withDeleted: true,
      });
      expect(mockPermissionRepo.create).toHaveBeenCalledWith({
        ...dto,
        requiresYemeniApproval: false,
        isActive: true,
        createdByUserId: grantedByUserId,
      });
      expect(mockPermissionRepo.save).toHaveBeenCalledWith(savedPermission);
      expect(result).toEqual(savedPermission);
    });

    it('should throw ForbiddenException if user lacks permission', async () => {
      mockAuthService.authorize.mockResolvedValue({
        allowed: false,
        reason: 'Denied',
      });

      await expect(
        service.createPermission(dto, grantedByUserId),
      ).rejects.toThrow(ForbiddenException);
      expect(mockPermissionRepo.findOne).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if permission code already exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockPermissionRepo.findOne.mockResolvedValue({ id: 'existing' });

      await expect(
        service.createPermission(dto, grantedByUserId),
      ).rejects.toThrow(ConflictException);
      expect(mockPermissionRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('getPermissionById', () => {
    it('should return permission if found and not deleted', async () => {
      const permission = { id: '1', permissionCode: 'test' };
      mockPermissionRepo.findOne.mockResolvedValue(permission);

      const result = await service.getPermissionById('1');

      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { id: '1', deletedAt: IsNull() },
      });
      expect(result).toEqual(permission);
    });

    it('should return null if not found', async () => {
      mockPermissionRepo.findOne.mockResolvedValue(null);
      const result = await service.getPermissionById('1');
      expect(result).toBeNull();
    });

    it('should include deleted if includeDeleted=true', async () => {
      const permission = { id: '1', deletedAt: new Date() };
      mockPermissionRepo.findOne.mockResolvedValue(permission);

      const result = await service.getPermissionById('1', true);

      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { id: '1' }, // no deletedAt condition
      });
      expect(result).toEqual(permission);
    });
  });

  describe('getPermissionByCode', () => {
    it('should return permission by code', async () => {
      const permission = { id: '1', permissionCode: 'test' };
      mockPermissionRepo.findOne.mockResolvedValue(permission);

      const result = await service.getPermissionByCode('test');

      expect(mockPermissionRepo.findOne).toHaveBeenCalledWith({
        where: { permissionCode: 'test', deletedAt: IsNull() },
      });
      expect(result).toEqual(permission);
    });
  });

  describe('getAllPermissions', () => {
    it('should return all non-deleted permissions without filters', async () => {
      const permissions = [{ id: '1' }, { id: '2' }];
      mockQueryBuilder.getMany.mockResolvedValue(permissions);

      const result = await service.getAllPermissions();

      expect(mockPermissionRepo.createQueryBuilder).toHaveBeenCalled();
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.deletedAt IS NULL',
      );
      expect(result).toEqual(permissions);
    });

    it('should apply filters correctly', async () => {
      const filter = {
        permissionCategory: 'cat',
        riskLevel: PermissionRiskLevel.HIGH,
        requiresYemeniApproval: true,
        isActive: true,
      };
      mockQueryBuilder.getMany.mockResolvedValue([]);

      await service.getAllPermissions(filter);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.permissionCategory = :permissionCategory',
        { permissionCategory: 'cat' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.riskLevel = :riskLevel',
        { riskLevel: PermissionRiskLevel.HIGH },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.requiresYemeniApproval = :requiresYemeniApproval',
        { requiresYemeniApproval: true },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.isActive = :isActive',
        { isActive: true },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'permission.deletedAt IS NULL',
      );
    });
  });
});
