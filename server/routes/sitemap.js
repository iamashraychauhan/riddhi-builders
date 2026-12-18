import { Router } from 'express';
import Project from '../models/Project.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const STATIC = ['/', '/projects', '/about', '/services', '/gallery', '/blog', '/contact', '/privacy-policy'];
const POSTS = [
  'carpet-vs-built-up-vs-super-built-up-area',
  'home-loan-document-checklist',
  'what-rera-registration-means-for-buyers',
  'site-visit-checklist',
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// GET /sitemap.xml - built fresh from the DB so new projects get picked up by Google automatically
router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const base = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const projects = await Project.find({ published: true }).select('slug updatedAt').lean();
    const urls = [
      ...STATIC.map((p) => ({ loc: `${base}${p}`, priority: p === '/' ? '1.0' : '0.7' })),
      ...projects.map((p) => ({ loc: `${base}/projects/${p.slug}`, lastmod: p.updatedAt?.toISOString().slice(0, 10), priority: '0.8' })),
      ...POSTS.map((s) => ({ loc: `${base}/blog/${s}`, priority: '0.5' })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(xml);
  })
);

export default router;
