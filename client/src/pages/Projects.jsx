import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import useSeo from '../hooks/useSeo.js';
import { api } from '../api.js';
import IMG from '../data/images.js';
import ProjectCard from '../components/ProjectCard.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, Skeleton } from '../components/Bits.jsx';

const STATUSES = ['', 'Ongoing', 'Completed', 'Upcoming'];

export default function Projects() {
  useSeo({
    title: 'Projects',
    description: 'Browse ongoing, completed and upcoming Riddhi Builders projects: apartments, villas, plots and commercial spaces in Nagpur and Chhindwara.',
    path: '/projects',
  });

  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [cities, setCities] = useState([]);
  const [search, setSearch] = useState(params.get('q') || '');

  const filters = {
    status: params.get('status') || '',
    category: params.get('category') || '',
    city: params.get('city') || '',
    q: params.get('q') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  };

  const update = (patch) => {
    const next = { ...filters, page: 1, ...patch };
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && !(k === 'sort' && v === 'newest') && !(k === 'page' && v === 1)) sp.set(k, v);
    });
    setParams(sp, { replace: true });
  };

  useEffect(() => {
    api.cities().then(setCities).catch(() => {});
  }, []);

  // wait till they stop typing before touching the URL (and firing a request)
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== filters.q) update({ q: search });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const key = params.toString();
  useEffect(() => {
    let alive = true;
    setData(null);
    api.projects({ ...filters, limit: 9 })
      .then((r) => alive && setData(r))
      .catch(() => alive && setData({ items: [], total: 0, pages: 1, page: 1 }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <>
      <PageHero eyebrow="Our portfolio" title="Projects" text="Ongoing, completed and upcoming developments. Filter by what matters to you." image={IMG.towerWhite} />

      <section className="section section--tight">
        <div className="container">
          <div className="filters">
            <div className="tabs" role="tablist">
              {STATUSES.map((s) => (
                <button key={s || 'all'} role="tab" aria-selected={filters.status === s} className={`tab ${filters.status === s ? 'active' : ''}`} onClick={() => update({ status: s })}>
                  {filters.status === s && <motion.span layoutId="tab-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span>{s || 'All'}</span>
                </button>
              ))}
            </div>
            <div className="filter-controls">
              <label className="search-box">
                <Icon name="search" size={18} />
                <input placeholder="Search by name or area" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search projects" />
              </label>
              <select value={filters.category} onChange={(e) => update({ category: e.target.value })} aria-label="Property type">
                <option value="">All types</option>
                <option>Residential</option>
                <option>Commercial</option>
                <option>Villas</option>
                <option>Plots</option>
              </select>
              <select value={filters.city} onChange={(e) => update({ city: e.target.value })} aria-label="City">
                <option value="">All cities</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort">
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="progress">Construction progress</option>
              </select>
            </div>
          </div>

          {data && (
            <p className="result-count">
              {data.total} project{data.total === 1 ? '' : 's'} found
            </p>
          )}

          {!data ? (
            <Skeleton count={6} />
          ) : data.items.length === 0 ? (
            <motion.div className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Icon name="building" size={42} />
              <h3>No projects match these filters</h3>
              <button className="btn btn--ghost" onClick={() => { setSearch(''); setParams({}); }}>Clear filters</button>
            </motion.div>
          ) : (
            <motion.div className="grid-3" layout>
              <AnimatePresence mode="popLayout">
                {data.items.map((p, i) => <ProjectCard key={p._id || p.slug} project={p} index={i} />)}
              </AnimatePresence>
            </motion.div>
          )}

          {data && data.pages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button key={n} className={n === data.page ? 'active' : ''} onClick={() => { update({ page: n }); window.scrollTo({ top: 300, behavior: 'smooth' }); }}>
                  {n}
                </button>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
