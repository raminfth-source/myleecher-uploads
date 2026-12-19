import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import * as content from './seed-content.js';

async function isEmpty(table) {
  const { rows } = await pool.query(`SELECT count(*)::int AS n FROM ${table}`);
  return rows[0].n === 0;
}

async function insert(table, obj) {
  const keys = Object.keys(obj);
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
  const columns = keys.map((k) => `"${k}"`).join(', ');
  const { rows } = await pool.query(
    `INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`,
    keys.map((k) => obj[k]),
  );
  return rows[0];
}

export async function seed() {
  if (await isEmpty('profile')) {
    await insert('profile', content.profile);
    console.log('[seed] profile');
  }

  if (await isEmpty('research_areas')) {
    for (const row of content.researchAreas) await insert('research_areas', row);
    console.log('[seed] research areas');
  }

  if (await isEmpty('categories')) {
    for (const row of content.categories) await insert('categories', row);
    console.log('[seed] categories');
  }

  if (await isEmpty('articles')) {
    const { rows: cats } = await pool.query('SELECT id, kind, slug FROM categories');
    for (const article of content.articles) {
      const category = cats.find((c) => c.kind === article.kind && c.slug === article.category_slug);
      const { category_slug, ...rest } = article;
      await insert('articles', { ...rest, category_id: category ? category.id : null });
    }
    console.log('[seed] articles');
  }

  if (await isEmpty('publications')) {
    for (const row of content.publications) await insert('publications', row);
    console.log('[seed] publications');
  }

  if (await isEmpty('academic_metrics')) {
    await insert('academic_metrics', { id: 1, ...content.metrics });
    console.log('[seed] academic metrics');
  }

  if (await isEmpty('research_projects')) {
    for (const row of content.projects) await insert('research_projects', row);
    console.log('[seed] research projects');
  }

  if (await isEmpty('cv_entries')) {
    for (const row of content.cvEntries) await insert('cv_entries', row);
    console.log('[seed] cv entries');
  }

  if (await isEmpty('skills')) {
    for (const row of content.skills) await insert('skills', row);
    console.log('[seed] skills');
  }

  if (await isEmpty('services')) {
    for (const row of content.services) await insert('services', row);
    console.log('[seed] services');
  }

  if (await isEmpty('social_links')) {
    for (const row of content.socialLinks) await insert('social_links', row);
    console.log('[seed] social links');
  }

  for (const [key, value] of Object.entries(content.settings)) {
    await pool.query('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [key, value]);
  }

  if (await isEmpty('users')) {
    const email = process.env.ADMIN_EMAIL || 'admin@raminfathian.com';
    const password = process.env.ADMIN_PASSWORD || 'RaminAdmin2025!';
    const password_hash = await bcrypt.hash(password, 10);
    await insert('users', { email, password_hash, name: 'Ramin Fathian', role: 'admin' });
    console.log(`[seed] administrator account created for ${email}`);
  }
}
