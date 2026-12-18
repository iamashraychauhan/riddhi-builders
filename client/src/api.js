import { SITE } from './config/site.js';
import sampleProjects from './data/projects.js';

const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'rb_admin_token';

export const auth = {
  get token() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage blocked */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ }
  },
};

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { method = 'GET', body, authed = false, timeout = 6000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const headers = { 'Content-Type': 'application/json' };
  if (authed && auth.token) headers.Authorization = `Bearer ${auth.token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal });
  } catch {
    throw new ApiError('Server unreachable', 0);
  } finally {
    clearTimeout(timer);
  }

  const type = res.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await res.json() : null;
  if (!data || res.status >= 502) {
    // got an HTML error page / gateway error instead of JSON -> API isn't really there
    throw new ApiError('Server unreachable', 0);
  }
  if (!res.ok) {
    if (res.status === 401 && authed) auth.clear();
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.errors);
  }
  return data;
}

// Demo fallback
// While the site is frontend-only (Netlify without the API), the public pages
// read the bundled sample projects so nothing looks empty.
// Once the real API is live, set VITE_DEMO_FALLBACK=false and this never kicks in.
const ALLOW_FALLBACK = import.meta.env.VITE_DEMO_FALLBACK !== 'false';
let demoMode = false;
export const isDemoMode = () => demoMode;

const withIds = sampleProjects.map((p, i) => ({ ...p, _id: `sample-${i}` }));

function filterLocal({ status, category, city, q, featured, sort = 'newest', page = 1, limit = 9 }) {
  let list = withIds.filter(
    (p) =>
      (!status || p.status === status) &&
      (!category || p.category === category) &&
      (!city || p.city.toLowerCase() === String(city).toLowerCase()) &&
      (featured !== 'true' || p.featured) &&
      (!q || `${p.title} ${p.location} ${p.city}`.toLowerCase().includes(String(q).toLowerCase()))
  );
  if (sort === 'price-asc') list = [...list].sort((a, b) => a.priceFrom - b.priceFrom);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.priceFrom - a.priceFrom);
  if (sort === 'progress') list = [...list].sort((a, b) => b.progress - a.progress);
  const total = list.length;
  const start = (page - 1) * limit;
  return { items: list.slice(start, start + Number(limit)), total, page: Number(page), pages: Math.ceil(total / limit) || 1 };
}

const qs = (params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null));
  return s.toString() ? `?${s}` : '';
};

export const api = {
  async projects(params = {}) {
    try {
      return await request(`/projects${qs(params)}`);
    } catch (e) {
      if (e.status || !ALLOW_FALLBACK) throw e;
      demoMode = true;
      return filterLocal(params);
    }
  },
  async project(slug) {
    try {
      return await request(`/projects/${encodeURIComponent(slug)}`);
    } catch (e) {
      if (e.status || !ALLOW_FALLBACK) throw e;
      demoMode = true;
      const project = withIds.find((p) => p.slug === slug);
      if (!project) throw new ApiError('Project not found', 404);
      const related = withIds.filter((p) => p.slug !== slug && p.category === project.category).slice(0, 3);
      return { project, related: related.length ? related : withIds.filter((p) => p.slug !== slug).slice(0, 3) };
    }
  },
  async cities() {
    try {
      return await request('/projects/cities');
    } catch (e) {
      if (!ALLOW_FALLBACK) throw e;
      return [...new Set(withIds.map((p) => p.city))].sort();
    }
  },
  async enquire(payload) {
    try {
      return await request('/enquiries', { method: 'POST', body: payload, timeout: 12000 });
    } catch (e) {
      if (e.status) throw e;
      // A lead is money for the client - never show "thanks" if it wasn't saved
      throw new ApiError(`We couldn't send your enquiry right now. Please call or WhatsApp us at ${SITE.phone}.`, 0);
    }
  },

  // Admin panel calls (these need the real API)
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me', { authed: true }),
  stats: () => request('/auth/stats', { authed: true }),
  adminProjects: () => request('/projects/admin/all', { authed: true }),
  createProject: (data) => request('/projects', { method: 'POST', body: data, authed: true }),
  updateProject: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: data, authed: true }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE', authed: true }),
  enquiries: (params = {}) => request(`/enquiries${qs(params)}`, { authed: true }),
  updateEnquiry: (id, data) => request(`/enquiries/${id}`, { method: 'PATCH', body: data, authed: true }),
  deleteEnquiry: (id) => request(`/enquiries/${id}`, { method: 'DELETE', authed: true }),
};
