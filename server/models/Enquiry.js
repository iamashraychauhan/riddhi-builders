import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, match: /^[6-9]\d{9}$/ },
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    message: { type: String, trim: true, maxlength: 1000 },
    budget: { type: String, trim: true, maxlength: 40 },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
    projectTitle: { type: String, trim: true },
    source: { type: String, enum: ['contact', 'project', 'site-visit', 'callback', 'brochure'], default: 'contact' },
    visitDate: { type: Date },
    status: { type: String, enum: ['New', 'Contacted', 'Site Visit', 'Closed'], default: 'New', index: true },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
