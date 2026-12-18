import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Img from './Img.jsx';
import Icon from './Icon.jsx';
import { formatPrice } from '../utils.js';

export default function ProjectCard({ project, index = 0 }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 200, damping: 20 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const image = project.images?.[0];

  return (
    <motion.article
      ref={ref}
      className="pcard"
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, delay: (index % 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <Link to={`/projects/${project.slug}`} className="pcard-link">
        <div className="pcard-media">
          <Img
            src={image}
            alt={`${project.title}, ${project.location}`}
            width={800}
            fallback={{ category: project.category, palette: project.palette ?? index, floors: project.floors }}
          />
          <span className={`badge badge--${project.status.toLowerCase()}`}>{project.status}</span>
          <span className="pcard-cat">{project.category}</span>
        </div>
        <div className="pcard-body">
          <p className="pcard-loc"><Icon name="pin" size={14} /> {project.location}, {project.city}</p>
          <h3>{project.title}</h3>
          <p className="pcard-tag">{project.tagline}</p>
          <div className="pcard-meta">
            <div>
              <small>Starting</small>
              <strong>{formatPrice(project.priceFrom)}</strong>
            </div>
            <div>
              <small>Configurations</small>
              <strong>{project.units?.map((u) => u.type.split(' ')[0]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(', ') || '—'}</strong>
            </div>
            <span className="pcard-go" aria-hidden="true"><Icon name="arrow" size={18} /></span>
          </div>
          {project.status !== 'Completed' && (
            <div className="pcard-progress" aria-label={`Construction ${project.progress}% complete`}>
              <motion.span initial={{ width: 0 }} whileInView={{ width: `${project.progress}%` }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
            </div>
          )}
        </div>
      </Link>
    </motion.article>
  );
}
