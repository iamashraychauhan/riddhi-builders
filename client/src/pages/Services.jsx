import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import Icon from '../components/Icon.jsx';
import Img from '../components/Img.jsx';
import IMG from '../data/images.js';
import { Reveal, Stagger, StaggerItem } from '../components/Motion.jsx';
import { PageHero, SectionHeading } from '../components/Bits.jsx';

const SERVICES = [
  {
    icon: 'building',
    title: 'Residential development',
    text: 'Apartments and gated communities, from land and approvals to possession.',
    points: ['1 – 4 BHK apartments', 'Gated communities', 'Affordable & PMAY-eligible homes'],
    image: IMG.towerWhite,
  },
  {
    icon: 'map',
    title: 'Commercial spaces',
    text: 'Shops, showrooms and offices on high-visibility roads.',
    points: ['Retail & showrooms', 'Office suites & full floors', 'Clinics and banks'],
    image: IMG.officeTowers,
  },
  {
    icon: 'key',
    title: 'Villas & bungalows',
    text: 'Independent homes with private gardens, built to your taste.',
    points: ['Customisable layouts', 'Premium specifications', 'Private lawns & parking'],
    image: IMG.villaDay,
  },
  {
    icon: 'ruler',
    title: 'Plotted development',
    text: 'NA & TP approved layouts with roads, drainage and utilities ready.',
    points: ['Clear titles', 'Immediate registry', 'Planned infrastructure'],
    image: IMG.plotsAerial,
  },
  {
    icon: 'hammer',
    title: 'Contract construction',
    text: 'Turnkey construction on your land, with fixed timelines and BOQ-based billing.',
    points: ['Structural design & BOQ', 'Civil, plumbing & electrical', 'Milestone billing'],
    image: IMG.underConstruction,
  },
  {
    icon: 'sofa',
    title: 'Interiors & finishing',
    text: 'Modular kitchens, wardrobes and full home interiors before you move in.',
    points: ['Modular kitchens', 'False ceilings & lighting', 'Turnkey furnishing'],
    image: IMG.livingChaise,
  },
];

const FAQ = [
  { q: 'Are your projects RERA registered?', a: 'Yes. Every launched project carries a RERA registration number, shown on its project page and in all brochures.' },
  { q: 'Do you help with home loans?', a: 'We have tie-ups with leading banks and housing finance companies. Our team helps with documentation from application to disbursement.' },
  { q: 'Can I visit a project before booking?', a: 'Absolutely. Book a site visit from any project page and we will arrange a guided tour, including pick-up if needed.' },
  { q: 'What is the payment schedule?', a: 'Ongoing projects follow a construction-linked plan: you pay in stages as each milestone (plinth, slabs, finishing) is completed.' },
  { q: 'Do you build on land I already own?', a: 'Yes, through our contract construction service with a transparent BOQ and milestone-based billing.' },
];

export default function Services() {
  useSeo({
    title: 'Services',
    description: 'Residential and commercial development, villas, plotted layouts, contract construction and interiors by Riddhi Builders.',
    path: '/services',
  });
  const [open, setOpen] = useState(0);

  return (
    <>
      <PageHero eyebrow="What we do" title="Services" text="One team for land, design, construction and handover." image={IMG.cranes} />

      <section className="section">
        <div className="container">
          <Stagger className="services-grid" gap={0.08}>
            {SERVICES.map((s) => (
              <StaggerItem key={s.title} className="service-card">
                <div className="service-art"><Img src={s.image} alt={s.title} width={800} /></div>
                <div className="service-body">
                  <span className="service-icon"><Icon name={s.icon} size={24} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <ul>
                    {s.points.map((pt) => <li key={pt}><Icon name="check" size={16} /> {pt}</li>)}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container faq-wrap">
          <SectionHeading eyebrow="Questions" title="Frequently asked" text="Can't find your answer? Call us or drop an enquiry." />
          <div className="faq">
            {FAQ.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.05} className={`faq-item ${open === i ? 'open' : ''}`}>
                <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                  <span>{f.q}</span>
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="faq-plus"><Icon name="plus" size={20} /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }}>
                      <p>{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container center">
          <Reveal>
            <h2 className="big-cta">Have land or a plan in mind?</h2>
            <Link to="/contact" className="btn btn--brass">Talk to our team <Icon name="arrow" size={18} /></Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
