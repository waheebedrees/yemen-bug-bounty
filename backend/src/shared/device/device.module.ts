import { Module } from '@nestjs/common';
import { DeviceService } from './device.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device, DeviceSession, DeviceKey, User } from 'src/database/entities';

@Module({
  imports:[
          TypeOrmModule.forFeature([Device, DeviceSession, DeviceKey, User ]),
  ],

  
  providers: [DeviceService],
  exports:[
    DeviceService
  ]
})
export class DeviceModule {}
