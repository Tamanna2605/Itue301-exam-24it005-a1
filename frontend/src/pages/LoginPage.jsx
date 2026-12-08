import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, token, role } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (token) navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true }); }, [token, role, navigate]);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (mode === 'register') await api.post('/auth/register', form);
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      login(data); navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.response?.data?.message || 'Unable to sign in.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-wrap"><form className="panel" onSubmit={submit}>
    <h1>{mode === 'login' ? 'Welcome back' : 'Create customer account'}</h1>
    {mode === 'register' && <><input name="name" placeholder="Full name" value={form.name} onChange={change} required/><input name="phone" placeholder="Phone" value={form.phone} onChange={change}/></>}
    <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required/>
    <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required minLength="6"/>
    {error && <p className="error">{error}</p>}
    <button disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}</button>
    <p className="muted">{mode === 'login' ? 'New here?' : 'Already registered?'} <button type="button" className="link-button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create account' : 'Login'}</button></p>
  </form></main>;
}
