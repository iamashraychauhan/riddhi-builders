import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import { api } from '../api.js';
import { SITE } from '../config/site.js';
import IMG from '../data/images.js';
import posts from '../data/posts.js';
import Img from '../components/Img.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import EmiCalculator from '../components/EmiCalculator.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import Icon from '../components/Icon.jsx';
import PostCard from '../components/PostCard.jsx';
import { Reveal, SplitWords, Stagger, StaggerItem } from '../components/Motion.jsx';
import { Counter, Marquee, SectionHeading, Skeleton } from '../components/Bits.jsx';

const SLIDES = [
  { src: IMG.balconiesDusk, label: 'Riddhi Heights', sub: 'Wardha Road, Nagpur' },
  { src: IMG.villaPool, label: 'Riddhi Villas', sub: 'Hingna Road, Nagpur' },
  { src: IMG.officeDusk, label: 'Riddhi Business Park', sub: 'Chhindwara Road, Nagpur' },
];

const WHY = [
  { icon: 'shield', title: 'RERA registered', text: 'Every project is registered, with approvals and title documents shared before you book.' },
  { icon: 'clock', title: 'On-time possession', text: 'Milestone-linked construction and regular progress updates, so you always know where your home stands.' },
  { icon: 'hammer', title: 'Built to last', text: 'Earthquake-resistant RCC frames, branded fittings and quality checks at every slab.' },
  { icon: 'rupee', title: 'Transparent pricing', text: 'All-inclusive cost sheets with no hidden charges, and tie-ups with leading banks for quick home loans.' },
];

const STEPS = [
  { n: '01', title: 'Enquire', text: 'Tell us your budget and preferred location.' },
  { n: '02', title: 'Site visit', text: 'A guided tour of the project and sample flat, with pick-up if needed.' },
  { n: '03', title: 'Book', text: 'Choose your unit, get a clear cost sheet and sign the agreement.' },
  { n: '04', title: 'Home loan', text: 'Our team handles paperwork with partner banks.' },
  { n: '05', title: 'Move in', text: 'Possession with a handover kit and documents.' },
];

const LIFESTYLE = [
  { src: IMG.poolTrees, title: 'Resort-style pool', cls: 'tall' },
  { src: IMG.gymWindows, title: 'Fully equipped gym' },
  { src: IMG.lawn, title: 'Landscaped gardens' },
  { src: IMG.livingTidy, title: 'Light-filled living rooms', cls: 'wide' },
  { src: IMG.kitchenMarble, title: 'Modular-ready kitchens' },
];

const AMENITIES = ['Clubhouse', 'Swimming Pool', 'Landscaped Gardens', 'Gymnasium', 'EV Charging', '24×7 Security', 'Kids Play Zone', 'Jogging Track', 'Power Backup', 'Rainwater Harvesting'];

