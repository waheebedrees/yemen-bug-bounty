#!/usr/bin/env node

import { Client } from 'pg';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function createDatabase() {
  // Get arguments
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error('Usage: npm run db:create <database-name> [options]');
    console.error('Options:');
    console.error('  --encoding=utf8');
    console.error('  --collation=en_US.utf8');
    console.error('  --owner=username');
    console.error('  --template=template1');
    console.error('  --connection-limit=100');
    process.exit(1);
  }

  const databaseName = args[0];

  // Parse options
  const options: any = {};
  args.slice(1).forEach((arg) => {
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      options[key] = value || true;
    }
  });

  console.log(`Creating database '${databaseName}'...`);

  // Create PostgreSQL client
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: 'postgres', // Connect to default database to create new one
  });

  try {
    await client.connect();
    console.log('✅ Connected to PostgreSQL');

    // Check if database already exists
    const checkResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName],
    );

    if (checkResult.rowCount > 0) {
      console.log(`⚠️  Database '${databaseName}' already exists`);
      await client.end();
      process.exit(0);
    }

    // Build CREATE DATABASE query
    let query = `CREATE DATABASE "${databaseName}"`;

    if (options.encoding) {
      query += ` ENCODING = '${options.encoding}'`;
    }

    if (options.collation) {
      query += ` LC_COLLATE = '${options.collation}'`;
    }

    if (options.template) {
      query += ` TEMPLATE = ${options.template}`;
    }

    if (options.owner) {
      query += ` OWNER = ${options.owner}`;
    }

    if (options['connection-limit']) {
      query += ` CONNECTION LIMIT = ${options['connection-limit']}`;
    }

    // Execute query
    await client.query(query);
    console.log(`✅ Database '${databaseName}' created successfully`);

    // Grant privileges if owner specified
    if (options.owner) {
      await client.query(
        `GRANT ALL PRIVILEGES ON DATABASE "${databaseName}" TO ${options.owner}`,
      );
      console.log(`✅ Privileges granted to ${options.owner}`);
    }

    // Create common extensions
    const newClient = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: databaseName,
    });

    await newClient.connect();

    const extensions = [
      'uuid-ossp', // UUID generation
      'pgcrypto', // Cryptographic functions
      'citext', // Case-insensitive text
    ];

    for (const extension of extensions) {
      try {
        await newClient.query(`CREATE EXTENSION IF NOT EXISTS "${extension}"`);
        console.log(`✅ Extension '${extension}' created`);
      } catch (error) {
        console.log(
          `⚠️  Could not create extension '${extension}': ${error.message}`,
        );
      }
    }

    await newClient.end();
  } catch (error) {
    console.error(`❌ Failed to create database: ${error.message}`);
    process.exit(1);
  } finally {
    await client.end();
  }
}

createDatabase();
