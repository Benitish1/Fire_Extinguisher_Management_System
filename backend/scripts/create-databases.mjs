#!/usr/bin/env node
/**
 * Create the shared PostgreSQL database for the whole system (`fems_db`).
 * Connects to the default "postgres" database and issues CREATE DATABASE,
 * skipping it if it already exists. All services share this one database and
 * each owns its own tables within it.
 *
 * Credentials are read from env vars (or defaults): PGHOST, PGPORT, PGUSER,
 * PGPASSWORD. Example (PowerShell):
 *   $env:PGUSER="postgres"; $env:PGPASSWORD="yourpass"; npm run db:create
 *
 * Usage: npm run db:create   (from backend/)
 */
import pg from 'pg';

const { Client } = pg;

// Single shared database for the whole system — every service owns its own
// tables inside it (no per-service databases).
const DATABASES = ['fems_db'];

const config = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: 'postgres',
};

const client = new Client(config);

try {
  await client.connect();
  console.log(`Connected to PostgreSQL at ${config.host}:${config.port} as ${config.user}\n`);

  for (const db of DATABASES) {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [db]);
    if (rowCount) {
      console.log(`= exists  ${db}`);
    } else {
      // DB names here are from a fixed all-list, safe to interpolate.
      await client.query(`CREATE DATABASE ${db}`);
      console.log(`+ created ${db}`);
    }
  }
  console.log('\nAll databases ready.');
} catch (err) {
  console.error(`\nFailed: ${err.message}`);
  console.error('Tip: set PGUSER/PGPASSWORD env vars, or create the databases manually in pgAdmin.');
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
