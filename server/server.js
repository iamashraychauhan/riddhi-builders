import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import projectRoutes from './routes/projects.js';
import enquiryRoutes from './routes/enquiries.js';
import authRoutes from './routes/auth.js';
import sitemapRoute from './routes/sitemap.js';
import { notFound, errorHandler } from './middleware/error.js';

const isProd = process.env.NODE_ENV === 'production';

// Refuse to boot without the important env vars - better a loud crash than a half-working server
const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`);
  process.exit(1);
}
if (isProd && process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters in production.');
  process.exit(1);
}

const app = express();
const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()).filter(Boolean);

app.disable('x-powered-by');
app.set('trust proxy', 1); // correct client IPs behind Render/Netlify for rate limiting
app.use(
  helmet({
    // loosened just enough for Unsplash photos, Google Fonts and the Maps iframe
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'img-src': ["'self'", 'data:', 'https://images.unsplash.com', 'https:'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'frame-src': ['https://www.google.com', 'https://maps.google.com'],
        'connect-src': ["'self'"],
        'script-src': ["'self'", "'unsafe-inline'"], // inline JSON-LD in index.html
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowed.includes(origin)) return cb(null, true);
      return cb(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }));
    },
  })
);
app.use(express.json({ limit: '200kb' }));
app.use(morgan(isProd ? 'combined' : 'dev'));

app.get('/api/health', (req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'up' : 'down', time: new Date().toISOString() })
);
app.use('/api/projects', projectRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', notFound);
app.use(sitemapRoute);

// If SERVE_CLIENT=true this one server also hands out the React build (one Render service, no Netlify needed)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, '../client/dist');
if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(dist)) {
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  console.log('Serving the React build from', dist);
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
let server;

connectDB(process.env.MONGO_URI)
  .then(() => {
    server = app.listen(PORT, () => console.log(`Riddhi Builders API on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to start:', err.message);
    process.exit(1);
  });

// Render sends SIGTERM on every deploy; finish open requests and close Mongo cleanly
const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server?.close(() => mongoose.connection.close().then(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));

export default app;
