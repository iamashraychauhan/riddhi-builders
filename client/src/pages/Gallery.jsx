import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import IMG from '../data/images.js';
import Img from '../components/Img.jsx';
import Lightbox from '../components/Lightbox.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero } from '../components/Bits.jsx';

// TODO: swap in real site photos once the client shares them. Keep the cat on each one for the filters.
const PHOTOS = [
  { src: IMG.balconiesDusk, alt: 'Apartment tower at dusk', cat: 'Exteriors' },
  { src: IMG.livingWindow, alt: 'Living room with large windows', cat: 'Interiors' },
  { src: IMG.poolTrees, alt: 'Swimming pool surrounded by trees', cat: 'Amenities' },
  { src: IMG.villaPool, alt: 'Villa with private pool', cat: 'Exteriors' },
  { src: IMG.kitchenMarble, alt: 'Kitchen with marble island', cat: 'Interiors' },
  { src: IMG.workerFrame, alt: 'Structural work in progress', cat: 'Construction' },
  { src: IMG.towerLow, alt: 'High-rise residential tower', cat: 'Exteriors' },
  { src: IMG.gymWindows, alt: 'Gym with treadmills', cat: 'Amenities' },
  { src: IMG.bedroomCity, alt: 'Master bedroom with city view', cat: 'Interiors' },
  { src: IMG.officePanels, alt: 'Commercial building facade', cat: 'Exteriors' },
  { src: IMG.lawn, alt: 'Landscaped lawn', cat: 'Amenities' },
  { src: IMG.crane, alt: 'Tower crane on site', cat: 'Construction' },
  { src: IMG.livingTidy, alt: 'Furnished living room', cat: 'Interiors' },
  { src: IMG.officeLobby, alt: 'Office lobby and reception', cat: 'Interiors' },
  { src: IMG.villaModern, alt: 'Modern villa exterior', cat: 'Exteriors' },
  { src: IMG.underConstruction, alt: 'Building under construction', cat: 'Construction' },
  { src: IMG.gardenBench, alt: 'Garden seating', cat: 'Amenities' },
  { src: IMG.bedroomWood, alt: 'Bedroom with wooden furniture', cat: 'Interiors' },
  { src: IMG.midriseWhite, alt: 'Mid-rise apartments', cat: 'Exteriors' },
  { src: IMG.engineers, alt: 'Engineers on site', cat: 'Construction' },
  { src: IMG.poolBrick, alt: 'Indoor swimming pool', cat: 'Amenities' },
  { src: IMG.kitchenIsland, alt: 'Kitchen with island and window', cat: 'Interiors' },
  { src: IMG.plotsAerial, alt: 'Aerial view of a plotted development', cat: 'Exteriors' },
  { src: IMG.cranes, alt: 'Cranes above a construction site', cat: 'Construction' },
];

const CATS = ['All', 'Exteriors', 'Interiors', 'Amenities', 'Construction'];

export default function Gallery() {
  useSeo({
    title: 'Gallery',
    description: 'Photos of Riddhi Builders projects: building exteriors, sample flat interiors, amenities and construction progress.',
    path: '/gallery',
  });
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState(null);
  const list = useMemo(() => (cat === 'All' ? PHOTOS : PHOTOS.filter((p) => p.cat === cat)), [cat]);

  return (
    <>
      <PageHero eyebrow="Gallery" title="See it for yourself" text="Exteriors, sample flats, amenities and progress from our sites." image={IMG.towerAngle} />
      <section className="section section--tight">
        <div className="container">
          <div className="chips" role="tablist">
            {CATS.map((c) => (
              <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                {cat === c && <motion.span layoutId="chip-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span>{c}</span>
                <small>{c === 'All' ? PHOTOS.length : PHOTOS.filter((p) => p.cat === c).length}</small>
              </button>
            ))}
          </div>
          <motion.div className="masonry" layout>
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.button
                  layout
                  key={p.src}
                  className="masonry-item"
                  onClick={() => setOpen(i)}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45, delay: (i % 8) * 0.04 }}
                  aria-label={`Open ${p.alt}`}
                >
                  <Img src={p.src} alt={p.alt} width={800} sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 33vw" className={`ratio-${i % 3}`} />
                  <span className="masonry-cap"><Icon name="grid" size={16} /> {p.alt}<small>{p.cat}</small></span>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
      <Lightbox items={list.map((p) => ({ ...p, caption: `${p.alt} · ${p.cat}` }))} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}
