import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '../../components/Icon.jsx';
import Img from '../../components/Img.jsx';

const toLines = (arr) => (arr || []).join('\n');
const fromLines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

// The client edits these as plain text, one per line, so no nested forms.
// Specs look like: "Structure: RCC frame; AAC blocks"
const specsToText = (arr) => (arr || []).map((s) => `${s.title}: ${s.items.join('; ')}`).join('\n');
const textToSpecs = (t) => fromLines(t).map((line) => {
  const [title, rest = ''] = line.split(/:(.*)/s);
  return { title: title.trim(), items: rest.split(';').map((x) => x.trim()).filter(Boolean) };
}).filter((s) => s.title && s.items.length);

// Nearby places look like: "Airport | 4 km | transport"
const nearbyToText = (arr) => (arr || []).map((n) => [n.place, n.distance, n.kind].filter(Boolean).join(' | ')).join('\n');
const textToNearby = (t) => fromLines(t).map((line) => {
  const [place, distance, kind] = line.split('|').map((x) => x.trim());
  return { place, distance, kind: kind || 'transport' };
}).filter((n) => n.place && n.distance);

// Payment plan looks like: "On booking | 10"
const planToText = (arr) => (arr || []).map((s) => `${s.stage} | ${s.percent}`).join('\n');
const textToPlan = (t) => fromLines(t).map((line) => {
  const [stage, percent] = line.split('|').map((x) => x.trim());
  return { stage, percent: Number(percent) };
}).filter((s) => s.stage && !Number.isNaN(s.percent));

