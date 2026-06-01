#!/usr/bin/env node
/**
 * Generate each service's .env from its .env.example (only if missing).
 * Keeps shared secrets (JWT_SECRET, INTERNAL_API_KEY) consistent because every
 * .env.example ships with the same default — edit them once after generation.
 *
 * Usage: npm run setup:env   (from backend/)
 */
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const servicesDir = path.resolve(__dirname, '../services');

const services = await fs.readdir(servicesDir);
let created = 0;
let skipped = 0;

for (const svc of services) {
  const dir = path.join(servicesDir, svc);
  const stat = await fs.stat(dir).catch(() => null);
  if (!stat?.isDirectory()) continue;

  const example = path.join(dir, '.env.example');
  const target = path.join(dir, '.env');

  const hasExample = await fs.access(example).then(() => true).catch(() => false);
  if (!hasExample) continue;

  const exists = await fs.access(target).then(() => true).catch(() => false);
  if (exists) {
    console.log(`= skip   ${svc}/.env (already exists)`);
    skipped += 1;
    continue;
  }

  await fs.copyFile(example, target);
  console.log(`+ create ${svc}/.env`);
  created += 1;
}

console.log(`\nDone. Created ${created}, skipped ${skipped}.`);
console.log('Next: edit DB_USER / DB_PASSWORD in each service .env to match your local PostgreSQL.');
