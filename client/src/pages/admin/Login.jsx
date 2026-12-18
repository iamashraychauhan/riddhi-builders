import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, auth } from '../../api.js';
import useSeo from '../../hooks/useSeo.js';
import Logo from '../../components/Logo.jsx';

export default function Login() {
  useSeo({ title: 'Admin login', description: 'Admin access' });
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [state, setState] = useState({ loading: false, error: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ loading: true, error: '' });
    try {
      const { token } = await api.login(form.email, form.password);
      auth.set(token);
      navigate('/admin');
    } catch (err) {
      setState({ loading: false, error: err.status === 0 ? 'API is offline. Start the server (npm run dev in /server).' : err.message });
    }
  };

  return (
    <section className="admin-login">
      <motion.form className="admin-login-card" onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <Logo />
        <h1>Admin panel</h1>
        <p>Manage projects and enquiries.</p>
        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        <button className="btn btn--brass btn--block" disabled={state.loading}>{state.loading ? <span className="spinner" /> : 'Sign in'}</button>
      </motion.form>
    </section>
  );
}
