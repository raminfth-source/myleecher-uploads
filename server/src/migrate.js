import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';
import { seed } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const sql = fs.readFileSync(path.join(here, 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('[migrate] schema ready');
  await seed();
  console.log('[migrate] done');
  await pool.end();
}

main().catch((error) => {
  console.error('[migrate] failed', error);
  process.exit(1);
});
