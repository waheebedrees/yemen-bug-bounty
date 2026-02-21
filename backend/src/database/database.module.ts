import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { databaseConfig, DatabaseConfig } from './config/database.config';
import * as entities from './entities';
import path from 'path';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: function (configService: ConfigService) {
        const config = databaseConfig() as DatabaseConfig;
        return {
          namingStrategy: new SnakeNamingStrategy(),
          type: 'postgres',
          host: config.host,
          port: config.port,
          username: config.username,
          password: config.password,
          database: config.database,
          entities: Object.values(entities),
          migrationsTableName: config.migrationsTableName,
          migrationsRun: config.migrationsRun,
          synchronize:
            process.env.NODE_ENV === 'production' ? config.synchronize : true,
          // logging: process.env.NODE_ENV === 'production' ? config.logging : true,
          poolSize: config.maxConnections,
        };
      },

      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature(Object.values(entities)),
  ],
  providers: [],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}


