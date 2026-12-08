import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState('');
  async function load() {
    const [hubResult] = await Promise.all([api.get('/hubs')]);
    setHubs(hubResult.data.hubs);
  }
  useEffect(() => { load().catch(() => setMessage('Unable to load hubs.')); }, []);
  async function toggleHub(id) {
    try {
      await api.patch(`/hubs/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      await load(); setMessage('Hub operational status updated.');
    } catch (e) { setMessage(e.response?.data?.message || 'Update failed.'); }
  }
  async function updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/parcels/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      setParcels(list => list.map(p => p._id === id ? data.parcel : p));
    } catch (e) { setMessage(e.response?.data?.message || 'Status update failed.'); }
  }
  return <main className="page"><h1>Agent Panel</h1><p>Status update workspace</p>
    {message && <p className="muted">{message}</p>}
    <section className="panel"><h2>Hub operations</h2>{hubs.map(h => <div className="hub-row" key={h._id}><span>{h.name} – {h.city} ({h.isOperational ? 'Operational' : 'Closed'})</span><button className="small" onClick={() => toggleHub(h._id)}>Toggle</button></div>)}</section>
    <section className="panel"><h2>Parcel status updates</h2><p>Use the API endpoint PATCH /api/v1/parcels/:id/status with the parcel ID and the next allowed status. This section is a placeholder because the paper requires only a heading and placeholder.</p></section>
  </main>;
}
