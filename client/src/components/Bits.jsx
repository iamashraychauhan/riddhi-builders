import useCountUp from '../hooks/useCountUp.js';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Reveal } from './Motion.jsx';
import Img from './Img.jsx';

export function Counter({ value, suffix = '', label }) {
  const [ref, n] = useCountUp(value);
  return (
    <div className="counter" ref={ref}>
      <strong>
        {n.toLocaleString('en-IN')}
        <span>{suffix}</span>
      </strong>
      <small>{label}</small>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, text, align = 'left', light = false }) {
  return (
    <Reveal className={`section-head section-head--${align} ${light ? 'section-head--light' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p className="section-text">{text}</p>}
    </Reveal>
  );
}

export function Marquee({ items, reverse = false }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee ${reverse ? 'marquee--reverse' : ''}`} aria-hidden="true">
      <div className="marquee-track">
        {row.map((t, i) => (
          <span key={i}>
            {t} <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}

export function PageHero({ eyebrow, title, text, image, children }) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 120]);
  return (
    <section className={`page-hero ${image ? 'page-hero--image' : ''}`}>
      {image && (
        <motion.div className="page-hero-bg" style={{ y }} initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}>
          <Img src={image} alt="" priority sizes="100vw" width={2000} />
        </motion.div>
      )}
      <div className="page-hero-grid" aria-hidden="true" />
      <div className="container">
        <Reveal>
          <p className="eyebrow eyebrow--light">{eyebrow}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1>{title}</h1>
        </Reveal>
        {text && (
          <Reveal delay={0.2}>
            <p className="page-hero-text">{text}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export function Skeleton({ count = 3 }) {
  return (
    <div className="grid-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton skeleton--media" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line short" />
        </div>
      ))}
    </div>
  );
}
