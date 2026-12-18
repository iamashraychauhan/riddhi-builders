# Riddhi Builders — Real Estate Website (MERN)

Built by [Ashray Chauhan](https://ashraychauhan.netlify.app/) for Riddhi Builders.

A multi-page website for **Riddhi Builders**: project listings with photo galleries, detailed project pages, buyer's guides, lead capture with email alerts, and an admin panel.

**Stack:** React 18 · Vite · React Router · Framer Motion · Node.js · Express · MongoDB (Mongoose 9) · JWT

## Pages

| Page | What's on it |
|---|---|
| Home `/` | Photo slideshow hero, property search, stats, featured projects, amenities mosaic, why-us, process, EMI calculator, latest guides, call-back form |
| Projects `/projects` | Search, filters (status/type/city), sorting, pagination, all synced to the URL |
| Project detail `/projects/:slug` | Photo gallery + full-screen lightbox, sticky section menu, key facts, construction progress, **floor plans per unit**, pricing table, **specifications**, amenities, map + **nearby places**, **payment plan**, EMI calculator, site-visit booking, brochure, similar projects |
| About `/about` | Story, mission/vision, milestones timeline, quality process, values |
| Services `/services` | 6 services with photos, FAQ |
| Gallery `/gallery` | Filterable photo grid (exteriors, interiors, amenities, construction) with lightbox |
| Guides `/blog`, `/blog/:slug` | 4 buyer's guides (carpet area, home loan documents, RERA, site visit checklist) |
| Contact `/contact` | Contact cards, enquiry form, map |
| Privacy `/privacy-policy` | Privacy policy and RERA disclaimer (template — have it reviewed) |
| Admin `/admin` | Leads pipeline, enquiry management, project CRUD incl. photos, specs, nearby places, payment plan |

## Production features

- **Performance:** every page except Home is code-split; responsive `srcset` images in WebP/AVIF via Unsplash's CDN; lazy loading; gzip compression; long-cache headers for hashed assets
- **Resilience:** error boundary; if a photo fails, a drawn illustration replaces it (no broken images); a failed enquiry never shows a fake success
- **SEO:** per-page titles, descriptions, canonical and Open Graph tags; JSON-LD (business and articles); `robots.txt`; **sitemap generated from the database** at `/sitemap.xml`
- **Security:** Helmet with a Content Security Policy, CORS allow-list, rate-limited login and enquiry form, honeypot spam trap, MongoDB query sanitising, bcrypt passwords, JWT roles (admin/editor), startup check for missing or weak secrets
- **Leads:** optional email to the sales team for every new enquiry (any SMTP provider)
- **Mobile:** sticky Call / Book bar on project pages, swipeable lightbox, full-screen menu
- **Accessibility:** skip link, keyboard-friendly lightbox and tabs, alt text, respects "reduce motion"

## Run locally

Requires Node 18+ and a MongoDB database (free MongoDB Atlas cluster works).

```bash
# 1. API
cd server
cp .env.example .env          # fill in MONGO_URI, JWT_SECRET, admin login
npm install
npm run seed                  # loads 6 projects and creates the admin user
npm run dev                   # http://localhost:5000

# 2. Website (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173
```

Admin panel: `http://localhost:5173/admin/login`

## Deploy (choose one)

**A. One server on Render (simplest).** Push the repo to GitHub → Render → New → Blueprint → pick the repo. `render.yaml` builds the React app and serves it from Express. In the Render dashboard set `MONGO_URI`, `CLIENT_URL` and `SITE_URL` (your domain), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, then run `npm run seed` once from the Render Shell (`cd server && npm run seed`). Use a paid plan: free instances sleep and the first visitor waits.

**B. Netlify (website) + Render (API).** Deploy `server` on Render as a web service. On Netlify set Base directory `client`; edit the Render URL in `client/netlify.toml`. The proxy there sends `/api` and `/sitemap.xml` to Render, so the browser sees a single domain.

For the live site set `VITE_DEMO_FALLBACK=false` (Netlify env) so visitors never see sample data if the API is down.

## Before launch: replace the placeholder content

| What | Where |
|---|---|
| Phone, WhatsApp, email, address, social links, stats | `client/src/config/site.js` |
| Projects, prices, RERA numbers, distances | Admin panel (or `server/data/projects.js` before seeding) |
| Photos | Admin panel → photo URLs. Upload the client's photos to Cloudinary (free tier) and paste the links. Current photos are Unsplash stock placeholders |
| Gallery photos | `client/src/pages/Gallery.jsx` |
| Milestones | `client/src/pages/About.jsx` |
| Logo | `client/public/logo.png` + `src/components/Logo.jsx` |
| Domain | `client/index.html`, `client/public/robots.txt`, `src/config/site.js` |
| Privacy policy | `client/src/pages/Privacy.jsx` — have it reviewed |

## API

| Method | Route | Access |
|---|---|---|
| GET | `/api/projects?status=&category=&city=&q=&featured=&sort=&page=&limit=` | public |
| GET | `/api/projects/cities`, `/api/projects/:slug` | public |
| POST | `/api/enquiries` | public, rate limited |
| POST | `/api/auth/login` | public, rate limited |
| GET | `/api/auth/me`, `/api/auth/stats`, `/api/projects/admin/all`, `/api/enquiries` | admin/editor |
| POST / PUT | `/api/projects`, `/api/projects/:id` | admin/editor |
| PATCH | `/api/enquiries/:id` | admin/editor |
| DELETE | `/api/projects/:id`, `/api/enquiries/:id` | admin |
| GET | `/api/health`, `/sitemap.xml` | public |
