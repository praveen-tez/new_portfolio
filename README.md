# Portfolio

A personal portfolio website with a built-in admin studio, built as a single **Nuxt 4** app (Vue 3, TypeScript, Nitro) on a **SQLite** database. One project, one language, no separate backend. Everything you see on the public site (text, case studies, résumé, SEO, colours) is edited from the admin and stored in the database, so nothing personal is hard-coded.

## Highlights

**Public site**
- Server-rendered pages: home, works and case studies, products, blog, about, contact, résumé, privacy and terms
- Investigation case-file design with a 3D room and thread board (Three.js)
- First-visit iris-scan intro (plays once per tab; add `?intro` to replay)
- Letter-size, printable and downloadable résumé page built from admin data
- Cookie-free visit analytics, per-page SEO titles and descriptions, sitemap and robots

**Admin studio (`/admin/`)**
- **Main content:** Projects, Blog posts, Products, Résumé (a document-style builder)
- **Pages:** Homepage, About, Contact and every other page, each with its own editor
- **Navigation, Mobile menu, Social links, Media library**
- **Analytics** and **Messages** (contact-form inbox), with a notification bell in the top bar
- **Settings:** fonts and colours, logo, footer, search and sharing
- **Integrations:** Google Analytics, WhatsApp alerts, email notifications, Medium and LinkedIn import
- **My profile:** name, email and password
- Light and dark themes, command palette (Cmd/Ctrl+K)

## Requirements

- Node.js 20 or newer
- npm

## Getting started

```bash
npm install
cp .env.example .env     # then fill in the values (see below)
npm run dev              # http://localhost:3000  (admin: /admin/)
```

Create the first admin user (or reset a password):

```bash
npm run db:user -- <username> <password-of-8-or-more-characters>
```

### Production

```bash
npm run build
npm start                # serves .output on http://localhost:3000
```

## Configuration

Settings are read from `.env`. Never commit that file.

| Variable | Purpose |
|---|---|
| `NUXT_APP_SECRET` | **Required in production.** A long random string (32+ characters) that signs the login cookie. Make one with `openssl rand -base64 32`. |
| `DATABASE_PATH` | Where the SQLite file lives. Default `./data/portfolio.db`. |
| `NUXT_EMAIL_HOST`, `NUXT_EMAIL_PORT` | Mail server (Gmail: `smtp.gmail.com`, `587`). |
| `NUXT_EMAIL_USER`, `NUXT_EMAIL_PASSWORD` | Mail login. For Gmail use a 16-character App Password. Without a password, contact emails are only logged, not sent. |
| `NUXT_EMAIL_FROM` | The "from" address of notification emails. |
| `NUXT_CONTACT_NOTIFICATION_EMAIL` | Fallback address for contact-form notifications. The address saved in the admin takes priority. |
| `NUXT_WHATSAPP_NUMBER`, `NUXT_WHATSAPP_API_KEY` | Optional WhatsApp alerts through CallMeBot (digits with country code). |

Most personal and site-wide details (name, job title, logo, links, résumé data, SEO texts, notification address) are **not** in code. Set them in the admin under *Settings*, *Résumé*, *Pages* and *Integrations*.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with live reload |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm test` | Run the test suite (Vitest) |
| `npm run db:push` | Apply schema changes to the database |
| `npm run db:user -- <user> <password>` | Create an admin user or reset a password |

## Project structure

| Folder | What is in it |
|---|---|
| `app/pages` | Public pages and the admin screens (`app/pages/admin`) |
| `app/components` | Site sections, case-study blocks and admin components |
| `app/layouts` | `default.vue` (public header and footer), `admin.vue` (admin shell) |
| `app/composables`, `app/utils` | Shared client helpers (admin API, theme, screen links) |
| `server/api` | JSON endpoints: `site/` for the public site, `admin/` for the studio |
| `server/admin` | Admin resource definitions and the side-menu structure |
| `server/db/schema.ts` | Database tables (Drizzle ORM) |
| `server/utils` | Mail, analytics, résumé, page editors, settings forms and more |
| `server/middleware` | Security headers, redirects, visit counter, contact form, admin guard |
| `public` | CSS, JS, fonts, images and sounds served as-is |
| `scripts` | One-off maintenance and content scripts |
| `tests` | Vitest tests |

## Security

- Passwords are hashed with scrypt. Login is throttled (8 tries per 10 minutes).
- The login cookie is signed and encrypted, HttpOnly and SameSite=Lax.
- Every admin API route requires a session, and cross-site writes are rejected.
- Uploads: images only, real file type checked, 10 MB limit, random file names, SVGs with scripts refused.
- Database queries are parameterised. Security headers are set on every response.
- Visit analytics use no cookies and store no personal data.

## Data and backups

The database (`data/portfolio.db`) and uploads (`media/`) are **not** in git. Back them up, and copy them when you deploy. A fresh install starts with an empty database: run `npm run db:push`, create an admin user, then fill the content in from the admin.

`scripts/portfolio-refresh.mjs` applies a recorded content update to an existing database. It first saves a private snapshot under `backups/` and notes what it applied in `portfolio_updates`. Review it before running it on a copy you edited yourself:

```bash
node --env-file=.env scripts/portfolio-refresh.mjs
```

## Tech stack

Nuxt 4, Vue 3, TypeScript, Nitro, SQLite (better-sqlite3), Drizzle ORM, nuxt-auth-utils, Nodemailer, Sharp, Three.js, Vitest.
