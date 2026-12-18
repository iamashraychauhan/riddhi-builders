import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { api, auth } from '../../api.js';
import useSeo from '../../hooks/useSeo.js';
import Icon from '../../components/Icon.jsx';
import Logo from '../../components/Logo.jsx';
import ProjectForm from './ProjectForm.jsx';
import { formatDate, formatPrice } from '../../utils.js';

const ENQ_STATUSES = ['New', 'Contacted', 'Site Visit', 'Closed'];

export default function Dashboard() {
  useSeo({ title: 'Dashboard', description: 'Admin dashboard' });
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [enquiries, setEnquiries] = useState({ items: [], page: 1, pages: 1 });
  const [enqFilter, setEnqFilter] = useState('');
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null); // null | {} (new) | project
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fail = useCallback((err) => {
    if (err.status === 401 || !auth.token) navigate('/admin/login');
    else flash(err.message);
  }, [navigate]);

  const loadAll = useCallback(() => {
    api.stats().then(setStats).catch(fail);
    api.adminProjects().then(setProjects).catch(fail);
  }, [fail]);

  useEffect(() => {
    if (!auth.token) return navigate('/admin/login');
    api.me().then(setUser).catch(fail);
    loadAll();
    return undefined;
  }, [navigate, fail, loadAll]);

  useEffect(() => {
    if (!auth.token) return;
    api.enquiries({ status: enqFilter, page: enquiries.page }).then(setEnquiries).catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enqFilter, enquiries.page, fail]);

  const setEnqStatus = async (id, status) => {
    try {
      const updated = await api.updateEnquiry(id, { status });
      setEnquiries((e) => ({ ...e, items: e.items.map((x) => (x._id === id ? updated : x)) }));
      api.stats().then(setStats).catch(() => {});
      flash('Enquiry updated');
    } catch (err) { fail(err); }
  };

  const removeEnquiry = async (id) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      await api.deleteEnquiry(id);
      setEnquiries((e) => ({ ...e, items: e.items.filter((x) => x._id !== id) }));
      flash('Enquiry deleted');
    } catch (err) { fail(err); }
  };

  const removeProject = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await api.deleteProject(p._id);
      setProjects((list) => list.filter((x) => x._id !== p._id));
      flash('Project deleted');
    } catch (err) { fail(err); }
  };

  const saveProject = async (data) => {
    const saved = editing?._id ? await api.updateProject(editing._id, data) : await api.createProject(data);
    setProjects((list) => (editing?._id ? list.map((x) => (x._id === saved._id ? saved : x)) : [saved, ...list]));
    setEditing(null);
    flash(editing?._id ? 'Project updated' : 'Project created');
    api.stats().then(setStats).catch(() => {});
  };

  const logout = () => {
    auth.clear();
    navigate('/admin/login');
  };

  const cards = stats
    ? [
        { label: 'Total projects', value: stats.projects, icon: 'building' },
        { label: 'Ongoing', value: stats.ongoing, icon: 'hammer' },
        { label: 'New enquiries', value: stats.newEnquiries, icon: 'mail' },
        { label: 'Leads this week', value: stats.lastWeek, icon: 'calendar' },
      ]
    : [];

  return (
    <div className="admin">
      <aside className="admin-side">
        <Logo light />
        <nav>
          {[
            ['overview', 'Overview', 'chart'],
            ['enquiries', 'Enquiries', 'mail'],
            ['projects', 'Projects', 'building'],
          ].map(([key, label, icon]) => (
            <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
              <Icon name={icon === 'chart' ? 'star' : icon} size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link to="/" target="_blank"><Icon name="arrow" size={16} /> View site</Link>
          <button onClick={logout}><Icon name="logout" size={16} /> Log out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-head">
          <div>
            <h1>{tab === 'overview' ? `Welcome${user ? `, ${user.name.split(' ')[0]}` : ''}` : tab === 'enquiries' ? 'Enquiries' : 'Projects'}</h1>
            <p>{user?.role === 'admin' ? 'Administrator' : 'Editor'}</p>
          </div>
          {tab === 'projects' && (
            <button className="btn btn--brass btn--sm" onClick={() => setEditing({})}><Icon name="plus" size={16} /> New project</button>
          )}
        </header>

        {tab === 'overview' && (
          <>
            <div className="admin-cards">
              {cards.map((c, i) => (
                <motion.div key={c.label} className="admin-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <Icon name={c.icon} size={22} />
                  <strong>{c.value}</strong>
                  <small>{c.label}</small>
                </motion.div>
              ))}
            </div>
            {stats && (
              <div className="admin-panel">
                <h3>Enquiry pipeline</h3>
                <div className="pipeline">
                  {ENQ_STATUSES.map((s) => {
                    const count = stats.byStatus.find((b) => b._id === s)?.count || 0;
                    const pct = stats.enquiries ? (count / stats.enquiries) * 100 : 0;
                    return (
                      <div key={s} className="pipeline-row">
                        <span>{s}</span>
                        <div className="pipeline-bar"><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} /></div>
                        <b>{count}</b>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'enquiries' && (
          <div className="admin-panel">
            <div className="admin-filter">
              {['', ...ENQ_STATUSES].map((s) => (
                <button key={s || 'all'} className={enqFilter === s ? 'active' : ''} onClick={() => { setEnqFilter(s); setEnquiries((e) => ({ ...e, page: 1 })); }}>
                  {s || 'All'}
                </button>
              ))}
            </div>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Received</th><th>Name</th><th>Phone</th><th>Project / budget</th><th>Message</th><th>Status</th><th /></tr>
                </thead>
                <tbody>
                  {enquiries.items.length === 0 && <tr><td colSpan={7} className="muted">No enquiries yet.</td></tr>}
                  {enquiries.items.map((e) => (
                    <tr key={e._id}>
                      <td className="nowrap">{formatDate(e.createdAt)}</td>
                      <td><strong>{e.name}</strong>{e.email && <small className="block">{e.email}</small>}</td>
                      <td className="nowrap"><a href={`tel:+91${e.phone}`}>{e.phone}</a></td>
                      <td>{e.projectTitle || '—'}{e.budget && <small className="block">{e.budget}</small>}{e.visitDate && <small className="block">Visit: {new Date(e.visitDate).toLocaleDateString('en-IN')}</small>}</td>
                      <td className="msg">{e.message || '—'}</td>
                      <td>
                        <select value={e.status} onChange={(ev) => setEnqStatus(e._id, ev.target.value)} className={`status status--${e.status.replace(' ', '').toLowerCase()}`}>
                          {ENQ_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>{user?.role === 'admin' && <button className="icon-btn" onClick={() => removeEnquiry(e._id)} aria-label="Delete enquiry"><Icon name="trash" size={16} /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {enquiries.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: enquiries.pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={n === enquiries.page ? 'active' : ''} onClick={() => setEnquiries((e) => ({ ...e, page: n }))}>{n}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'projects' && (
          <div className="admin-panel">
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Project</th><th>Type</th><th>Status</th><th>From</th><th>Progress</th><th>Visible</th><th /></tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p._id}>
                      <td><strong>{p.title}</strong><small className="block">{p.location}, {p.city}</small></td>
                      <td>{p.category}</td>
                      <td><span className={`badge badge--${p.status.toLowerCase()}`}>{p.status}</span></td>
                      <td>{formatPrice(p.priceFrom)}</td>
                      <td>{p.progress}%</td>
                      <td>{p.published ? 'Yes' : 'Hidden'}{p.featured ? ' · ★' : ''}</td>
                      <td className="nowrap">
                        <button className="icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`}><Icon name="edit" size={16} /></button>
                        {user?.role === 'admin' && <button className="icon-btn" onClick={() => removeProject(p)} aria-label={`Delete ${p.title}`}><Icon name="trash" size={16} /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <AnimatePresence>
        {editing && <ProjectForm project={editing} onClose={() => setEditing(null)} onSave={saveProject} />}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
