import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { databaseConfig, DatabaseConfig } from './config/database.config';
import { entityClasses } from './entities';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const config = databaseConfig() as DatabaseConfig;
        return {
          namingStrategy: new SnakeNamingStrategy(),
          type: 'postgres',
          host: config.host,
          port: config.port,
          username: config.username,
          password: config.password,
          database: config.database,
          entities: entityClasses, // <-- use the array
          migrationsTableName: config.migrationsTableName,
          migrationsRun: config.migrationsRun,
          synchronize:
            process.env.NODE_ENV === 'production' ? config.synchronize : true,
          // logging: true, // or ['query', 'error']
          // synchronize: true, // keep true for now, but we'll see the queries
          poolSize: config.maxConnections,
        };
      },
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature(entityClasses), // <-- use the array here too
  ],
})
export class DatabaseModule {}
