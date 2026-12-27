# Portfolio (Nuxt)

Teja's portfolio website and its admin panel, built with **Nuxt 4** (Vue 3 + TypeScript) and a **SQLite** database.
One project, one language, no separate backend.

## Run it

```bash
npm install
npm run build          # once, and again after code changes
npm start              # http://localhost:3000   (admin: http://localhost:3000/admin/)
```

While editing code use `npm run dev` instead (reloads automatically).

Settings live in `.env` (copy `.env.example`). **Set `NUXT_APP_SECRET` to a long random string** (it signs the login cookie; make one with `openssl rand -base64 32`).

## Admin panel (`/admin/`)
Log in with your admin user. Create one, or reset a password, with:

```bash
npm run db:user -- <username> <password-of-8-or-more-characters>
```

Sections: **Dashboard**, **Pages** (home sections, About, products, contact), **Projects** (case studies and their content blocks),
**Messages** (contact form inbox), **Analytics** (visits, no cookies, no personal data), **Settings** (fonts, colours, logo, menus, wording, users, media).
The admin uses the same fonts and the accent/background colours you choose in Settings.

## How it is organised

| Folder | What is in it |
|---|---|
| `app/pages` | Every page of the site (`/`, `/works/`, `/case-studies/…`, …) and the admin screens (`app/pages/admin`) |
| `app/components` | Reusable pieces (site sections, case-study blocks, admin form fields) |
| `app/layouts` | `default.vue` = header, footer, mobile bar. `admin.vue` = admin shell |
| `server/api` | The data behind the pages (`site/`) and the admin (`admin/`) |
| `server/admin` | Admin resource definitions (which fields each editable thing has) |
| `server/db/schema.ts` | The database tables |
| `server/utils` | Shared helpers (text formatting, case-study fields, mail, analytics…) |
| `server/middleware` | Security headers, trailing slash, redirects, visit counter, admin guard |
| `public` | CSS, JS, images served as-is at `/css`, `/js`, `/assets` |
| `data/portfolio.db` | Your database (back it up). Uploads go to `media/` |

Public pages are rendered on the server and send **no Vue JavaScript**: the visuals come from the scripts in `public/js`.
The admin is a normal single-page Vue app.

## Security
- Passwords are hashed with scrypt (older hashes are upgraded on login). Login is throttled (8 tries / 10 minutes).
- Login cookie is signed and encrypted, HttpOnly, SameSite=Lax. Admin API rejects anything without a session, and cross-site writes.
- Uploads: images only, real file type checked, 10 MB cap, random names, SVGs with scripts refused.
- Every database query is parameterised. Security headers are set on every response (`server/middleware/01-security-headers.ts`).

## Tests
`npm test`

## Database changes
Edit `server/db/schema.ts`, then `npm run db:push`.

### Portfolio content update

The December 2026 portfolio refresh is stored in SQLite. For another installation with the original populated portfolio database, run `node --env-file=.env scripts/portfolio-refresh.mjs` from the project directory. It creates a private snapshot under `backups/` and records completed migrations in `portfolio_updates`. This is a content update for Teja’s existing portfolio. Review the script before applying it to an independently edited copy. New projects and articles remain editable in the admin panel.
