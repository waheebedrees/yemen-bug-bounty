import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import {
  SystemRole,
  RolePermission,
  User,
  Permission,
  YemeniBank,
  YemeniUniversity,
  YemeniHoliday,
} from 'src/database/entities';
import { AccountStatus, SecurityLevel } from '../../common/enums/enums';

import { ScopeType } from 'src/common/enums';
import {
  ROLES_DATA,
  PERMISSIONS_DATA,
  ROLE_PERMISSIONS_MAP,
  UNIVERSITIES_DATA,
  BANKS_DATA,
  HOLIDAYS_DATA,
} from './data/data';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(SystemRole)
    private roleRepo: Repository<SystemRole>,
    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,
    @InjectRepository(RolePermission)
    private rolePermissionRepo: Repository<RolePermission>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(YemeniUniversity)
    private universityRepo: Repository<YemeniUniversity>,
    @InjectRepository(YemeniBank)
    private bankRepo: Repository<YemeniBank>,
    @InjectRepository(YemeniHoliday)
    private holidayRepo: Repository<YemeniHoliday>,
  ) {}

  async onApplicationBootstrap() {
    // Automatically run seed on startup in development environment
    if (process.env.NODE_ENV !== 'production') {
      this.logger.log('Running database seeder...');
      await this.seed();
    }
  }

  async seed() {
    await this.seedRoles();
    await this.seedPermissions();
    await this.seedRolePermissions();
    await this.seedAdminUsers();
    await this.seedYemeniUniversities();
    await this.seedYemeniBanks();
    await this.seedYemeniHolidays();
    this.logger.log('Seeding completed.');
  }

  private async seedRoles() {
    for (const roleData of ROLES_DATA) {
      const exists = await this.roleRepo.findOne({
        where: { roleCode: roleData.roleCode },
      });
      if (!exists) {
        const role = this.roleRepo.create(roleData);
        await this.roleRepo.save(role);
        this.logger.log(`Created role: ${roleData.roleCode}`);
      }
    }
  }

  private async seedPermissions() {
    for (const permData of PERMISSIONS_DATA) {
      const exists = await this.permissionRepo.findOne({
        where: { permissionCode: permData.permissionCode },
      });
      if (!exists) {
        const perm = this.permissionRepo.create(permData);
        await this.permissionRepo.save(perm);
        this.logger.log(`Created permission: ${permData.permissionCode}`);
      }
    }
  }

  private async seedRolePermissions() {
    // Fetch all roles and permissions for mapping
    const roles = await this.roleRepo.find();
    const permissions = await this.permissionRepo.find();

    for (const [roleCode, permCodes] of Object.entries(ROLE_PERMISSIONS_MAP)) {
      const role = roles.find((r) => r.roleCode === roleCode);
      if (!role) {
        this.logger.warn(
          `Role ${roleCode} not found, skipping permission assignment`,
        );
        continue;
      }

      for (const permCode of permCodes) {
        const permission = permissions.find(
          (p) => p.permissionCode === permCode,
        );
        if (!permission) {
          this.logger.warn(`Permission ${permCode} not found, skipping`);
          continue;
        }

        const exists = await this.rolePermissionRepo.findOne({
          where: {
            roleId: role.id,
            permissionId: permission.id,
          },
        });
        if (!exists) {
          const rp = this.rolePermissionRepo.create({
            roleId: role.id,
            permissionId: permission.id,
            grantedAt: new Date(),
            scopeType: ScopeType.GLOBAL,
            isActive: true,
          });
          await this.rolePermissionRepo.save(rp);
          this.logger.log(
            `Assigned permission ${permCode} to role ${roleCode}`,
          );
        }
      }
    }
  }

  private async seedAdminUsers() {
    const adminRole = await this.roleRepo.findOne({
      where: { roleCode: 'PLATFORM_ADMIN' },
    });
    const complianceRole = await this.roleRepo.findOne({
      where: { roleCode: 'COMPLIANCE_OFFICER' },
    });

    // Admin user
    const adminExists = await this.userRepo.findOne({
      where: { username: 'admin' },
    });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('ChangeMe123!@#', 10);
      const admin = this.userRepo.create({
        username: 'admin',
        email: 'admin@yemen-bug-bounty.ye',
        passwordHash: hashedPassword,
        passwordVersion: 1,
        passwordChangedAt: new Date(),
        passwordExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        phoneNumberHash: 'encrypted_phone', // Placeholder
        phoneVerified: true,
        accountStatus: AccountStatus.ACTIVE,
        securityLevel: SecurityLevel.CRITICAL,
        acceptedYemeniTerms: true,
        yemeniTermsVersion: 1,
        yemeniTermsAcceptedAt: new Date(),
        reputationScore: 1000,
      });
      const savedAdmin = await this.userRepo.save(admin);

      // Assign admin role
      await this.userRepo
        .createQueryBuilder()
        .relation(User, 'roles')
        .of(savedAdmin.id)
        .add(adminRole?.id);

      this.logger.log('Created admin user: admin / ChangeMe123!@#');
    }

    // Compliance officer user
    const complianceExists = await this.userRepo.findOne({
      where: { username: 'compliance' },
    });
    if (!complianceExists) {
      const hashedPassword = await bcrypt.hash('ChangeMe456!@#', 10);
      const compliance = this.userRepo.create({
        username: 'compliance',
        email: 'compliance@yemen-bug-bounty.ye',
        passwordHash: hashedPassword,
        passwordVersion: 1,
        passwordChangedAt: new Date(),
        passwordExpiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        phoneNumberHash: 'encrypted_phone',
        phoneVerified: true,
        accountStatus: AccountStatus.ACTIVE,
        securityLevel: SecurityLevel.CRITICAL,
        acceptedYemeniTerms: true,
        yemeniTermsVersion: 1,
        yemeniTermsAcceptedAt: new Date(),
        reputationScore: 1000,
      });
      const savedCompliance = await this.userRepo.save(compliance);

      // Assign compliance roles
      await this.userRepo
        .createQueryBuilder()
        .relation(User, 'roles')
        .of(savedCompliance.id)
        .add(complianceRole?.id);

      this.logger.log('Created compliance user: compliance / ChangeMe456!@#');
    }
  }

  private async seedYemeniUniversities() {
    for (const uniData of UNIVERSITIES_DATA) {
      const exists = await this.universityRepo.findOne({
        where: { id: uniData.id },
      });
      if (!exists) {
        const uni = this.universityRepo.create(uniData);
        await this.universityRepo.save(uni);
        this.logger.log(`Created university: ${uniData.name}`);
      }
    }
  }

  private async seedYemeniBanks() {
    for (const bankData of BANKS_DATA) {
      const exists = await this.bankRepo.findOne({
        where: { bankCode: bankData.bankCode },
      });
      if (!exists) {
        const bank = this.bankRepo.create(bankData);
        await this.bankRepo.save(bank);
        this.logger.log(`Created bank: ${bankData.name}`);
      }
    }
  }

  private async seedYemeniHolidays() {
    for (const holidayData of HOLIDAYS_DATA) {
      // Use unique constraint on holidayDate and holidayName
      const exists = await this.holidayRepo.findOne({
        where: {
          holidayDate: holidayData.holidayDate,
          holidayName: holidayData.holidayName,
        },
      });
      if (!exists) {
        const holiday = this.holidayRepo.create(holidayData);
        await this.holidayRepo.save(holiday);
        this.logger.log(`Created holiday: ${holidayData.holidayName}`);
      }
    }
  }
}
