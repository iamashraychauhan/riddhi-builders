import { useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon.jsx';
import { imageUrl } from './Img.jsx';

// Full-screen photo viewer. Arrow keys, Esc and swipe all work.
// items look like [{ src, alt, caption }]
export default function Lightbox({ items, index, onClose, onChange }) {
  const open = index !== null && index !== undefined && index >= 0;
  const go = useCallback((d) => onChange((index + d + items.length) % items.length), [index, items.length, onChange]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, go, onClose]);

  const item = open ? items[index] : null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <button className="lightbox-close" onClick={onClose} aria-label="Close"><Icon name="close" size={26} /></button>
          {items.length > 1 && (
            <>
              <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous image"><Icon name="arrowLeft" size={26} /></button>
              <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next image"><Icon name="arrow" size={26} /></button>
            </>
          )}
          <AnimatePresence mode="wait">
            <motion.figure
              key={index}
              className="lightbox-figure"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(e, info) => {
                if (info.offset.x < -80) go(1);
                if (info.offset.x > 80) go(-1);
              }}
            >
              <img src={imageUrl(item.src, 1800, 80)} alt={item.alt || ''} draggable="false" />
              <figcaption>
                <span>{item.caption || item.alt}</span>
                <small>{index + 1} / {items.length}</small>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
