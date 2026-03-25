import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

async function inspectPhoneNumber() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME, // Use the same DB as your app!
  });

  try {
    await client.connect();
    console.log(' Connected to database');

    // 1. Check the column data type
    const typeResult = await client.query(`
  UPDATE "role_permissions"
  SET "scope_id" = '00000000-0000-0000-0000-000000000000'
  WHERE "scope_id" IS NULL
      `);

    console.log(typeResult);
    // If it's a Buffer, you'll see something like <Buffer ...> or a hex string
    // If it's a plain string, encryption is not applied.
  } catch (error) {
    console.error(' Error:', error.message);
    console.error(error);
  } finally {
    await client.end();
  }
}

inspectPhoneNumber();
