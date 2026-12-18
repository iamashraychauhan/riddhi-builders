import { motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import Img from '../components/Img.jsx';
import IMG from '../data/images.js';
import Icon from '../components/Icon.jsx';
import { Reveal, Stagger, StaggerItem } from '../components/Motion.jsx';
import { Counter, PageHero, SectionHeading } from '../components/Bits.jsx';
import { SITE } from '../config/site.js';

// TODO: get the real years/milestones from the client, these are placeholders
const MILESTONES = [
  { year: '2010', title: 'The first foundation', text: 'Started with a G+3 residential building and a team of 12.' },
  { year: '2014', title: 'First gated community', text: 'Delivered our first gated project with a clubhouse and garden.' },
  { year: '2018', title: 'Into commercial', text: 'Expanded into retail and office spaces on main-road locations.' },
  { year: '2022', title: '1,000 families', text: 'Crossed one thousand homes handed over across two cities.' },
  { year: '2025', title: 'Villas & plotted layouts', text: 'Launched independent villas and NA-approved plotted developments.' },
];

const VALUES = [
  { icon: 'shield', title: 'Integrity', text: 'Clear titles, honest cost sheets and written commitments.' },
  { icon: 'ruler', title: 'Engineering first', text: 'Structural design, soil testing and slab-wise quality checks.' },
  { icon: 'leaf', title: 'Responsible building', text: 'Rainwater harvesting, solar provisions and open green spaces.' },
  { icon: 'users', title: 'Lifelong relationships', text: 'Responsive after-sales support long after possession.' },
];

export default function About() {
  useSeo({
    title: 'About us',
    description: 'The story, values and milestones of Riddhi Builders, a real-estate developer in Nagpur and Chhindwara focused on quality and on-time delivery.',
    path: '/about',
  });

  return (
    <>
      <PageHero eyebrow="Our story" title="Building trust, one home at a time" text="A developer that grew by keeping its promises." image={IMG.crewSite} />

      <section className="section">
        <div className="container split-2">
          <div>
            <SectionHeading eyebrow="Who we are" title="Developers, engineers and neighbours" />
            <Reveal delay={0.1}>
              <p className="lead">
                {SITE.name} designs and builds residential and commercial projects with an in-house team of engineers, site supervisors
                and customer-relations staff. We own every stage, from land acquisition and approvals to construction and handover,
                so the quality you see in the sample flat is the quality you get.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p>
                Our homes are planned for Indian families: Vastu-aware layouts, cross-ventilation, generous balconies and storage that
                actually fits. Our commercial spaces are placed on high-visibility roads with parking and power backup built in.
              </p>
            </Reveal>
          </div>
          <Reveal className="about-stack">
            <motion.div className="about-stack-a" whileHover={{ rotate: -2, scale: 1.02 }}>
              <Img src={IMG.midriseWhite} alt="Riddhi Builders residential project" sizes="(max-width: 820px) 100vw, 40vw" />
            </motion.div>
            <motion.div className="about-stack-b" whileHover={{ rotate: 2, scale: 1.02 }}>
              <Img src={IMG.livingWindow} alt="Sample flat interior" sizes="(max-width: 820px) 70vw, 30vw" width={800} />
            </motion.div>
          </Reveal>
        </div>
      </section>

      <section className="stats stats--light">
        <div className="container stats-grid">
          {SITE.stats.map((s) => <Counter key={s.label} {...s} />)}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="mv-grid">
            <Reveal className="mv-card">
              <p className="eyebrow">Mission</p>
              <h3>Quality homes that families can afford and be proud of, delivered on the date we promise.</h3>
            </Reveal>
            <Reveal className="mv-card mv-card--dark" delay={0.15}>
              <p className="eyebrow eyebrow--light">Vision</p>
              <h3>To be central India's most trusted name in residential and commercial development.</h3>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <SectionHeading eyebrow="Journey" title="Milestones" align="center" />
          <div className="vtimeline">
            <motion.span className="vtimeline-line" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease: 'easeInOut' }} />
            {MILESTONES.map((m, i) => (
              <motion.div
                key={m.year}
                className={`vtimeline-item ${i % 2 ? 'right' : 'left'}`}
                initial={{ opacity: 0, x: i % 2 ? 60 : -60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="vtimeline-dot" />
                <div className="vtimeline-card">
                  <b>{m.year}</b>
                  <h4>{m.title}</h4>
                  <p>{m.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split-2 split-2--reverse">
          <div>
            <SectionHeading eyebrow="Quality on site" title="Checked at every slab" />
            <Reveal delay={0.1}>
              <p className="lead">Our engineers sign off each stage before the next one starts: soil testing, foundation, every slab cast, plumbing pressure tests and electrical load checks.</p>
            </Reveal>
            <Stagger className="check-list">
              {['Soil investigation & structural design by licensed engineers', 'Cube tests for every concrete pour', 'Waterproofing tested before tiling', 'Snag inspection with you before handover'].map((t) => (
                <StaggerItem key={t}><Icon name="check" size={18} /> {t}</StaggerItem>
              ))}
            </Stagger>
          </div>
          <Reveal className="quality-photos">
            <Img src={IMG.workerFrame} alt="Structural work on site" sizes="(max-width: 820px) 50vw, 25vw" width={700} />
            <Img src={IMG.engineers} alt="Engineers reviewing work" sizes="(max-width: 820px) 50vw, 25vw" width={700} />
            <Img src={IMG.crane} alt="Tower crane at a Riddhi site" sizes="(max-width: 820px) 100vw, 50vw" width={1000} className="wide" />
          </Reveal>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <SectionHeading eyebrow="What we stand for" title="Our values" />
          <Stagger className="grid-4">
            {VALUES.map((v) => (
              <StaggerItem key={v.title} className="value-card">
                <Icon name={v.icon} size={28} />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
