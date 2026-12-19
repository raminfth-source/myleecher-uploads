# Platform notes (Base44 sandbox)

Bilingual (EN/FA) physician-scientist platform for Ramin Fathian.
React + Vite frontend, Express API, PostgreSQL. Both app services run from the
cloned source with live reload; nothing is prebuilt.

## Run

```bash
docker compose -f docker-compose.base44.yml up -d
docker compose -f docker-compose.base44.yml ps
curl -s http://localhost:3000/api/health
```

- `web` — Vite dev server on container port 5173, published on host **3000**. It proxies `/api` to the API.
- `api` — Express on 4000 (internal only), started with `node --watch`.
- `migrate` — one-shot: applies `server/src/schema.sql` and seeds content, then exits. The API waits for it.
- `db` — PostgreSQL 16 with a named volume.

Dependencies install on container start (`npm install` from the lockfile-free
manifests) into named volumes, so a rebuild is not needed after an edit.

## Administrator

- URL: `/admin/login`
- Seeded account: `admin@raminfathian.com` / `RaminAdmin2025!`
  (override with the `ADMIN_PASSWORD` / `ADMIN_EMAIL` secrets before the first migrate).
- Sessions are JWTs signed with `JWT_SECRET`; without that secret a random per-process
  key is used, so admin sessions reset when the API restarts.
- All `/api/admin/*` routes require a valid admin token. Public routes only ever return
  `status = 'published'` articles and never expose contact messages.

## Content model

`server/src/schema.sql` holds every table; `server/src/seed-content.js` holds the seeded
bilingual content. Sample publications, projects and CV entries are flagged `sample`
(or use explicit "placeholder" wording) so nothing unverified is presented as real
academic output. DOIs, PMIDs, citation counts and metrics are only ever entered by the
administrator.

The admin CRUD is generic: `RESOURCES` in `client/src/admin/resources.ts` maps a resource
slug to its table, table columns and form fields. Adding a field to the database and to
that config is enough for it to appear in the dashboard.

## Notes

- Language lives in the URL (`/fa/...`); switching language keeps the visitor on the
  equivalent page. Missing translations fall back with a visible availability notice.
- `VITE` host checking: `client/vite.config.ts` appends the sandbox host domain to
  `server.allowedHosts` only when `BASE44_PREVIEW_MODE === "1"`.
- Uploaded files are written to the `uploads_data` volume and served at `/api/uploads/...`.
- `server/src/index.js` sanitises admin payloads against `information_schema` columns,
  so unknown fields cannot be written.
- `.env.base44-defaults` holds development placeholders (only `JWT_SECRET`). Compose lists
  it **before** `/run/base44/app.env`, so a real dashboard secret always wins. Without a
  stable secret the API signs a random key per process and admin sessions reset on restart.
- The upload route is registered before the generic `/api/admin/:resource` routes; keep
  that order when adding admin endpoints.
