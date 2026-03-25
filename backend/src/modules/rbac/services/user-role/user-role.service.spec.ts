import { Test, TestingModule } from '@nestjs/testing';
import { UserRoleService } from './user-role.service';
import { getRepositoryToken, InjectRepository } from '@nestjs/typeorm';
import { Repository, In, IsNull } from 'typeorm';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { AuthorizationService } from '../authorization/authorization.service';
import { ScopeType } from 'src/common/enums';
import { SystemRole, UserRole } from 'src/database/entities';
import { RoleAllowedScopeService } from '../role-allowed-scope/role-allowed-scope.service';
import {
  ApproveUserRoleDto,
  AssignUserRoleDto,
  UserRoleFilterDto,
  YemeniApproveUserRoleDto,
} from '../../dto/dto';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { IUserRoleService } from '../../interfaces/authorization/authorization';
import { SystemRoleService } from '../system-role/system-role.service';
describe('UserRoleService', () => {
  let service: UserRoleService;
  let userRoleRepo: Repository<UserRole>;
  let roleRepo: Repository<SystemRole>;
  let roleAllowedScopeService: RoleAllowedScopeService;
  let systemRoleService: SystemRoleService;
  let authService: AuthorizationService;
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

  const mockUserRoleRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    softDelete: jest.fn(),
    remove: jest.fn(),
    find: jest.fn(),
  };

  const mockRoleRepo = {
    findOne: jest.fn(),
  };

  const mockRoleAllowedScopeService = {
    isScopeAllowed: jest.fn(),
  };

  const mockSystemRoleService = {
    getRoleById: jest.fn(),
  };

  const mockAuthService = {
    authorize: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRoleService,
        {
          provide: getRepositoryToken(UserRole),
          useValue: mockUserRoleRepo,
        },
        {
          provide: getRepositoryToken(SystemRole),
          useValue: mockRoleRepo,
        },
        {
          provide: RoleAllowedScopeService,
          useValue: mockRoleAllowedScopeService,
        },
        {
          provide: SystemRoleService,
          useValue: mockSystemRoleService,
        },
        {
          provide: AuthorizationService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    service = module.get<UserRoleService>(UserRoleService);
    userRoleRepo = module.get<Repository<UserRole>>(
      getRepositoryToken(UserRole),
    );
    roleRepo = module.get<Repository<SystemRole>>(
      getRepositoryToken(SystemRole),
    );
    roleAllowedScopeService = module.get<RoleAllowedScopeService>(
      RoleAllowedScopeService,
    );
    systemRoleService = module.get<SystemRoleService>(SystemRoleService);
    authService = module.get<AuthorizationService>(AuthorizationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('assignRoleToUser', () => {
    const dto: AssignUserRoleDto = {
      userId: 'user-1',
      roleId: 'role-1',
      scopeType: ScopeType.INSTITUTION,
      scopeId: 'inst-1',
    };
    const assignedByUserId = 'granter-1';

    it('should assign role successfully without approval', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockSystemRoleService.getRoleById.mockResolvedValue({
        id: 'role-1',
        roleCode: 'admin',
        precedenceLevel: 10,
        isActive: true,
      });
      mockRoleAllowedScopeService.isScopeAllowed.mockResolvedValue(true);
      // Precedence check: mock ensureCanAssignRole (we test separately)
      jest
        .spyOn(service as any, 'ensureCanAssignRole')
        .mockResolvedValue(undefined);
      mockUserRoleRepo.findOne.mockResolvedValue(null);
      const created = { id: 'ur-1', ...dto, isActive: true };
      mockUserRoleRepo.create.mockReturnValue(created);
      mockUserRoleRepo.save.mockResolvedValue(created);

      const result = await service.assignRoleToUser(dto, assignedByUserId);

      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        assignedByUserId,
        'user-role:assign',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockSystemRoleService.getRoleById).toHaveBeenCalledWith(
        'role-1',
        false,
      );
      expect(mockRoleAllowedScopeService.isScopeAllowed).toHaveBeenCalledWith(
        'role-1',
        ScopeType.INSTITUTION,
      );
      expect(mockUserRoleRepo.findOne).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
          roleId: 'role-1',
          scopeType: ScopeType.INSTITUTION,
          scopeId: 'inst-1',
        },
        withDeleted: true,
      });
      expect(mockUserRoleRepo.create).toHaveBeenCalledWith({
        ...dto,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
        expiresAt: null,
        assignmentReason: null,
        requiresApproval: false,
        yemeniApprovalRequired: false,
        isActive: true,
        assignedByUserId: assignedByUserId,
      });
      expect(result).toEqual(created);
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(
        service.assignRoleToUser(dto, assignedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if role not found/inactive', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockSystemRoleService.getRoleById.mockResolvedValue(null);
      await expect(
        service.assignRoleToUser(dto, assignedByUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if role not allowed in scope', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockSystemRoleService.getRoleById.mockResolvedValue({
        id: 'role-1',
        isActive: true,
      });
      mockRoleAllowedScopeService.isScopeAllowed.mockResolvedValue(false);
      await expect(
        service.assignRoleToUser(dto, assignedByUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException if assignment already exists', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockSystemRoleService.getRoleById.mockResolvedValue({
        id: 'role-1',
        isActive: true,
      });
      mockRoleAllowedScopeService.isScopeAllowed.mockResolvedValue(true);
      jest
        .spyOn(service as any, 'ensureCanAssignRole')
        .mockResolvedValue(undefined);
      mockUserRoleRepo.findOne.mockResolvedValue({
        id: 'existing',
        deletedAt: null,
      });
      await expect(
        service.assignRoleToUser(dto, assignedByUserId),
      ).rejects.toThrow(ConflictException);
    });

    it('should set isActive false when requiresApproval true', async () => {
      const dtoWithApproval = { ...dto, requiresApproval: true };
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockSystemRoleService.getRoleById.mockResolvedValue({
        id: 'role-1',
        isActive: true,
        precedenceLevel: 10,
      });
      mockRoleAllowedScopeService.isScopeAllowed.mockResolvedValue(true);
      jest
        .spyOn(service as any, 'ensureCanAssignRole')
        .mockResolvedValue(undefined);
      mockUserRoleRepo.findOne.mockResolvedValue(null);
      const created = { id: 'ur-1', ...dtoWithApproval, isActive: false };
      mockUserRoleRepo.create.mockReturnValue(created);
      mockUserRoleRepo.save.mockResolvedValue(created);

      const result = await service.assignRoleToUser(
        dtoWithApproval,
        assignedByUserId,
      );
      expect(result.isActive).toBe(false);
    });
  });
  describe('ensureCanAssignRole (private)', () => {
    it('should pass if granter has role:assign-any', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      const targetRole = { precedenceLevel: 5 };
      await (service as any).ensureCanAssignRole(
        'granter',
        targetRole,
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(mockAuthService.authorize).toHaveBeenCalledWith(
        'granter',
        'role:assign-any',
        ScopeType.INSTITUTION,
        'inst-1',
      );
    });

    it('should throw if granter has no roles in scope', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      mockUserRoleRepo.find.mockResolvedValue([]);
      const targetRole = { precedenceLevel: 5 };
      await expect(
        (service as any).ensureCanAssignRole(
          'granter',
          targetRole,
          ScopeType.INSTITUTION,
          'inst-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw if target precedence is not lower than granter highest', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      mockUserRoleRepo.find.mockResolvedValue([
        { role: { precedenceLevel: 10 } },
        { role: { precedenceLevel: 20 } },
      ]);
      const targetRole = { precedenceLevel: 10 }; // equal
      await expect(
        (service as any).ensureCanAssignRole(
          'granter',
          targetRole,
          ScopeType.INSTITUTION,
          'inst-1',
        ),
      ).rejects.toThrow(ForbiddenException);

      targetRole.precedenceLevel = 5; // higher precedence (lower number)
      await expect(
        (service as any).ensureCanAssignRole(
          'granter',
          targetRole,
          ScopeType.INSTITUTION,
          'inst-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should pass if target precedence is lower', async () => {
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      mockUserRoleRepo.find.mockResolvedValue([
        { role: { precedenceLevel: 10 } },
        { role: { precedenceLevel: 20 } },
      ]);
      const targetRole = { precedenceLevel: 30 };
      await expect(
        (service as any).ensureCanAssignRole(
          'granter',
          targetRole,
          ScopeType.INSTITUTION,
          'inst-1',
        ),
      ).resolves.toBeUndefined();
    });
  });

  describe('yemeniApproveUserRole', () => {
    const assignmentId = 'ur-1';
    const dto: YemeniApproveUserRoleDto = {
      yemeniApprovedByUserId: 'yemeni-1',
    };

    it('should provide Yemeni approval', async () => {
      const assignment = {
        id: assignmentId,
        yemeniApprovalRequired: true,
        yemeniApprovedByUserId: null,
        requiresApproval: false,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      };
      mockUserRoleRepo.findOne.mockResolvedValue(assignment);
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockUserRoleRepo.save.mockResolvedValue({
        ...assignment,
        ...dto,
        yemeniApprovedAt: new Date(),
        isActive: true,
      });

      const result = await service.yemeniApproveUserRole(assignmentId, dto);
      expect(result.isActive).toBe(true);
    });

    it('should not activate if regular approval still needed', async () => {
      const assignment = {
        id: assignmentId,
        yemeniApprovalRequired: true,
        yemeniApprovedByUserId: null,
        requiresApproval: true,
        approvedByUserId: null,
      };
      mockUserRoleRepo.findOne.mockResolvedValue(assignment);
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockUserRoleRepo.save.mockResolvedValue({
        ...assignment,
        ...dto,
        yemeniApprovedAt: new Date(),
        isActive: false,
      });

      const result = await service.yemeniApproveUserRole(assignmentId, dto);
      expect(result.isActive).toBe(false);
    });
  });

  describe('findMany', () => {
    it('should apply filters correctly', async () => {
      const filter: UserRoleFilterDto = {
        userId: 'user-1',
        scopeType: ScopeType.INSTITUTION,
        isActive: true,
        includeExpired: false,
        includeDeleted: false,
      };
      mockQueryBuilder.getMany.mockResolvedValue([]);

      await service.findMany(filter);

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ur.userId = :userId',
        { userId: 'user-1' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ur.scopeType = :scopeType',
        { scopeType: ScopeType.INSTITUTION },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ur.isActive = :isActive',
        {
          isActive: true,
        },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(ur.expiresAt IS NULL OR ur.expiresAt > NOW())',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'ur.deletedAt IS NULL',
      );
    });
  });
  describe('approveUserRole', () => {
    const assignmentId = 'ur-1';
    const dto: ApproveUserRoleDto = {
      approvedByUserId: 'approver-1',
      approvalNotes: 'OK',
    };

    it('should approve assignment', async () => {
      const assignment = {
        id: assignmentId,
        requiresApproval: true,
        approvedByUserId: null,
        yemeniApprovalRequired: false,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      };
      mockUserRoleRepo.findOne.mockResolvedValue(assignment);
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      mockUserRoleRepo.save.mockResolvedValue({
        ...assignment,
        ...dto,
        approvedAt: new Date(),
        isActive: true,
      });

      const result = await service.approveUserRole(assignmentId, dto);
      expect(result.isActive).toBe(true);
      expect(result.approvedByUserId).toBe('approver-1');
    });

    it('should throw NotFoundException if assignment not found', async () => {
      mockUserRoleRepo.findOne.mockResolvedValue(null);
      await expect(service.approveUserRole(assignmentId, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if no permission', async () => {
      mockUserRoleRepo.findOne.mockResolvedValue({
        id: assignmentId,
        scopeType: ScopeType.INSTITUTION,
        scopeId: 'inst-1',
      });
      mockAuthService.authorize.mockResolvedValue({ allowed: false });
      await expect(service.approveUserRole(assignmentId, dto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw BadRequestException if requiresApproval false', async () => {
      mockUserRoleRepo.findOne.mockResolvedValue({ requiresApproval: false });
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      await expect(service.approveUserRole(assignmentId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw ConflictException if already approved', async () => {
      mockUserRoleRepo.findOne.mockResolvedValue({
        requiresApproval: true,
        approvedByUserId: 'someone',
      });
      mockAuthService.authorize.mockResolvedValue({ allowed: true });
      await expect(service.approveUserRole(assignmentId, dto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getUserRoles', () => {
    it('should return active roles when includePending false', async () => {
      const queryBuilder = mockUserRoleRepo.createQueryBuilder();
      queryBuilder.getMany.mockResolvedValue([]);

      await service.getUserRoles(
        'user-1',
        ScopeType.INSTITUTION,
        'inst-1',
        false,
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith('ur.isActive = true');
    });

    it('should include pending when includePending true', async () => {
      const queryBuilder = mockUserRoleRepo.createQueryBuilder();
      queryBuilder.getMany.mockResolvedValue([]);

      await service.getUserRoles(
        'user-1',
        ScopeType.INSTITUTION,
        'inst-1',
        true,
      );
      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        '(ur.isActive = true OR (ur.requiresApproval = true AND ur.approvedByUserId IS NULL))',
      );
    });
  });

  describe('userHasRole', () => {
    it('should return true if user has role', async () => {
      mockRoleRepo.findOne.mockResolvedValue({ id: 'role-1' });
      mockUserRoleRepo.createQueryBuilder().getCount.mockResolvedValue(1);

      const result = await service.userHasRole(
        'user-1',
        'admin',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(result).toBe(true);
    });

    it('should return false if role not found', async () => {
      mockRoleRepo.findOne.mockResolvedValue(null);
      const result = await service.userHasRole(
        'user-1',
        'admin',
        ScopeType.INSTITUTION,
        'inst-1',
      );
      expect(result).toBe(false);
    });
  });
});
