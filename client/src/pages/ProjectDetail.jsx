import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import { api } from '../api.js';
import Img from '../components/Img.jsx';
import Lightbox from '../components/Lightbox.jsx';
import FloorPlan from '../components/FloorPlan.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import EmiCalculator from '../components/EmiCalculator.jsx';
import Icon from '../components/Icon.jsx';
import { Reveal, Stagger, StaggerItem } from '../components/Motion.jsx';
import { SectionHeading } from '../components/Bits.jsx';
import { formatPrice } from '../utils.js';
import { SITE } from '../config/site.js';

const AMENITY_ICONS = [
  [/pool/i, 'wave'], [/gym/i, 'dumbbell'], [/garden|green|lawn|park|boulevard/i, 'leaf'], [/security|cctv|gated|fire/i, 'shield'],
  [/power|ev|electric|light|cabling/i, 'bolt'], [/kid|play/i, 'star'], [/parking|lift/i, 'building'], [/temple|hall|club|conference|food/i, 'users'],
  [/road|track|jog/i, 'map'], [/water|drain|rain/i, 'drop'],
];
const amenityIcon = (a) => AMENITY_ICONS.find(([rx]) => rx.test(a))?.[1] || 'check';

const NEARBY_ICONS = { transport: 'map', education: 'book', health: 'plus', shopping: 'bag', leisure: 'leaf' };

const SECTIONS = [
  ['overview', 'Overview'],
  ['plans', 'Floor plans'],
  ['specs', 'Specifications'],
  ['amenities', 'Amenities'],
  ['location', 'Location'],
  ['payment', 'Payment plan'],
  ['emi', 'EMI'],
];

