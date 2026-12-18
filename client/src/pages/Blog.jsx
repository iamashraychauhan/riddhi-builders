import { Link } from 'react-router-dom';
import useSeo from '../hooks/useSeo.js';
import posts from '../data/posts.js';
import IMG from '../data/images.js';
import Img from '../components/Img.jsx';
import Icon from '../components/Icon.jsx';
import PostCard from '../components/PostCard.jsx';
import { Reveal, Stagger, StaggerItem } from '../components/Motion.jsx';
import { PageHero } from '../components/Bits.jsx';

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Blog() {
  useSeo({
    title: "Buyer's guide",
    description: 'Guides for home buyers: carpet area, RERA, home loan documents and site visit checklists, from Riddhi Builders.',
    path: '/blog',
  });
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHero eyebrow="Buyer's guide" title="Buy with confidence" text="Practical, plain-language guides for first-time and repeat home buyers." image={IMG.livingBeige} />
      <section className="section section--tight">
        <div className="container">
          <Reveal>
            <Link to={`/blog/${lead.slug}`} className="post-lead">
              <div className="post-lead-media"><Img src={lead.cover} alt={lead.title} sizes="(max-width: 820px) 100vw, 55vw" width={1400} /></div>
              <div className="post-lead-body">
                <span className="post-cat post-cat--static">{lead.category}</span>
                <h2>{lead.title}</h2>
                <p>{lead.excerpt}</p>
                <small>{fmt(lead.date)} · {lead.readMins} min read</small>
                <span className="link-arrow">Read article <Icon name="arrow" size={18} /></span>
              </div>
            </Link>
          </Reveal>
          <Stagger className="grid-3 post-grid">
            {rest.map((p) => (
              <StaggerItem key={p.slug}><PostCard post={p} /></StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
