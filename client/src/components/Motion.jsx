import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { SITE } from '../config/site.js';

const EASE = [0.22, 1, 0.36, 1];

// Fade + slide up when the block scrolls into view (only the first time)
export function Reveal({ children, delay = 0, y = 40, className = '', as = 'div' }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

// Wrap a list in <Stagger> and each <StaggerItem> comes in one after another
export function Stagger({ children, className = '', gap = 0.1 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } }}
    >
      {children}
    </motion.div>
  );
}

// Headline where each word slides up from behind a mask.
// Gotcha I hit: the trigger has to be on the parent. The words start hidden
// inside their masks, so the browser never thinks they're "in view" on their own.
export function SplitWords({ text, className = '', delay = 0, as = 'h1' }) {
  const Tag = motion[as] || motion.h1;
  const words = text.split(' ');
  return (
    <Tag
      className={`split ${className}`}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
    >
      {words.map((w, i) => (
        <span className="split-mask" key={`${w}-${i}`} aria-hidden="true">
          <motion.span
            className="split-word"
            variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 1, ease: EASE } } }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}

export function PageTransition({ children }) {
  return (
    <motion.main
      id="main"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="page-wipe"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      />
      {children}
    </motion.main>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
}

export function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function Preloader() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem('rb_seen'); } catch { return true; }
  });
  useEffect(() => {
    if (!show) return undefined;
    const t = setTimeout(() => {
      setShow(false);
      try { sessionStorage.setItem('rb_seen', '1'); } catch { /* ignore */ }
    }, 2100);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="preloader" exit={{ y: '-100%' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
          <svg viewBox="0 0 64 64" width="90" height="90" aria-hidden="true">
            <motion.path
              d="M14 50V26l12-8v32M26 50V14l14 8v28M40 50V30l10 6v14"
              fill="none"
              stroke="#d6b27c"
              strokeWidth="2.4"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            />
            <motion.path d="M10 50h44" stroke="#d6b27c" strokeWidth="2.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 1 }} />
          </svg>
          <motion.p initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.5em' }} transition={{ duration: 1.2, delay: 0.5 }}>
            RIDDHI BUILDERS
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function FloatingActions() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fab-stack">
      <AnimatePresence>
        {visible && (
          <motion.button
            className="fab fab--light"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Icon name="up" />
          </motion.button>
        )}
      </AnimatePresence>
      <a
        className="fab fab--whatsapp"
        href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hi Riddhi Builders, I would like to know more about your projects.')}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <Icon name="whatsapp" size={24} />
        <span className="fab-pulse" />
      </a>
    </div>
  );
}