export default function ProjectDetail() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const [unit, setUnit] = useState(0);
  const [spy, setSpy] = useState('overview');

  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    setActive(0);
    setUnit(0);
    api.project(slug)
      .then((r) => alive && setState({ loading: false, ...r }))
      .catch((e) => alive && setState({ loading: false, error: e.message, status: e.status }));
    return () => { alive = false; };
  }, [slug]);

  const p = state.project;
  const gallery = useMemo(() => (p?.images?.length ? p.images : ['']).map((src, i) => ({ src, alt: `${p?.title} photo ${i + 1}`, caption: p?.title })), [p]);

  // slideshow: move to the next photo every 6s (paused while the lightbox is open)
  useEffect(() => {
    if (!p || gallery.length < 2 || lightbox !== null) return undefined;
    const t = setInterval(() => setActive((a) => (a + 1) % gallery.length), 6000);
    return () => clearInterval(t);
  }, [p, gallery.length, lightbox]);

  // highlight the section menu item for whatever is in the middle of the screen
  useEffect(() => {
    if (!p) return undefined;
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setSpy(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [p]);

  useSeo({
    title: p ? `${p.title}, ${p.location}` : 'Project',
    description: p ? `${p.title} by Riddhi Builders at ${p.location}, ${p.city}. ${p.units?.map((u) => u.type).join(', ')} from ${formatPrice(p.priceFrom)}. ${p.status}.` : '',
    path: `/projects/${slug}`,
  });

  if (state.loading) {
    return <div className="detail-loading"><span className="spinner spinner--dark" /></div>;
  }
  if (state.error || !p) {
    return (
      <div className="container empty empty--page">
        <Icon name="building" size={48} />
        <h1>{state.status === 404 ? 'Project not found' : 'Could not load this project'}</h1>
        <p>{state.status === 404 ? 'It may have been renamed or removed.' : 'Please check your connection and try again.'}</p>
        <Link to="/projects" className="btn btn--brass">Back to projects</Link>
      </div>
    );
  }

  const fallback = { category: p.category, palette: p.palette ?? 0, floors: p.floors };
  const facts = [
    { label: 'Starting price', value: formatPrice(p.priceFrom) },
    { label: 'Possession', value: p.possession || '—' },
    { label: 'Total units', value: p.totalUnits || '—' },
    { label: p.category === 'Plots' ? 'Plot sizes' : 'Floors', value: p.category === 'Plots' ? p.units.map((u) => u.carpetArea).join(' / ') + ' sq.ft' : `G + ${Math.max(0, (p.floors || 1) - 1)}` },
    { label: 'Land parcel', value: p.areaAcres ? `${p.areaAcres} acres` : '—' },
    { label: 'RERA no.', value: p.reraNo || '—' },
  ];
  const sections = SECTIONS.filter(([id]) =>
    (id !== 'plans' || p.units?.length) &&
    (id !== 'specs' || p.specifications?.length) &&
    (id !== 'payment' || p.paymentPlan?.length)
  );
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const selected = p.units?.[unit];

  return (
    <>
      <section className="detail-hero">
        <div className="detail-hero-art">
          <AnimatePresence initial={false}>
            <motion.button
              key={active}
              className="detail-hero-frame"
              onClick={() => setLightbox(active)}
              aria-label="Open photo gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
            >
              <Img src={gallery[active].src} alt={gallery[active].alt} priority={active === 0} sizes="100vw" width={2200} className="kenburns" fallback={{ ...fallback, variant: active }} />
            </motion.button>
          </AnimatePresence>
        </div>
        <div className="hero-shade hero-shade--detail" />
        <div className="container detail-hero-content">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link><span>/</span><Link to="/projects">Projects</Link><span>/</span><b>{p.title}</b>
            </nav>
            <div className="detail-badges">
              <span className={`badge badge--${p.status.toLowerCase()}`}>{p.status}</span>
              <span className="badge badge--glass">{p.category}</span>
              {p.reraNo && p.reraNo !== 'Applied' && <span className="badge badge--glass">RERA registered</span>}
            </div>
            <h1>{p.title}</h1>
            <p className="detail-loc"><Icon name="pin" size={18} /> {p.location}, {p.city}</p>
            <p className="detail-tag">{p.tagline}</p>
            <div className="detail-hero-price">
              <div><small>Starting from</small><strong>{formatPrice(p.priceFrom)}</strong></div>
              <a href="#enquire" className="btn btn--brass">Book a site visit</a>
            </div>
          </motion.div>
          <div className="thumbs" aria-label="Gallery thumbnails">
            {gallery.map((g, i) => (
              <button key={i} className={`thumb ${i === active ? 'active' : ''}`} onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`}>
                <Img src={g.src} alt="" width={240} sizes="96px" fallback={{ ...fallback, variant: i }} />
              </button>
            ))}
            <button className="thumb thumb--all" onClick={() => setLightbox(0)}>
              <Icon name="grid" size={18} /> <span>{gallery.length} photos</span>
            </button>
          </div>
        </div>
      </section>

      <nav className="section-nav" aria-label="Project sections">
        <div className="container section-nav-inner">
          {sections.map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} className={spy === id ? 'active' : ''}>
              {label}
              {spy === id && <motion.span layoutId="spy" className="section-nav-bar" />}
            </button>
          ))}
        </div>
      </nav>

      <section className="section section--tight">
        <div className="container detail-layout">
          <div className="detail-main">
            <div id="overview" className="anchor">
              <Stagger className="facts">
                {facts.map((f) => (
                  <StaggerItem key={f.label} className="fact">
                    <small>{f.label}</small>
                    <strong>{f.value}</strong>
                  </StaggerItem>
                ))}
              </Stagger>

              {p.status !== 'Completed' && (
                <Reveal className="progress-block">
                  <div className="progress-top">
                    <span>Construction progress</span>
                    <b>{p.progress}%</b>
                  </div>
                  <div className="progress-bar">
                    <motion.span initial={{ width: 0 }} whileInView={{ width: `${p.progress}%` }} viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                </Reveal>
              )}

              <Reveal className="detail-block">
                <h2>Overview</h2>
                <p className="lead">{p.description}</p>
                {p.highlights?.length > 0 && (
                  <ul className="highlights">
                    {p.highlights.map((h) => <li key={h}><Icon name="check" size={18} /> {h}</li>)}
                  </ul>
                )}
              </Reveal>

              {gallery.length > 2 && (
                <div className="detail-block">
                  <div className="photo-grid">
                    {gallery.slice(1, 5).map((g, i) => (
                      <button key={i} className="photo-grid-item" onClick={() => setLightbox(i + 1)} aria-label={`Open photo ${i + 2}`}>
                        <Img src={g.src} alt={g.alt} width={700} sizes="(max-width: 820px) 50vw, 25vw" fallback={{ ...fallback, variant: i + 1 }} />
                        {i === 3 && gallery.length > 5 && <span className="photo-more">+{gallery.length - 5}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {p.units?.length > 0 && (
              <div id="plans" className="detail-block anchor">
                <Reveal><h2>Floor plans & pricing</h2></Reveal>
                <div className="unit-tabs" role="tablist">
                  {p.units.map((u, i) => (
                    <button key={u.type} role="tab" aria-selected={unit === i} className={unit === i ? 'active' : ''} onClick={() => setUnit(i)}>
                      {unit === i && <motion.span layoutId="unit-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                      <span>{u.type}</span>
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={unit} className="plan-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
                    <div className="plan-drawing">
                      <FloorPlan type={selected.type} area={selected.carpetArea} />
                      <small>Indicative layout. Final plans as per approved drawings.</small>
                    </div>
                    <div className="plan-info">
                      <h3>{selected.type}</h3>
                      <dl>
                        <div><dt>Carpet area</dt><dd>{selected.carpetArea.toLocaleString('en-IN')} sq.ft</dd></div>
                        <div><dt>Starting price</dt><dd>{formatPrice(selected.price)}</dd></div>
                        <div><dt>Price per sq.ft</dt><dd>₹{Math.round(selected.price / selected.carpetArea).toLocaleString('en-IN')}</dd></div>
                        <div><dt>Possession</dt><dd>{p.possession}</dd></div>
                      </dl>
                      <a href="#enquire" className="btn btn--brass btn--block">Get detailed cost sheet</a>
                    </div>
                  </motion.div>
                </AnimatePresence>
                <div className="table-wrap">
                  <table className="price-table">
                    <thead>
                      <tr><th>Type</th><th>Carpet area</th><th>Starting price</th></tr>
                    </thead>
                    <tbody>
                      {p.units.map((u, i) => (
                        <tr key={u.type} onClick={() => setUnit(i)} className={unit === i ? 'selected' : ''}>
                          <td><strong>{u.type}</strong></td>
                          <td>{u.carpetArea.toLocaleString('en-IN')} sq.ft</td>
                          <td>{formatPrice(u.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {p.specifications?.length > 0 && (
              <div id="specs" className="detail-block anchor">
                <Reveal><h2>Specifications</h2></Reveal>
                <Stagger className="spec-grid" gap={0.06}>
                  {p.specifications.map((s) => (
                    <StaggerItem key={s.title} className="spec-card">
                      <h4>{s.title}</h4>
                      <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            )}

            {p.amenities?.length > 0 && (
              <div id="amenities" className="detail-block anchor">
                <Reveal><h2>Amenities</h2></Reveal>
                <Stagger className="amenities" gap={0.05}>
                  {p.amenities.map((a) => (
                    <StaggerItem key={a} className="amenity">
                      <Icon name={amenityIcon(a)} size={22} />
                      <span>{a}</span>
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            )}

            <div id="location" className="detail-block anchor">
              <Reveal><h2>Location advantages</h2></Reveal>
              <div className="location-grid">
                <Reveal className="map-frame">
                  <iframe
                    title={`${p.title} location map`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(`${p.location}, ${p.city}`)}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </Reveal>
                {p.nearby?.length > 0 && (
                  <Stagger className="nearby" gap={0.06}>
                    {p.nearby.map((n) => (
                      <StaggerItem key={n.place} className="nearby-item">
                        <span className="nearby-icon"><Icon name={NEARBY_ICONS[n.kind] || 'pin'} size={18} /></span>
                        <span>{n.place}</span>
                        <b>{n.distance}</b>
                      </StaggerItem>
                    ))}
                  </Stagger>
                )}
              </div>
            </div>

            {p.paymentPlan?.length > 0 && (
              <div id="payment" className="detail-block anchor">
                <Reveal><h2>Payment plan</h2></Reveal>
                <div className="pay-bar">
                  {p.paymentPlan.map((s, i) => (
                    <motion.span
                      key={s.stage}
                      style={{ flexBasis: `${s.percent}%` }}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.12, duration: 0.6 }}
                      title={`${s.stage}: ${s.percent}%`}
                    />
                  ))}
                </div>
                <ol className="pay-steps">
                  {p.paymentPlan.map((s) => (
                    <li key={s.stage}><span>{s.stage}</span><b>{s.percent}%</b></li>
                  ))}
                </ol>
                <p className="muted small-note">{p.status === 'Completed' ? 'Ready-possession payment schedule.' : 'Construction-linked plan: you pay as each stage is completed.'} Stamp duty, registration and GST as applicable.</p>
              </div>
            )}

            <div id="emi" className="detail-block anchor">
              <Reveal><h2>Estimate your EMI</h2></Reveal>
              <EmiCalculator defaultPrice={p.priceFrom} />
            </div>
          </div>

          <aside className="detail-side" id="enquire">
            <div className="sticky-card">
              <EnquiryForm project={p} source="project" compact title="Book a site visit" />
              <div className="side-contact">
                <a href={SITE.phoneHref}><Icon name="phone" size={18} /> Call</a>
                <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, I am interested in ${p.title}, ${p.location}.`)}`} target="_blank" rel="noreferrer">
                  <Icon name="whatsapp" size={18} /> WhatsApp
                </a>
              </div>
              {p.brochureUrl ? (
                <a className="brochure-btn" href={p.brochureUrl} target="_blank" rel="noreferrer"><Icon name="download" size={18} /> Download brochure</a>
              ) : (
                <p className="side-note"><Icon name="download" size={16} /> Ask for the brochure in your enquiry and we will send it on WhatsApp.</p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {state.related?.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <SectionHeading eyebrow="You may also like" title="Similar projects" />
            <div className="grid-3">
              {state.related.map((r, i) => <ProjectCard key={r._id || r.slug} project={r} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <div className="mobile-cta">
        <a href={SITE.phoneHref} className="btn btn--ghost"><Icon name="phone" size={18} /> Call</a>
        <a href="#enquire" className="btn btn--brass">Book site visit</a>
      </div>

      <Lightbox items={gallery.filter((g) => g.src)} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
    </>
  );
}