export default function ProjectForm({ project, onClose, onSave }) {
  const [f, setF] = useState({
    title: project.title || '',
    slug: project.slug || '',
    tagline: project.tagline || '',
    description: project.description || '',
    category: project.category || 'Residential',
    status: project.status || 'Ongoing',
    location: project.location || '',
    city: project.city || 'Nagpur',
    priceFrom: project.priceFrom || '',
    possession: project.possession || '',
    reraNo: project.reraNo || '',
    totalUnits: project.totalUnits || '',
    floors: project.floors || '',
    areaAcres: project.areaAcres || '',
    progress: project.progress ?? 0,
    palette: project.palette ?? 0,
    featured: project.featured ?? false,
    published: project.published ?? true,
    amenities: toLines(project.amenities),
    highlights: toLines(project.highlights),
    images: toLines(project.images),
    specifications: specsToText(project.specifications),
    nearby: nearbyToText(project.nearby),
    paymentPlan: planToText(project.paymentPlan),
    brochureUrl: project.brochureUrl || '',
  });
  const [units, setUnits] = useState(project.units?.length ? project.units : [{ type: '2 BHK', carpetArea: '', price: '' }]);
  const [state, setState] = useState({ saving: false, error: '' });

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setUnit = (i, k, v) => setUnits(units.map((u, idx) => (idx === i ? { ...u, [k]: v } : u)));

  const submit = async (e) => {
    e.preventDefault();
    const plan = textToPlan(f.paymentPlan);
    const planTotal = plan.reduce((a, b) => a + b.percent, 0);
    if (plan.length && planTotal !== 100) {
      setState({ saving: false, error: `Payment plan adds up to ${planTotal}%, it should be 100%.` });
      return;
    }
    setState({ saving: true, error: '' });
    const num = (v) => (v === '' || v == null ? undefined : Number(v));
    try {
      await onSave({
        ...f,
        priceFrom: num(f.priceFrom),
        totalUnits: num(f.totalUnits),
        floors: num(f.floors),
        areaAcres: num(f.areaAcres),
        progress: num(f.progress),
        palette: num(f.palette),
        amenities: fromLines(f.amenities),
        highlights: fromLines(f.highlights),
        images: fromLines(f.images),
        specifications: textToSpecs(f.specifications),
        nearby: textToNearby(f.nearby),
        paymentPlan: textToPlan(f.paymentPlan),
        units: units.filter((u) => u.type && u.carpetArea && u.price).map((u) => ({ type: u.type, carpetArea: Number(u.carpetArea), price: Number(u.price) })),
      });
    } catch (err) {
      setState({ saving: false, error: err.message });
    }
  };

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.form
        className="modal"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        <header className="modal-head">
          <h2>{project._id ? `Edit ${project.title}` : 'New project'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </header>

        <div className="modal-body">
          <div className="modal-preview">
            {fromLines(f.images).slice(0, 4).map((src) => <Img key={src} src={src} alt="" width={400} sizes="200px" fallback={{ category: f.category, palette: Number(f.palette) || 0 }} />)}
            {!fromLines(f.images).length && <p className="muted">Add image URLs below to see a preview. The first image is the cover photo.</p>}
          </div>
          <div className="form-grid">
            <label className="field"><span>Title *</span><input value={f.title} onChange={set('title')} required /></label>
            <label className="field"><span>URL slug (auto if empty)</span><input value={f.slug} onChange={set('slug')} /></label>
            <label className="field span-2"><span>Tagline</span><input value={f.tagline} onChange={set('tagline')} /></label>
            <label className="field span-2"><span>Description *</span><textarea rows={4} value={f.description} onChange={set('description')} required /></label>
            <label className="field"><span>Category</span>
              <select value={f.category} onChange={set('category')}>{['Residential', 'Commercial', 'Villas', 'Plots'].map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="field"><span>Status</span>
              <select value={f.status} onChange={set('status')}>{['Ongoing', 'Completed', 'Upcoming'].map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="field"><span>Location *</span><input value={f.location} onChange={set('location')} required /></label>
            <label className="field"><span>City *</span><input value={f.city} onChange={set('city')} required /></label>
            <label className="field"><span>Starting price (₹) *</span><input type="number" min="0" value={f.priceFrom} onChange={set('priceFrom')} required /></label>
            <label className="field"><span>Possession</span><input value={f.possession} onChange={set('possession')} placeholder="Dec 2027" /></label>
            <label className="field"><span>RERA no.</span><input value={f.reraNo} onChange={set('reraNo')} /></label>
            <label className="field"><span>Total units</span><input type="number" min="0" value={f.totalUnits} onChange={set('totalUnits')} /></label>
            <label className="field"><span>Floors</span><input type="number" min="0" value={f.floors} onChange={set('floors')} /></label>
            <label className="field"><span>Land (acres)</span><input type="number" min="0" step="0.1" value={f.areaAcres} onChange={set('areaAcres')} /></label>
            <label className="field"><span>Progress: {f.progress}%</span><input type="range" min="0" max="100" value={f.progress} onChange={set('progress')} /></label>

          </div>

          <h3 className="modal-sub">Configurations</h3>
          {units.map((u, i) => (
            <div className="unit-row" key={i}>
              <input placeholder="Type (2 BHK)" value={u.type} onChange={(e) => setUnit(i, 'type', e.target.value)} />
              <input placeholder="Carpet sq.ft" type="number" value={u.carpetArea} onChange={(e) => setUnit(i, 'carpetArea', e.target.value)} />
              <input placeholder="Price ₹" type="number" value={u.price} onChange={(e) => setUnit(i, 'price', e.target.value)} />
              <button type="button" className="icon-btn" onClick={() => setUnits(units.filter((_, idx) => idx !== i))} aria-label="Remove configuration"><Icon name="trash" size={16} /></button>
            </div>
          ))}
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setUnits([...units, { type: '', carpetArea: '', price: '' }])}><Icon name="plus" size={16} /> Add configuration</button>

          <div className="form-grid" style={{ marginTop: 20 }}>
            <label className="field"><span>Amenities (one per line)</span><textarea rows={5} value={f.amenities} onChange={set('amenities')} /></label>
            <label className="field"><span>Highlights (one per line)</span><textarea rows={5} value={f.highlights} onChange={set('highlights')} /></label>
            <label className="field span-2"><span>Photo URLs (one per line; first is the cover). Upload photos to Cloudinary, Google Drive public links won't work.</span><textarea rows={4} value={f.images} onChange={set('images')} /></label>
            <label className="field span-2"><span>Specifications (one group per line: Title: item; item; item)</span><textarea rows={5} value={f.specifications} onChange={set('specifications')} placeholder="Flooring: Vitrified tiles in living; Anti-skid tiles in toilets" /></label>
            <label className="field"><span>Nearby places (Place | distance | transport/education/health/shopping/leisure)</span><textarea rows={5} value={f.nearby} onChange={set('nearby')} placeholder="Airport | 4 km | transport" /></label>
            <label className="field"><span>Payment plan (Stage | percent, must total 100)</span><textarea rows={5} value={f.paymentPlan} onChange={set('paymentPlan')} placeholder="On booking | 10" /></label>
            <label className="field span-2"><span>Brochure PDF link (optional)</span><input value={f.brochureUrl} onChange={set('brochureUrl')} placeholder="https://…" /></label>
            <label className="check"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Featured on home page</label>
            <label className="check"><input type="checkbox" checked={f.published} onChange={set('published')} /> Visible on website</label>
          </div>
        </div>

        <footer className="modal-foot">
          {state.error && <p className="form-error">{state.error}</p>}
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn--brass" disabled={state.saving}>{state.saving ? <span className="spinner" /> : 'Save project'}</button>
        </footer>
      </motion.form>
    </motion.div>
  );
}
