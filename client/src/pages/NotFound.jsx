import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  useSeo({ title: 'Page not found', description: 'This page does not exist.' });
  return (
    <section className="notfound">
      <motion.h1 initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 120 }}>
        404
      </motion.h1>
      <p>This plot is still empty. The page you are looking for doesn't exist.</p>
      <Link to="/" className="btn btn--brass"><Icon name="arrowLeft" size={18} /> Back home</Link>
    </section>
  );
}
