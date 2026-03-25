import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { CreatePermissionDto, UpdatePermissionDto } from './dto/dto';
import { Permission } from 'src/database/entities';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,
  ) {}

  async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
    const existing = await this.permissionRepo.findOne({
      where: { permissionCode: createPermissionDto.permissionCode },
    });
    if (existing)
      throw new BadRequestException('Permission code already exists');
    const perm = this.permissionRepo.create(createPermissionDto);
    return this.permissionRepo.save(perm);
  }

  async findAll(
    category?: string,
    includeInactive = false,
  ): Promise<Permission[]> {
    const where: any = {};
    if (category) where.permissionCategory = category;
    if (!includeInactive) where.isActive = true;
    return this.permissionRepo.find({ where });
  }
  async find(where: any): Promise<Permission[]> {
    return this.permissionRepo.find({ where });
  }

  async findOne(id: string): Promise<Permission> {
    const perm = await this.permissionRepo.findOne({ where: { id } });
    if (!perm)
      throw new NotFoundException(`Permission with ID ${id} not found`);
    return perm;
  }

  async findByCodes(codes: string[]): Promise<Permission[]> {
    return await this.permissionRepo.find({
      where: { permissionCode: In(codes), isActive: true },
    });
  }
  async findByCode(code: string): Promise<Permission> {
    const permission = await this.permissionRepo.findOne({
      where: { permissionCode: code, isActive: true },
    });
    if (!permission)
      throw new NotFoundException(`Permission with code ${code} not found`);
    return permission;
  }

  async update(
    id: string,
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<Permission> {
    const perm = await this.findOne(id);
    Object.assign(perm, updatePermissionDto);
    return this.permissionRepo.save(perm);
  }

  async remove(id: string): Promise<void> {
    const perm = await this.findOne(id);
    perm.isActive = false;
    await this.permissionRepo.save(perm);
  }
}
