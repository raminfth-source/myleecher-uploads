import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import express from 'express';
import multer from 'multer';
import { requireAuth, signToken } from './auth.js';
import { one, q } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(express.json({ limit: '8mb' }));
app.set('trust proxy', true);

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

app.get('/api/health', wrap(async (_req, res) => {
  await q('SELECT 1');
  res.json({ status: 'ok' });
}));

app.use('/api/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: true }));

app.get('/api/public/bootstrap', wrap(async (_req, res) => {
  const [profile, researchAreas, categories, socialLinks, settings, metrics] = await Promise.all([
    one('SELECT * FROM profile WHERE id = 1'),
    q('SELECT * FROM research_areas ORDER BY sort_order, id'),
    q('SELECT * FROM categories ORDER BY kind, sort_order, id'),
    q('SELECT * FROM social_links ORDER BY sort_order, id'),
    q('SELECT key, value FROM settings'),
    one('SELECT * FROM academic_metrics WHERE id = 1'),
  ]);
  res.json({
    profile,
    researchAreas: researchAreas.rows,
    categories: categories.rows,
    socialLinks: socialLinks.rows,
    settings: Object.fromEntries(settings.rows.map((r) => [r.key, r.value])),
    metrics,
  });
}));

app.get('/api/public/articles', wrap(async (req, res) => {
  const { kind, category, q: search, featured, limit } = req.query;
  const where = ["a.status = 'published'"];
  const params = [];
  if (kind) {
    params.push(kind);
    where.push(`a.kind = $${params.length}`);
  }
  if (category) {
    params.push(category);
    where.push(`c.slug = $${params.length}`);
  }
  if (featured === 'true') where.push('a.featured = true');
  if (search) {
    params.push(`%${search}%`);
    where.push(`(a.title_en ILIKE $${params.length} OR a.title_fa ILIKE $${params.length} OR a.excerpt_en ILIKE $${params.length} OR a.tags ILIKE $${params.length})`);
  }
  const max = Math.min(Number(limit) || 60, 200);
  const { rows } = await q(
    `SELECT a.id, a.kind, a.slug, a.title_en, a.title_fa, a.subtitle_en, a.subtitle_fa, a.excerpt_en, a.excerpt_fa,
            a.cover_url, a.author_en, a.author_fa, a.tags, a.reading_minutes, a.featured, a.published_at, a.updated_at,
            c.slug AS category_slug, c.name_en AS category_name_en, c.name_fa AS category_name_fa
     FROM articles a LEFT JOIN categories c ON c.id = a.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY a.featured DESC, a.published_at DESC
     LIMIT ${max}`,
    params,
  );
  res.json(rows);
}));

app.get('/api/public/articles/:kind/:slug', wrap(async (req, res) => {
  const article = await one(
    `SELECT a.*, c.slug AS category_slug, c.name_en AS category_name_en, c.name_fa AS category_name_fa
     FROM articles a LEFT JOIN categories c ON c.id = a.category_id
     WHERE a.kind = $1 AND a.slug = $2 AND a.status = 'published'`,
    [req.params.kind, req.params.slug],
  );
  if (!article) return res.status(404).json({ error: 'Article not found' });
  const related = await q(
    `SELECT a.id, a.kind, a.slug, a.title_en, a.title_fa, a.excerpt_en, a.excerpt_fa, a.cover_url, a.reading_minutes, a.published_at,
            c.name_en AS category_name_en, c.name_fa AS category_name_fa
     FROM articles a LEFT JOIN categories c ON c.id = a.category_id
     WHERE a.status = 'published' AND a.id <> $1 AND (a.kind = $2 OR a.category_id = $3)
     ORDER BY a.kind = $2 DESC, a.published_at DESC LIMIT 3`,
    [article.id, article.kind, article.category_id],
  );
  res.json({ article, related: related.rows });
}));

app.get('/api/public/publications', wrap(async (req, res) => {
  const { q: search, year, type, sort } = req.query;
  const where = ['TRUE'];
  const params = [];
  if (search) {
    params.push(`%${search}%`);
    where.push(`(title ILIKE $${params.length} OR authors ILIKE $${params.length} OR doi ILIKE $${params.length} OR pmid ILIKE $${params.length} OR keywords ILIKE $${params.length})`);
  }
  if (year) {
    params.push(Number(year));
    where.push(`year = $${params.length}`);
  }
  if (type) {
    params.push(type);
    where.push(`pub_type = $${params.length}`);
  }
  const order = sort === 'oldest' ? 'year ASC NULLS LAST, id ASC'
    : sort === 'citations' ? 'citations DESC NULLS LAST, year DESC NULLS LAST'
      : 'year DESC NULLS LAST, id DESC';
  const { rows } = await q(`SELECT * FROM publications WHERE ${where.join(' AND ')} ORDER BY ${order}`, params);
  const years = await q('SELECT DISTINCT year FROM publications WHERE year IS NOT NULL ORDER BY year DESC');
  const types = await q('SELECT DISTINCT pub_type FROM publications ORDER BY pub_type');
  res.json({ items: rows, years: years.rows.map((r) => r.year), types: types.rows.map((r) => r.pub_type) });
}));

app.get('/api/public/publications/:id', wrap(async (req, res) => {
  const publication = await one('SELECT * FROM publications WHERE id = $1', [Number(req.params.id)]);
  if (!publication) return res.status(404).json({ error: 'Publication not found' });
  const related = await q(
    'SELECT id, title, authors, journal, year, pub_type FROM publications WHERE id <> $1 ORDER BY (pub_type = $2) DESC, year DESC NULLS LAST LIMIT 3',
    [publication.id, publication.pub_type],
  );
  res.json({ publication, related: related.rows });
}));

app.get('/api/public/projects', wrap(async (_req, res) => {
  const { rows } = await q('SELECT * FROM research_projects ORDER BY sort_order, id');
  res.json(rows);
}));

app.get('/api/public/projects/:slug', wrap(async (req, res) => {
  const project = await one('SELECT * FROM research_projects WHERE slug = $1', [req.params.slug]);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  const related = await q('SELECT id, slug, title_en, title_fa, summary_en, summary_fa, status, image_url FROM research_projects WHERE id <> $1 ORDER BY sort_order LIMIT 3', [project.id]);
  res.json({ project, related: related.rows });
}));

app.get('/api/public/cv', wrap(async (_req, res) => {
  const [entries, skills, publications, profile, metrics] = await Promise.all([
    q('SELECT * FROM cv_entries ORDER BY sort_order, id'),
    q('SELECT * FROM skills ORDER BY sort_order, id'),
    q('SELECT id, title, authors, journal, year, volume, issue, pages, doi, pmid, pub_type FROM publications ORDER BY year DESC NULLS LAST, id DESC'),
    one('SELECT * FROM profile WHERE id = 1'),
    one('SELECT * FROM academic_metrics WHERE id = 1'),
  ]);
  res.json({ entries: entries.rows, skills: skills.rows, publications: publications.rows, profile, metrics });
}));

app.get('/api/public/services', wrap(async (_req, res) => {
  const { rows } = await q("SELECT * FROM services WHERE status = 'published' ORDER BY sort_order, id");
  res.json(rows);
}));

app.get('/api/public/services/:slug', wrap(async (req, res) => {
  const service = await one('SELECT * FROM services WHERE slug = $1', [req.params.slug]);
  if (!service) return res.status(404).json({ error: 'Service not found' });
  res.json(service);
}));

app.get('/api/public/metrics', wrap(async (_req, res) => {
  res.json(await one('SELECT * FROM academic_metrics WHERE id = 1'));
}));

/* Contact form: validation, honeypot and a simple in-memory rate limit. */
const recentSubmissions = new Map();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;

app.post('/api/public/contact', wrap(async (req, res) => {
  const { name, email, subject, category, message, website } = req.body || {};
  if (website) return res.json({ ok: true }); // honeypot: silently accept bots
  const clean = (v) => (typeof v === 'string' ? v.trim() : '');
  const payload = {
    name: clean(name).slice(0, 200),
    email: clean(email).slice(0, 200),
    subject: clean(subject).slice(0, 200),
    category: clean(category).slice(0, 60) || 'general',
    message: clean(message).slice(0, 5000),
  };
  if (!payload.name || !payload.email || !payload.message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const hits = (recentSubmissions.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX) {
    return res.status(429).json({ error: 'Too many messages from this address. Please try again later.' });
  }
  hits.push(now);
  recentSubmissions.set(ip, hits);

  await q(
    'INSERT INTO contact_messages (name, email, subject, category, message) VALUES ($1,$2,$3,$4,$5)',
    [payload.name, payload.email, payload.subject, payload.category, payload.message],
  );
  res.json({ ok: true });
}));

app.get('/api/public/sitemap.xml', wrap(async (_req, res) => {
  const base = (process.env.PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const [articles, projects, publications, services] = await Promise.all([
    q("SELECT kind, slug, updated_at FROM articles WHERE status = 'published'"),
    q('SELECT slug FROM research_projects'),
    q('SELECT id FROM publications'),
    q("SELECT slug FROM services WHERE status = 'published'"),
  ]);
  const paths = ['/', '/about', '/neuroscience', '/medicine', '/research', '/publications', '/business', '/cv', '/contact'];
  const urls = [];
  for (const p of paths) {
    urls.push([p, '1.0']);
    urls.push([`/fa${p === '/' ? '' : p}`, '0.9']);
  }
  for (const a of articles.rows) {
    urls.push([`/${a.kind}/${a.slug}`, '0.8']);
    urls.push([`/fa/${a.kind}/${a.slug}`, '0.7']);
  }
  for (const p of projects.rows) urls.push([`/research/${p.slug}`, '0.7']);
  for (const p of publications.rows) urls.push([`/publications/${p.id}`, '0.6']);
  for (const s of services.rows) urls.push([`/business/${s.slug}`, '0.6']);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(([p, priority]) => `  <url><loc>${base}${p}</loc><priority>${priority}</priority></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(body);
}));

/* ------------------------------------------------------------------ */
/* Authentication                                                      */
/* ------------------------------------------------------------------ */

app.post('/api/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
  const user = await one('SELECT * FROM users WHERE lower(email) = lower($1)', [String(email).trim()]);
  if (!user) return res.status(401).json({ error: 'Invalid credentials.' });
  const ok = await bcrypt.compare(String(password), user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials.' });
  res.json({ token: signToken(user), user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}));

app.get('/api/auth/me', requireAuth, wrap(async (req, res) => {
  const user = await one('SELECT id, email, name, role FROM users WHERE id = $1', [req.user.id]);
  if (!user) return res.status(401).json({ error: 'Session no longer valid.' });
  res.json(user);
}));

/* ------------------------------------------------------------------ */
/* Admin API                                                           */
/* ------------------------------------------------------------------ */

const RESOURCES = {
  articles: { table: 'articles', slugFrom: 'title_en' },
  publications: { table: 'publications' },
  'research-projects': { table: 'research_projects', slugFrom: 'title_en' },
  'cv-entries': { table: 'cv_entries' },
  skills: { table: 'skills' },
  services: { table: 'services', slugFrom: 'title_en' },
  categories: { table: 'categories' },
  'social-links': { table: 'social_links' },
  'research-areas': { table: 'research_areas' },
  messages: { table: 'contact_messages' },
  media: { table: 'media' },
};

const schemaCache = new Map();

async function tableSchema(table) {
  if (schemaCache.has(table)) return schemaCache.get(table);
  const { rows } = await q(
    `SELECT column_name, data_type FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  const map = new Map(rows.map((r) => [r.column_name, r.data_type]));
  schemaCache.set(table, map);
  return map;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

async function sanitize(table, body) {
  const columns = await tableSchema(table);
  const result = {};
  for (const [key, raw] of Object.entries(body || {})) {
    if (!columns.has(key)) continue;
    if (['id', 'created_at', 'updated_at'].includes(key)) continue;
    const type = columns.get(key);
    if (raw === null || raw === undefined || raw === '') {
      result[key] = type === 'boolean' ? false : ['integer', 'numeric', 'smallint', 'bigint'].includes(type) ? null : '';
      if (type === 'text') result[key] = raw === null || raw === undefined ? null : '';
      continue;
    }
    if (type === 'boolean') result[key] = raw === true || raw === 'true' || raw === 'on' || raw === 1;
    else if (['integer', 'numeric', 'smallint', 'bigint'].includes(type)) {
      const n = Number(raw);
      result[key] = Number.isFinite(n) ? n : null;
    } else result[key] = String(raw);
  }
  return result;
}

app.get('/api/admin/stats', requireAuth, wrap(async (_req, res) => {
  const [articles, drafts, publications, projects, messages, media, services] = await Promise.all([
    q("SELECT count(*)::int n FROM articles WHERE status = 'published'"),
    q("SELECT count(*)::int n FROM articles WHERE status = 'draft'"),
    q('SELECT count(*)::int n FROM publications'),
    q('SELECT count(*)::int n FROM research_projects'),
    q("SELECT count(*)::int n FROM contact_messages WHERE status = 'new'"),
    q('SELECT count(*)::int n FROM media'),
    q('SELECT count(*)::int n FROM services'),
  ]);
  res.json({
    publishedArticles: articles.rows[0].n,
    draftArticles: drafts.rows[0].n,
    publications: publications.rows[0].n,
    projects: projects.rows[0].n,
    newMessages: messages.rows[0].n,
    media: media.rows[0].n,
    services: services.rows[0].n,
  });
}));

app.get('/api/admin/singleton/:name', requireAuth, wrap(async (req, res) => {
  const table = { profile: 'profile', metrics: 'academic_metrics' }[req.params.name];
  if (!table) return res.status(404).json({ error: 'Unknown resource' });
  res.json(await one(`SELECT * FROM ${table} WHERE id = 1`));
}));

app.put('/api/admin/singleton/:name', requireAuth, wrap(async (req, res) => {
  const table = { profile: 'profile', metrics: 'academic_metrics' }[req.params.name];
  if (!table) return res.status(404).json({ error: 'Unknown resource' });
  const values = await sanitize(table, req.body);
  const keys = Object.keys(values);
  if (!keys.length) return res.json(await one(`SELECT * FROM ${table} WHERE id = 1`));
  const sets = keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ');
  const { rows } = await q(
    `UPDATE ${table} SET ${sets} WHERE id = 1 RETURNING *`,
    keys.map((k) => values[k]),
  );
  res.json(rows[0]);
}));

app.get('/api/admin/settings', requireAuth, wrap(async (_req, res) => {
  const { rows } = await q('SELECT key, value FROM settings');
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}));

app.put('/api/admin/settings', requireAuth, wrap(async (req, res) => {
  for (const [key, value] of Object.entries(req.body || {})) {
    await q(
      'INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
      [String(key), typeof value === 'string' ? value : JSON.stringify(value)],
    );
  }
  const { rows } = await q('SELECT key, value FROM settings');
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}));

/* File uploads ------------------------------------------------------ */
/* Registered before the generic /api/admin/:resource routes so that
   POST /api/admin/upload is not captured as a resource name. */

const ALLOWED = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) return cb(new Error('Unsupported file type'));
    cb(null, true);
  },
});

app.post('/api/admin/upload', requireAuth, upload.single('file'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file received' });
  const url = `/api/uploads/${req.file.filename}`;
  const { rows } = await q(
    'INSERT INTO media (filename, original_name, url, mime, size) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [req.file.filename, req.file.originalname, url, req.file.mimetype, req.file.size],
  );
  res.status(201).json(rows[0]);
}));

app.get('/api/admin/:resource', requireAuth, wrap(async (req, res) => {
  const config = RESOURCES[req.params.resource];
  if (!config) return res.status(404).json({ error: 'Unknown resource' });
  const columns = await tableSchema(config.table);
  const order = columns.has('sort_order') ? 'sort_order ASC, id ASC' : columns.has('created_at') ? 'created_at DESC' : 'id DESC';
  const { rows } = await q(`SELECT * FROM ${config.table} ORDER BY ${order}`);
  res.json(rows);
}));

app.post('/api/admin/:resource', requireAuth, wrap(async (req, res) => {
  const config = RESOURCES[req.params.resource];
  if (!config) return res.status(404).json({ error: 'Unknown resource' });
  const values = await sanitize(config.table, req.body);
  const columns = await tableSchema(config.table);
  if (config.slugFrom && columns.has('slug') && !values.slug) {
    values.slug = slugify(values[config.slugFrom] || values.title || '') || `entry-${Date.now()}`;
  }
  const keys = Object.keys(values);
  if (!keys.length) return res.status(400).json({ error: 'No valid fields supplied' });
  try {
    const { rows } = await q(
      `INSERT INTO ${config.table} (${keys.map((k) => `"${k}"`).join(', ')})
       VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      keys.map((k) => values[k]),
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'An entry with this slug already exists.' });
    throw error;
  }
}));

app.put('/api/admin/:resource/:id', requireAuth, wrap(async (req, res) => {
  const config = RESOURCES[req.params.resource];
  if (!config) return res.status(404).json({ error: 'Unknown resource' });
  const values = await sanitize(config.table, req.body);
  const columns = await tableSchema(config.table);
  if (config.slugFrom && columns.has('slug') && !values.slug) {
    values.slug = slugify(values[config.slugFrom] || values.title || '') || `entry-${Date.now()}`;
  }
  if (columns.has('updated_at')) values.updated_at = new Date().toISOString();
  const keys = Object.keys(values);
  if (!keys.length) return res.status(400).json({ error: 'No valid fields supplied' });
  try {
    const { rows } = await q(
      `UPDATE ${config.table} SET ${keys.map((k, i) => `"${k}" = $${i + 2}`).join(', ')}
       WHERE id = $1 RETURNING *`,
      [Number(req.params.id), ...keys.map((k) => values[k])],
    );
    if (!rows[0]) return res.status(404).json({ error: 'Entry not found' });
    res.json(rows[0]);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'An entry with this slug already exists.' });
    throw error;
  }
}));

app.delete('/api/admin/:resource/:id', requireAuth, wrap(async (req, res) => {
  const config = RESOURCES[req.params.resource];
  if (!config) return res.status(404).json({ error: 'Unknown resource' });
  if (config.table === 'media') {
    const row = await one('SELECT * FROM media WHERE id = $1', [Number(req.params.id)]);
    if (row) {
      const file = path.join(UPLOAD_DIR, row.filename);
      fs.promises.unlink(file).catch(() => {});
    }
  }
  await q(`DELETE FROM ${config.table} WHERE id = $1`, [Number(req.params.id)]);
  res.json({ ok: true });
}));

/* Error handling ---------------------------------------------------- */

app.use((error, _req, res, _next) => {
  console.error('[api]', error);
  if (error.message === 'Unsupported file type') return res.status(400).json({ error: error.message });
  res.status(500).json({ error: 'Unexpected server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[api] listening on 0.0.0.0:${PORT}`);
});
