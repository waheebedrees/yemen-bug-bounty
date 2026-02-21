import { Client } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

async function runSql() {
  const sqlFile = process.argv[2];
  if (!sqlFile) {
    console.error('Please provide a SQL file path as an argument.');
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), sqlFile);
  if (!fs.existsSync(filePath)) {
    console.error(`SQL file not found: ${filePath}`);
    process.exit(1);
  }

  console.log(`Running SQL file: ${sqlFile}...`);

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'my_new_database',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    const sql =
      "SELECT phoneNumber FROM users WHERE email = 'admin@3zerostrike.com';";

    // Execute the SQL
    await client.query(sql);

    console.log(' SQL execution complete!');
  } catch (error: any) {
    console.error('❌ SQL execution failed:', error.message);

    // If the error has a position, show the location in the file
    if (error.position) {
      const position = parseInt(error.position, 10);
      if (!isNaN(position)) {
        const sql = fs.readFileSync(filePath, 'utf8');
        // Find line and column from position
        let line = 1;
        let col = 1;
        for (let i = 0; i < position - 1 && i < sql.length; i++) {
          if (sql[i] === '\n') {
            line++;
            col = 1;
          } else {
            col++;
          }
        }

        console.error(`\nError near line ${line}, column ${col}:`);

        // Show surrounding lines
        const lines = sql.split('\n');
        const startLine = Math.max(1, line - 3);
        const endLine = Math.min(lines.length, line + 3);

        for (let i = startLine; i <= endLine; i++) {
          const lineNum = i.toString().padStart(4, ' ');
          const prefix = i === line ? '👉 ' : '   ';
          console.error(`${prefix}${lineNum}: ${lines[i - 1]}`);
          if (i === line) {
            // Show a caret pointing to the column
            console.error(`      ${' '.repeat(col - 1)}^`);
          }
        }
      }
    }

    // Also print the full error object for debugging
    console.error('\nFull error details:', error);
  } finally {
    await client.end();
  }
}

runSql();
