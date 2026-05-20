import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as libsignal from '@signalapp/libsignal-client';
import { Device, DeviceSession, DeviceKey, User } from 'src/database/entities';
import { DeviceStatus, DeviceType } from 'src/common/enums';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { KeyType } from 'src/database/entities/device/device-key.entity';

@Injectable()
export class DeviceService {
  constructor(
    @InjectRepository(Device)
    private deviceRepo: Repository<Device>,
    @InjectRepository(DeviceKey)
    private deviceKeyRepo: Repository<DeviceKey>,
    @InjectRepository(DeviceSession)
    private deviceSessionRepo: Repository<DeviceSession>,
  ) {}

  async registerDevice(user: User, dto: RegisterDeviceDto): Promise<Device> {
    const existing = await this.deviceRepo.findOne({
      where: { userId: user.id, deviceId: dto.deviceId },
    });
    if (existing) {
      existing.deviceName = dto.deviceName;
      existing.deviceType = dto.deviceType;
      existing.registrationId = dto.registrationId;
      existing.lastSeenAt = new Date();
      await this.deviceRepo.save(existing);
      await this.updateDeviceKeys(existing.id, dto);
      return existing;
    }
    const device = this.deviceRepo.create({
      user,
      userId: user.id,
      deviceId: dto.deviceId,
      deviceName: dto.deviceName,
      deviceType: dto.deviceType,
      registrationId: dto.registrationId,
    });
    await this.deviceRepo.save(device);
    await this.storeDeviceKeys(device.id, dto);
    return device;
  }

  async getPreKeyBundle(deviceId: string) {
    const device = await this.deviceRepo.findOne({
      where: { id: deviceId, isActive: true },
    });
    if (!device) throw new NotFoundException('Device not found');
    const identityKey = await this.deviceKeyRepo.findOne({
      where: { deviceId, keyType: KeyType.IDENTITY },
    });
    const signedPreKey = await this.deviceKeyRepo.findOne({
      where: { deviceId, keyType: KeyType.SIGNED_PREKEY },
      order: { createdAt: 'DESC' },
    });
    const oneTimePreKey = await this.getAvailableOneTimePreKey(deviceId);
    if (!identityKey || !signedPreKey)
      throw new NotFoundException('Required keys missing');
    if (oneTimePreKey) {
      await this.markOneTimePreKeyUsed(oneTimePreKey.id);
    }
    return {
      registrationId: device.registrationId,
      deviceId: device.id,
      identityKey: identityKey.publicKey,
      signedPreKeyId: signedPreKey.keyId,
      signedPreKey: signedPreKey.publicKey,
      signedPreKeySignature: signedPreKey.signature,
      oneTimePreKeyId: oneTimePreKey?.keyId,
      oneTimePreKey: oneTimePreKey?.publicKey,
    };
  }
  async validateSignedPreKey(
    deviceId: string,
    signedPreKeyId: number,
    publicKey: string,
    signature: string,
  ): Promise<boolean> {
    const identity = await this.deviceKeyRepo.findOne({
      where: { deviceId, keyType: KeyType.IDENTITY },
    });
    if (!identity) return false;
    try {
      const identityPub = libsignal.PublicKey.deserialize(
        Buffer.from(identity.publicKey, 'base64'),
      );
      const signedPub = libsignal.PublicKey.deserialize(
        Buffer.from(publicKey, 'base64'),
      );
      return identityPub.verify(
        signedPub.serialize(),
        Buffer.from(signature, 'base64'),
      );
    } catch {
      return false;
    }
  }



  private async storeDeviceKeys(deviceId: string, dto: RegisterDeviceDto) {
    const identity = this.deviceKeyRepo.create({
      deviceId,
      keyType: KeyType.IDENTITY,
      keyId: 0,
      publicKey: dto.identityPublicKey,
    });
    await this.deviceKeyRepo.save(identity);
    const signed = this.deviceKeyRepo.create({
      deviceId,
      keyType: KeyType.SIGNED_PREKEY,
      keyId: dto.signedPreKey.id,
      publicKey: dto.signedPreKey.publicKey,
      signature: dto.signedPreKey.signature,
    });
    await this.deviceKeyRepo.save(signed);
    const oneTimeKeys = dto.oneTimePreKeys.map((k) =>
      this.deviceKeyRepo.create({
        deviceId,
        keyType: KeyType.ONE_TIME_PREKEY,
        keyId: k.id,
        publicKey: k.publicKey,
      }),
    );
    await this.deviceKeyRepo.save(oneTimeKeys);
  }

 

  private async updateDeviceKeys(deviceId: string, dto: RegisterDeviceDto) {
    // Update only if keys changed (simplified)
    await this.deviceKeyRepo.update(
      { deviceId, keyType: KeyType.IDENTITY },
      { publicKey: dto.identityPublicKey },
    );
    await this.deviceKeyRepo.update(
      { deviceId, keyType: KeyType.SIGNED_PREKEY },
      {
        publicKey: dto.signedPreKey.publicKey,
        signature: dto.signedPreKey.signature,
        keyId: dto.signedPreKey.id,
      },
    );
    // One-time prekeys are not updated; new ones are added
    const newOneTime = dto.oneTimePreKeys.map((k) =>
      this.deviceKeyRepo.create({
        deviceId,
        keyType: KeyType.ONE_TIME_PREKEY,
        keyId: k.id,
        publicKey: k.publicKey,
      }),
    );
    await this.deviceKeyRepo.save(newOneTime);
  }


  async getAvailableOneTimePreKey(deviceId: string): Promise<DeviceKey | null> {
    return this.deviceKeyRepo.findOne({
      where: { deviceId, keyType: KeyType.ONE_TIME_PREKEY, used: false },
      order: { createdAt: 'ASC' },
    });
  }
  
  async getUserDevices(userId: string): Promise<Device[]> {
    return this.deviceRepo.find({
      where: { userId, isActive: true, status: DeviceStatus.ACTIVE },
    });
  }
 async markOneTimePreKeyUsed(preKeyId: string): Promise<void> {
    await this.deviceKeyRepo.update(preKeyId, {
      used: true,
      usedAt: new Date(),
    });
  }

  async getDeviceById(deviceId: string, userId?: string): Promise<Device> {
    const device = await this.deviceRepo.findOne({
      where: { id: deviceId },
      relations: ['user'],
    });
    if (!device) throw new NotFoundException('Device not found');
    if (userId && device.userId !== userId) throw new UnauthorizedException();
    return device;
  }

  async updateLastSeen(deviceId: string, ip?: string) {
    await this.deviceRepo.update(deviceId, {
      lastSeenAt: new Date(),
      lastSeenIp: ip,
    });
  }

  async revokeDevice(deviceId: string, userId: string) {
    const device = await this.getDeviceById(deviceId, userId);
    device.status = DeviceStatus.REVOKED;
    device.isActive = false;
    await this.deviceRepo.save(device);
  }



}
