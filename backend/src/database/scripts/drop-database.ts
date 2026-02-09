#!/usr/bin/env node

import * as dotenv from 'dotenv';
dotenv.config();

async function dropDatabase() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error('Usage: npm run db:drop <database-name> [--force]');
    process.exit(1);
  }

  const databaseName = args[0];
  const force = args.includes('--force');

  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    masterDatabase: process.env.MASTER_DB_DATABASE || 'postgres',
  };

  const { Client } = await import('pg');

  const client = new Client({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.username,
    password: dbConfig.password,
    database: dbConfig.masterDatabase,
  });

  try {
    await client.connect();

    // Check if database exists
    const checkQuery = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName],
    );

    if (checkQuery.rowCount === 0) {
      console.log(`⚠️  Database '${databaseName}' does not exist`);
      process.exit(0);
    }

    // Confirm deletion
    if (!force) {
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      const answer = await new Promise<string>((resolve) => {
        readline.question(
          `⚠️  Are you sure you want to delete database '${databaseName}'? (yes/no): `,
          resolve,
        );
      });

      readline.close();

      if (answer.toLowerCase() !== 'yes') {
        console.log('Operation cancelled');
        process.exit(0);
      }
    }

    // Terminate all connections
    await client.query(
      `
      SELECT pg_terminate_backend(pid)
      FROM pg_stat_activity
      WHERE datname = $1 AND pid <> pg_backend_pid()
    `,
      [databaseName],
    );

    // Drop database
    await client.query(`DROP DATABASE IF EXISTS "${databaseName}"`);
    console.log(`✅ Database '${databaseName}' deleted successfully`);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

dropDatabase().catch(console.error);
