import { Router } from 'express';
import Project from '../models/Project.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const EDITABLE = [
  'title', 'tagline', 'description', 'category', 'status', 'location', 'city', 'priceFrom',
  'possession', 'reraNo', 'totalUnits', 'floors', 'areaAcres', 'progress', 'units', 'amenities',
  'highlights', 'images', 'specifications', 'paymentPlan', 'nearby', 'brochureUrl', 'videoUrl',
  'palette', 'featured', 'published',
];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/projects?status=Ongoing&category=Residential&city=Nagpur&q=heights&featured=true&sort=price-asc&page=1&limit=9
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, category, city, q, featured, sort = 'newest' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));

    const filter = { published: true };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (city) filter.city = new RegExp(`^${escapeRegex(String(city))}$`, 'i');
    if (featured === 'true') filter.featured = true;
    if (q) {
      const rx = new RegExp(escapeRegex(String(q).slice(0, 60)), 'i');
      filter.$or = [{ title: rx }, { location: rx }, { city: rx }];
    }

    const sorts = {
      newest: { createdAt: -1 },
      'price-asc': { priceFrom: 1 },
      'price-desc': { priceFrom: -1 },
      progress: { progress: -1 },
    };

    const [items, total] = await Promise.all([
      Project.find(filter).sort(sorts[sort] || sorts.newest).skip((page - 1) * limit).limit(limit).lean(),
      Project.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

// GET /api/projects/cities - fills the city dropdown on the Projects page
router.get(
  '/cities',
  asyncHandler(async (req, res) => {
    const cities = await Project.distinct('city', { published: true });
    res.json(cities.sort());
  })
);

// GET /api/projects/admin/all - admin sees hidden projects too
router.get(
  '/admin/all',
  protect,
  asyncHandler(async (req, res) => {
    const items = await Project.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  })
);

// GET /api/projects/:slug
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const project = await Project.findOne({ slug: req.params.slug, published: true }).lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const related = await Project.find({ _id: { $ne: project._id }, published: true, category: project.category })
      .limit(3)
      .lean();
    res.json({ project, related });
  })
);

router.post(
  '/',
  protect,
  allowRoles('admin', 'editor'),
  asyncHandler(async (req, res) => {
    const data = pick(req.body);
    data.slug = slugify(req.body.slug || data.title);
    const project = await Project.create(data);
    res.status(201).json(project);
  })
);

router.put(
  '/:id',
  protect,
  allowRoles('admin', 'editor'),
  asyncHandler(async (req, res) => {
    const data = pick(req.body);
    if (req.body.slug) data.slug = slugify(req.body.slug);
    const project = await Project.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  })
);

router.delete(
  '/:id',
  protect,
  allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted' });
  })
);

export default router;
