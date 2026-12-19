-- Ramin Fathian — bilingual academic platform schema
-- All content tables carry separate Persian (fa) and English (en) fields.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  full_name_en TEXT DEFAULT '',
  full_name_fa TEXT DEFAULT '',
  role_line_en TEXT DEFAULT '',
  role_line_fa TEXT DEFAULT '',
  hero_label_en TEXT DEFAULT '',
  hero_label_fa TEXT DEFAULT '',
  hero_headline_en TEXT DEFAULT '',
  hero_headline_fa TEXT DEFAULT '',
  hero_subtitle_en TEXT DEFAULT '',
  hero_subtitle_fa TEXT DEFAULT '',
  bio_short_en TEXT DEFAULT '',
  bio_short_fa TEXT DEFAULT '',
  bio_long_en TEXT DEFAULT '',
  bio_long_fa TEXT DEFAULT '',
  philosophy_en TEXT DEFAULT '',
  philosophy_fa TEXT DEFAULT '',
  credentials_en TEXT DEFAULT '',
  credentials_fa TEXT DEFAULT '',
  portrait_url TEXT DEFAULT '',
  secondary_image_url TEXT DEFAULT '',
  email TEXT DEFAULT '',
  location_en TEXT DEFAULT '',
  location_fa TEXT DEFAULT '',
  cv_url_en TEXT DEFAULT '',
  cv_url_fa TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS research_areas (
  id SERIAL PRIMARY KEY,
  title_en TEXT DEFAULT '',
  title_fa TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_fa TEXT DEFAULT '',
  icon TEXT DEFAULT 'brain',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'neuroscience',
  slug TEXT NOT NULL,
  name_en TEXT DEFAULT '',
  name_fa TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_fa TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  UNIQUE (kind, slug)
);

CREATE TABLE IF NOT EXISTS articles (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'neuroscience',
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  title_en TEXT DEFAULT '',
  title_fa TEXT DEFAULT '',
  subtitle_en TEXT DEFAULT '',
  subtitle_fa TEXT DEFAULT '',
  excerpt_en TEXT DEFAULT '',
  excerpt_fa TEXT DEFAULT '',
  content_en TEXT DEFAULT '',
  content_fa TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  author_en TEXT DEFAULT '',
  author_fa TEXT DEFAULT '',
  tags TEXT DEFAULT '',
  reading_minutes INTEGER DEFAULT 6,
  featured BOOLEAN DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kind, slug)
);

CREATE TABLE IF NOT EXISTS publications (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  authors TEXT DEFAULT '',
  author_position TEXT DEFAULT '',
  journal TEXT DEFAULT '',
  year INTEGER,
  volume TEXT DEFAULT '',
  issue TEXT DEFAULT '',
  pages TEXT DEFAULT '',
  doi TEXT DEFAULT '',
  pmid TEXT DEFAULT '',
  abstract TEXT DEFAULT '',
  keywords TEXT DEFAULT '',
  pub_type TEXT DEFAULT 'Original Research',
  pub_status TEXT DEFAULT 'Published',
  citations INTEGER DEFAULT 0,
  journal_url TEXT DEFAULT '',
  pubmed_url TEXT DEFAULT '',
  fulltext_url TEXT DEFAULT '',
  pdf_url TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  featured BOOLEAN DEFAULT false,
  sample BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS academic_metrics (
  id INTEGER PRIMARY KEY DEFAULT 1,
  total_publications INTEGER DEFAULT 0,
  total_citations INTEGER DEFAULT 0,
  h_index INTEGER DEFAULT 0,
  i10_index INTEGER DEFAULT 0,
  google_scholar_url TEXT DEFAULT '',
  orcid_url TEXT DEFAULT '',
  pubmed_url TEXT DEFAULT '',
  researchgate_url TEXT DEFAULT '',
  metrics_note_en TEXT DEFAULT '',
  metrics_note_fa TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS research_projects (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT DEFAULT '',
  title_fa TEXT DEFAULT '',
  summary_en TEXT DEFAULT '',
  summary_fa TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_fa TEXT DEFAULT '',
  question_en TEXT DEFAULT '',
  question_fa TEXT DEFAULT '',
  objectives_en TEXT DEFAULT '',
  objectives_fa TEXT DEFAULT '',
  methodology_en TEXT DEFAULT '',
  methodology_fa TEXT DEFAULT '',
  status TEXT DEFAULT 'In Progress',
  area_en TEXT DEFAULT '',
  area_fa TEXT DEFAULT '',
  collaborators TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  links TEXT DEFAULT '',
  sample BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cv_entries (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'education',
  title_en TEXT DEFAULT '',
  title_fa TEXT DEFAULT '',
  org_en TEXT DEFAULT '',
  org_fa TEXT DEFAULT '',
  location_en TEXT DEFAULT '',
  location_fa TEXT DEFAULT '',
  period TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_fa TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  group_name TEXT NOT NULL DEFAULT 'medical',
  name_en TEXT DEFAULT '',
  name_fa TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT DEFAULT '',
  title_fa TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  description_fa TEXT DEFAULT '',
  audience_en TEXT DEFAULT '',
  audience_fa TEXT DEFAULT '',
  benefits_en TEXT DEFAULT '',
  benefits_fa TEXT DEFAULT '',
  details_en TEXT DEFAULT '',
  details_fa TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS social_links (
  id SERIAL PRIMARY KEY,
  platform TEXT NOT NULL DEFAULT 'linkedin',
  label TEXT DEFAULT '',
  url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  subject TEXT DEFAULT '',
  category TEXT DEFAULT 'general',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT DEFAULT '',
  url TEXT NOT NULL,
  mime TEXT DEFAULT '',
  size INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS articles_kind_idx ON articles (kind, status);
CREATE INDEX IF NOT EXISTS publications_year_idx ON publications (year);
