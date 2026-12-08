import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/hubs').then(({ data }) => setHubs(data.hubs.filter(h => h.isOperational)))
      .catch(() => setError('Unable to load hubs.'));
  }, []);
  const weight = Number(form.weightKg);
  const base = 50 + 20 * (Number.isFinite(weight) ? weight : 0);
  const estimate = Math.round(form.serviceType === 'express' ? base * 1.5 : base);
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault(); setError(''); setMessage('');
    try {
      const { data } = await api.post('/parcels', { ...form, weightKg: Number(form.weightKg) }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage(`Parcel booked successfully. Tracking ID: ${data.parcel.trackingId}`);
      setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch (err) { setError(err.response?.data?.message || 'Unable to book parcel.'); }
  }
  return <main className="page"><h1>Book a parcel</h1><form className="panel form-grid" onSubmit={submit}>
    <label>Origin hub<select name="originHubId" value={form.originHubId} onChange={change} required><option value="">Select hub</option>{hubs.map(h => <option key={h._id} value={h._id}>{h.name} – {h.city}</option>)}</select></label>
    <label>Destination city<input name="destinationCity" value={form.destinationCity} onChange={change} required placeholder="e.g. Vadodara"/></label>
    <label>Weight (kg)<input name="weightKg" type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={change} required/></label>
    <label>Service type<select name="serviceType" value={form.serviceType} onChange={change}><option value="standard">Standard</option><option value="express">Express</option></select></label>
    <div className="estimate">Estimated charge: ₹{estimate}</div>
    {error && <p className="error">{error}</p>}{message && <p className="success">{message}</p>}
    <button>Book parcel</button>
  </form></main>;
}
