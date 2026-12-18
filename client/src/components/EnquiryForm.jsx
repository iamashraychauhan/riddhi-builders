import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api.js';
import Icon from './Icon.jsx';

const BUDGETS = ['Under ₹30 L', '₹30 – 60 L', '₹60 L – 1 Cr', '₹1 Cr +'];

export default function EnquiryForm({ project, source = 'contact', compact = false, title = 'Request a call back', dark = false }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', budget: '', message: '', visitDate: '', website: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: 'idle', message: '' });

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Please enter your name';
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) er.phone = 'Enter a valid 10-digit mobile number';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = 'Enter a valid email';
    setErrors(er);
    return !Object.keys(er).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setState({ status: 'loading', message: '' });
    try {
      const res = await api.enquire({
        ...form,
        projectId: project?._id && !String(project._id).startsWith('sample') ? project._id : undefined,
        message: project && !form.message ? `Interested in ${project.title}` : form.message,
        source: form.visitDate ? 'site-visit' : source,
      });
      setState({ status: 'success', message: res.message });
    } catch (err) {
      setErrors(err.errors || {});
      setState({ status: 'error', message: err.message });
    }
  };

  return (
    <div className={`enquiry ${dark ? 'enquiry--dark' : ''}`}>
      <AnimatePresence mode="wait">
        {state.status === 'success' ? (
          <motion.div key="ok" className="enquiry-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <motion.span className="enquiry-tick" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
              <Icon name="check" size={34} stroke={2.4} />
            </motion.span>
            <h3>We have your details</h3>
            <p>{state.message}</p>
            <button className="btn btn--ghost btn--sm" onClick={() => { setForm({ name: '', phone: '', email: '', budget: '', message: '', visitDate: '', website: '' }); setState({ status: 'idle', message: '' }); }}>
              Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {title && <h3 className="enquiry-title">{title}</h3>}
            {project && <p className="enquiry-sub">For <strong>{project.title}</strong>, {project.location}</p>}
            <div className={`form-grid ${compact ? 'form-grid--compact' : ''}`}>
              <Field label="Full name" error={errors.name}>
                <input value={form.name} onChange={set('name')} autoComplete="name" />
              </Field>
              <Field label="Mobile number" error={errors.phone}>
                <input value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" maxLength={14} />
              </Field>
              {!compact && (
                <Field label="Email (optional)" error={errors.email}>
                  <input value={form.email} onChange={set('email')} type="email" autoComplete="email" />
                </Field>
              )}
              <Field label="Budget">
                <select value={form.budget} onChange={set('budget')}>
                  <option value="">Select budget</option>
                  {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
              {project && (
                <Field label="Preferred site visit date (optional)">
                  <input type="date" value={form.visitDate} onChange={set('visitDate')} min={new Date().toISOString().slice(0, 10)} />
                </Field>
              )}
              {!compact && (
                <Field label="Message" className="span-2">
                  <textarea rows={3} value={form.message} onChange={set('message')} placeholder="Tell us what you are looking for" />
                </Field>
              )}
              {/* hidden trap field: real people never see it, spam bots fill it in */}
              <input className="hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" />
            </div>
            {state.status === 'error' && <p className="form-error" role="alert">{state.message}</p>}
            <button className="btn btn--brass btn--block" disabled={state.status === 'loading'}>
              {state.status === 'loading' ? <span className="spinner" /> : <>Submit enquiry <Icon name="arrow" size={18} /></>}
            </button>
            <p className="form-note">By submitting, you agree to be contacted by Riddhi Builders on call or WhatsApp.</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, error, children, className = '' }) {
  return (
    <label className={`field ${error ? 'field--error' : ''} ${className}`}>
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  );
}
