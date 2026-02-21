// import { Client } from 'pg';
// import * as fs from 'fs';
// import * as path from 'path';
// import * as dotenv from 'dotenv';

// dotenv.config();

// async function runSql() {

//     const client = new Client({
//         host: process.env.DB_HOST || 'localhost',
//         port: parseInt(process.env.DB_PORT || '5432', 10),
//         user: process.env.DB_USER || 'postgres',
//         password: process.env.DB_PASSWORD || 'postgres',
//         database: process.env.DB_NAME || 'my_new_database',
//     });

//     try {
//         await client.connect();
//         console.log('Connected to database');
//         const sql = "SELECT phoneNumber FROM users WHERE email = 'admin@3zerostrike.com';"

//         // Execute the SQL
//         const result  =  await client.query(sql);

//         console.log("result", result);
//         console.log(' SQL execution complete!');
//     } catch (error: any) {
//         console.error('❌ SQL execution failed:', error.message);
//         // Also print the full error object for debugging
//         console.error('\nFull error details:', error);
//     } finally {
//         await client.end();
//     }
// }

// runSql();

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
-- Check user_roles
SELECT * FROM user_roles WHERE user_id = 'd43ad0a2-e66c-4eed-8149-fbb6af60443a'::text;


      `);


      console.log(typeResult)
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
