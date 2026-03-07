import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as path from 'path';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
  maxConnections: number;
  sslEnabled: boolean;
  migrationsTableName: string;
  migrationsRun: boolean;
  autoLoadEntities: boolean;
}

export const databaseConfig = registerAs('database', () => ({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.DB_LOGGING === 'true',
  maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '100', 10),
  sslEnabled: process.env.DB_SSL_ENABLED === 'true',
  migrationsTableName:
    process.env.TYPEORM_MIGRATIONS_TABLE_NAME || 'migrations',
  migrationsRun: process.env.TYPEORM_MIGRATIONS_RUN === 'true',
  autoLoadEntities: true,
}));

export const getTypeOrmConfig = (): TypeOrmModuleOptions => {
  const config = databaseConfig() as DatabaseConfig;
  return {
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.username,
    password: config.password,
    database: config.database,
    entities: [path.join(__dirname, '../**/*.entity{.ts,.js}')],
    migrations: [path.join(__dirname, '../database/migrations/*{.ts,.js}')],
    migrationsTableName: config.migrationsTableName,
    migrationsRun: config.migrationsRun,
    synchronize: config.synchronize && process.env.NODE_ENV !== 'production',
    logging: config.logging,
    poolSize: config.maxConnections,
  };
};

export const getMasterDatabaseConfig = (): TypeOrmModuleOptions => {
  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.MASTER_DB_DATABASE || 'postgres',
    synchronize: false,
    logging: false,
  };
};

// database.config.ts
import { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import * as entities from '../entities'; // adjust path

export function getDataSourceOptions(): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'my_database',
    entities: Object.values(entities),
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
    migrationsRun: false,
  };
}