export default function Home() {
  useSeo({
    description: 'Riddhi Builders: RERA-registered apartments, villas, plots and commercial spaces in Nagpur and Chhindwara. Explore projects and book a free site visit.',
    path: '/',
  });

  const [featured, setFeatured] = useState(null);
  const [slide, setSlide] = useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const artY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    api.projects({ featured: 'true', limit: 6 }).then((r) => setFeatured(r.items)).catch(() => setFeatured([]));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <motion.div className="hero-art" style={{ y: artY }}>
            <AnimatePresence initial={false}>
              <motion.div
                key={slide}
                className="hero-slide"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
              >
                <Img src={SLIDES[slide].src} alt={SLIDES[slide].label} priority={slide === 0} sizes="100vw" width={2200} className="kenburns" />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <div className="hero-shade" />
        </div>
        <motion.div className="container hero-content" style={{ y: textY, opacity: fade }}>
          <motion.p className="eyebrow eyebrow--light" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            Nagpur · Chhindwara
          </motion.p>
          <SplitWords text="Homes built to last generations" className="hero-title" delay={0.4} />
          <motion.p className="hero-sub" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}>
            Apartments, villas, plots and commercial spaces planned around light, space and the way families actually live.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8 }}>
            <Link to="/projects" className="btn btn--brass">Explore projects <Icon name="arrow" size={18} /></Link>
            <a href={SITE.phoneHref} className="btn btn--outline-light"><Icon name="phone" size={18} /> Talk to us</a>
          </motion.div>
        </motion.div>
        <div className="hero-slide-info container" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={slide} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <strong>{SLIDES[slide].label}</strong>
              <span>{SLIDES[slide].sub}</span>
            </motion.div>
          </AnimatePresence>
          <div className="hero-dots">
            {SLIDES.map((s, i) => (
              <button key={s.label} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} aria-label={`Show ${s.label}`}>
                <span style={{ animationDuration: '6.5s' }} />
              </button>
            ))}
          </div>
        </div>
        <QuickSearch />
      </section>

      {/* Stats */}
      <section className="stats">
        <div className="container stats-grid">
          {SITE.stats.map((s) => <Counter key={s.label} {...s} />)}
        </div>
      </section>

      {/* About teaser */}
      <section className="section">
        <div className="container split-2">
          <Reveal className="about-visual">
            <div className="about-frame">
              <Img src={IMG.engineers} alt="Riddhi Builders engineers on site" sizes="(max-width: 820px) 100vw, 50vw" />
            </div>
            <div className="about-frame about-frame--small">
              <Img src={IMG.villaWhite} alt="A completed Riddhi Builders home" sizes="300px" width={600} />
            </div>
            <motion.div className="about-badge" initial={{ rotate: -12, scale: 0.6, opacity: 0 }} whileInView={{ rotate: 0, scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 120, delay: 0.3 }}>
              <strong>{SITE.stats[0].value}{SITE.stats[0].suffix}</strong>
              <span>years of<br />trust</span>
            </motion.div>
          </Reveal>
          <div>
            <SectionHeading eyebrow="About Riddhi" title="We build the way we would for our own family" />
            <Reveal delay={0.1}>
              <p className="lead">
                From our first residential building to gated communities and commercial hubs, Riddhi Builders has grown on one promise:
                build honestly, hand over on time, and stay reachable long after possession.
              </p>
            </Reveal>
            <Stagger className="check-list">
              {['In-house engineering & site supervision', 'Clear titles and bank-approved projects', 'Vastu-aware, well-ventilated layouts'].map((t) => (
                <StaggerItem key={t}><Icon name="check" size={18} /> {t}</StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.2}>
              <Link to="/about" className="link-arrow">Our story <Icon name="arrow" size={18} /></Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="section section--tint">
        <div className="container">
          <div className="section-row">
            <SectionHeading eyebrow="Featured" title="Signature projects" text="Homes, villas and offices available now." />
            <Reveal><Link to="/projects" className="btn btn--ghost">View all projects <Icon name="arrow" size={18} /></Link></Reveal>
          </div>
          {featured === null ? (
            <Skeleton count={3} />
          ) : (
            <div className="grid-3">
              {featured.slice(0, 3).map((p, i) => <ProjectCard key={p._id || p.slug} project={p} index={i} />)}
            </div>
          )}
        </div>
      </section>

      <Marquee items={AMENITIES} />

      {/* Lifestyle */}
      <section className="section">
        <div className="container">
          <div className="section-row">
            <SectionHeading eyebrow="Lifestyle" title="Amenities that make a home" text="Every Riddhi community is planned with spaces to unwind, play and stay active." />
            <Reveal><Link to="/gallery" className="btn btn--ghost">Open gallery <Icon name="arrow" size={18} /></Link></Reveal>
          </div>
          <Stagger className="mosaic" gap={0.08}>
            {LIFESTYLE.map((l) => (
              <StaggerItem key={l.title} className={`mosaic-item ${l.cls || ''}`}>
                <Img src={l.src} alt={l.title} sizes="(max-width: 820px) 100vw, 40vw" width={900} />
                <span className="mosaic-cap">{l.title}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Why us */}
      <section className="section section--dark why-section">
        <div className="why-bg" aria-hidden="true"><Img src={IMG.cranes} alt="" sizes="100vw" width={1800} /></div>
        <div className="container">
          <SectionHeading eyebrow="Why Riddhi" title="Four promises on every project" light align="center" />
          <Stagger className="grid-4">
            {WHY.map((w) => (
              <StaggerItem key={w.title} className="why-card">
                <span className="why-icon"><Icon name={w.icon} size={26} /></span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Process */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="How it works" title="From first call to house keys" align="center" />
          <div className="timeline">
            <motion.div className="timeline-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
            <Stagger className="timeline-steps" gap={0.18}>
              {STEPS.map((s) => (
                <StaggerItem key={s.n} className="timeline-step">
                  <span className="timeline-dot">{s.n}</span>
                  <h4>{s.title}</h4>
                  <p>{s.text}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Emi */}
      <section className="section section--tint">
        <div className="container">
          <SectionHeading eyebrow="Plan your budget" title="Home loan EMI calculator" text="Move the sliders to see what your monthly instalment could look like." />
          <Reveal><EmiCalculator /></Reveal>
        </div>
      </section>

      {/* Blog */}
      <section className="section">
        <div className="container">
          <div className="section-row">
            <SectionHeading eyebrow="Buyer's guide" title="Before you buy" text="Plain-language guides to help you buy with confidence." />
            <Reveal><Link to="/blog" className="btn btn--ghost">All articles <Icon name="arrow" size={18} /></Link></Reveal>
          </div>
          <Stagger className="grid-3">
            {posts.slice(0, 3).map((p) => (
              <StaggerItem key={p.slug}>
                <PostCard post={p} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Cta */}
      <section className="cta">
        <div className="cta-art" aria-hidden="true">
          <Img src={IMG.villaNight} alt="" sizes="100vw" width={1800} />
        </div>
        <div className="container cta-grid">
          <div>
            <SplitWords as="h2" text="Ready to see your future home?" className="cta-title" />
            <Reveal delay={0.2}><p className="cta-text">Book a free site visit. We will arrange pick-up and drop, and walk you through the sample flat.</p></Reveal>
          </div>
          <Reveal delay={0.2}>
            <EnquiryForm compact source="callback" title="Get a call back" />
          </Reveal>
        </div>
      </section>
    </>
  );
}

function QuickSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState({ category: '', status: '', q: '' });
  const go = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v));
    navigate(`/projects${params.toString() ? `?${params}` : ''}`);
  };
  return (
    <motion.form className="quick-search container" onSubmit={go} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
      <label>
        <span>Looking for</span>
        <select value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value })}>
          <option value="">Any property</option>
          <option>Residential</option>
          <option>Commercial</option>
          <option>Villas</option>
          <option>Plots</option>
        </select>
      </label>
      <label>
        <span>Status</span>
        <select value={q.status} onChange={(e) => setQ({ ...q, status: e.target.value })}>
          <option value="">Any</option>
          <option>Ongoing</option>
          <option>Completed</option>
          <option>Upcoming</option>
        </select>
      </label>
      <label className="grow">
        <span>Location</span>
        <input placeholder="Wardha Road, Besa, Chhindwara…" value={q.q} onChange={(e) => setQ({ ...q, q: e.target.value })} />
      </label>
      <button className="btn btn--brass"><Icon name="search" size={18} /> Search</button>
    </motion.form>
  );
}
