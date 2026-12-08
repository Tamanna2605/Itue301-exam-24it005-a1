import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  return <nav className="nav">
    <Link className="brand" to="/">SwiftParcel</Link>
    {token && <div className="navlinks">
      <Link to="/book">Book Parcel</Link><Link to="/my-parcels">My Parcels</Link>
      {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
      <button className="small" onClick={() => { logout(); navigate('/'); }}>Logout</button>
    </div>}
  </nav>;
}
