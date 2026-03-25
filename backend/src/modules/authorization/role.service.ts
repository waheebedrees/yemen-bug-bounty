// import {
//   Injectable,
//   NotFoundException,
//   BadRequestException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { In, Repository } from 'typeorm';
// import {
//   CreateRoleDto,
//   UpdateRoleDto,
//   AssignPermissionsToRoleDto,
// } from './dto/dto';
// import { Permission, RolePermission, SystemRole } from 'src/database/entities';
// import { ScopeType } from 'src/common/enums';

// @Injectable()
// export class RoleService {
//   constructor(
//     @InjectRepository(SystemRole)
//     private systemRoleRepo: Repository<SystemRole>,
//     @InjectRepository(RolePermission)
//     private rolePermissionRepo: Repository<RolePermission>,
//   ) {}

//   async create(createRoleDto: CreateRoleDto): Promise<SystemRole> {
//     const existing = await this.systemRoleRepo.findOne({
//       where: { roleCode: createRoleDto.roleCode },
//     });
//     if (existing) throw new BadRequestException('Role code already exists');
//     const role = this.systemRoleRepo.create(createRoleDto);
//     return this.systemRoleRepo.save(role);
//   }

//   async findAll(includeInactive = false): Promise<SystemRole[]> {
//     const where = includeInactive ? {} : { isActive: true };
//     return this.systemRoleRepo.find({ where });
//   }

//   async findOne(id: string): Promise<SystemRole> {
//     const role = await this.systemRoleRepo.findOne({ where: { id } });
//     if (!role) throw new NotFoundException(`Role with ID ${id} not found`);
//     return role;
//   }

//   async getDefaultRole(): Promise<SystemRole[]> {
//     const defaultRoles = await this.systemRoleRepo.find({
//       where: { isDefaultRole: true },
//     });
//     return defaultRoles;
//   }

//   async findRoleByCode(roleCode: string): Promise<SystemRole> {
//     const role = await this.systemRoleRepo.findOne({ where: { roleCode } });
//     if (!role)
//       throw new NotFoundException(`Role with ID ${roleCode} not found`);
//     return role;
//   }
//   async update(id: string, updateRoleDto: UpdateRoleDto): Promise<SystemRole> {
//     const role = await this.findOne(id);
//     Object.assign(role, updateRoleDto);
//     return this.systemRoleRepo.save(role);
//   }

//   async remove(id: string): Promise<void> {
//     const role = await this.findOne(id);
//     if (role.isSystemRole)
//       throw new BadRequestException('Cannot delete system role');
//     role.isActive = false;
//     await this.systemRoleRepo.save(role);
//   }

//   async assignPermissions(
//     roleId: string,
//     dto: AssignPermissionsToRoleDto,
//   ): Promise<void> {
//     const role = await this.findOne(roleId);
//     const {
//       permissionIds,
//       scopeType = ScopeType.GLOBAL,
//       scopeId,
//       grantedByUserId,
//       grantReason,
//       expiresAt,
//     } = dto;

//     // Remove existing assignments for this scope
//     // await this.rolePermissionRepo.delete({
//     //   roleId,
//     //   scopeType,
//     //   scopeId: scopeId,
//     // });

//     // // Create new assignments
//     // const assignments = permissionIds.map((permissionId) =>
//     //   this.rolePermissionRepo.create({
//     //     roleId,
//     //     permissionId,
//     //     scopeType,
//     //     scopeId,
//     //     grantedByUserId,
//     //     grantReason,
//     //     expiresAt,
//     //     isActive: true,
//     //   }),
//     // );

//     // await this.rolePermissionRepo.save(assignments);
//   }

//   async getPermissions(
//     roleId: string,
//     scopeType?: string,
//     scopeId?: string,
//   ): Promise<Permission[]> {
//     const qb = this.rolePermissionRepo
//       .createQueryBuilder('rp')
//       .leftJoinAndSelect('rp.permission', 'permission')
//       .where('rp.roleId = :roleId', { roleId })
//       .andWhere('rp.isActive = true')
//       .andWhere('(rp.expiresAt IS NULL OR rp.expiresAt > NOW())');

//     if (scopeType) {
//       qb.andWhere('rp.scopeType = :scopeType', { scopeType });
//     } else {
//       qb.andWhere('rp.scopeType = :global', { global: 'GLOBAL' });
//     }

//     if (scopeId) {
//       qb.andWhere('rp.scopeId = :scopeId', { scopeId });
//     } else {
//       qb.andWhere('rp.scopeId IS NULL');
//     }

//     const rolePerms = await qb.getMany();
//     return rolePerms.map((rp) => rp.permission);
//   }
// }
