import mongoose from 'mongoose';

const unitSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true }, // e.g. "2 BHK"
    carpetArea: { type: Number, required: true }, // sq.ft
    price: { type: Number, required: true }, // INR, starting price
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    tagline: { type: String, trim: true, maxlength: 160 },
    description: { type: String, required: true, maxlength: 4000 },
    category: { type: String, enum: ['Residential', 'Commercial', 'Villas', 'Plots'], required: true },
    status: { type: String, enum: ['Ongoing', 'Completed', 'Upcoming'], default: 'Ongoing', index: true },
    location: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    priceFrom: { type: Number, required: true, min: 0 },
    possession: { type: String, trim: true }, // "Dec 2027"
    reraNo: { type: String, trim: true },
    totalUnits: { type: Number, min: 0 },
    floors: { type: Number, min: 0 },
    areaAcres: { type: Number, min: 0 },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    units: [unitSchema],
    amenities: [{ type: String, trim: true }],
    highlights: [{ type: String, trim: true }],
    images: [{ type: String, trim: true }], // first image is the cover; UI falls back to generated art if one fails
    specifications: [{ _id: false, title: { type: String, trim: true }, items: [{ type: String, trim: true }] }],
    paymentPlan: [{ _id: false, stage: { type: String, trim: true }, percent: { type: Number, min: 0, max: 100 } }],
    nearby: [{ _id: false, place: { type: String, trim: true }, distance: { type: String, trim: true }, kind: { type: String, trim: true } }],
    brochureUrl: { type: String, trim: true },
    videoUrl: { type: String, trim: true },
    palette: { type: Number, default: 0 }, // index used by the generated building art
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', location: 'text', city: 'text', description: 'text' });

export default mongoose.model('Project', projectSchema);
