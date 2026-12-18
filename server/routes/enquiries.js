import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Enquiry from '../models/Enquiry.js';
import Project from '../models/Project.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { notifyNewEnquiry } from '../config/mailer.js';

const router = Router();

// 5 enquiries per IP per 15 min is plenty for a real person and kills spam scripts
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many enquiries from this device. Please try again in a few minutes.' },
});

const clean = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

// POST /api/enquiries - the public enquiry / site visit form
router.post(
  '/',
  enquiryLimiter,
  asyncHandler(async (req, res) => {
    const { website } = req.body; // honeypot field: bots fill it, humans never see it
    if (website) return res.status(201).json({ message: 'Thank you!' });

    const name = clean(req.body.name, 80);
    const phone = clean(req.body.phone, 15)?.replace(/\D/g, '').slice(-10);
    const email = clean(req.body.email, 120);

    const errors = {};
    if (!name || name.length < 2) errors.name = 'Please enter your name';
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address';
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please fix the highlighted fields', errors });

    let project;
    if (req.body.projectId) project = await Project.findById(req.body.projectId).select('title').lean().catch(() => null);

    const enquiry = await Enquiry.create({
      name,
      phone,
      email,
      message: clean(req.body.message, 1000),
      budget: clean(req.body.budget, 40),
      source: ['contact', 'project', 'site-visit', 'callback', 'brochure'].includes(req.body.source) ? req.body.source : 'contact',
      visitDate: req.body.visitDate ? new Date(req.body.visitDate) : undefined,
      project: project?._id,
      projectTitle: project?.title,
    });

    notifyNewEnquiry(enquiry); // fire-and-forget email to the sales team
    res.status(201).json({ message: 'Thank you! Our team will call you within 24 hours.', id: enquiry._id });
  })
);

// GET /api/enquiries?status=New&page=1
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 20;
    const filter = req.query.status ? { status: req.query.status } : {};
    const [items, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Enquiry.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

router.patch(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const update = {};
    if (req.body.status) update.status = req.body.status;
    if (req.body.notes !== undefined) update.notes = clean(req.body.notes, 1000);
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after', runValidators: true });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    res.json(enquiry);
  })
);

router.delete(
  '/:id',
  protect,
  allowRoles('admin'),
  asyncHandler(async (req, res) => {
    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Enquiry deleted' });
  })
);

export default router;
