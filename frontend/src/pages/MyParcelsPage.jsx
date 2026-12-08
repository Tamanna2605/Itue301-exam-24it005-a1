import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await api.get('/parcels/my', { headers: { Authorization: `Bearer ${token}` } });
        if (active) setParcels(data.parcels);
      } catch (err) {
        if (err.response?.status === 401) { logout(); navigate('/'); }
        else if (active) setError('Unable to load your parcels. Please try again.');
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [token, logout, navigate]);

  async function cancelParcel(trackingId) {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setParcels(current => current.map(p => p._id === parcel._id ? { ...p, ...data.parcel } : p));
    } catch (err) { setError(err.response?.data?.message || 'Unable to cancel parcel.'); }
  }
  const filtered = useMemo(() => filter === 'All' ? parcels : parcels.filter(p => p.status === filter), [parcels, filter]);
  return <main className="page"><div className="heading-row"><h1>My parcels</h1><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{['booked','in-transit','out-for-delivery','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}</select></div>
    {loading && <p>Loading parcels…</p>}
    {error && <p className="error">{error}</p>}
    {!loading && !error && filtered.length === 0 && <p>No parcels found.</p>}
    <div className="parcel-grid">{filtered.map(p => <ParcelCard key={p._id} {...p} onCancel={cancelParcel}/>)}</div>
  </main>;
}
