const statusColors = {
  booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple',
  delivered: 'green', cancelled: 'grey'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="parcel-card">
    <div className="card-top"><h3>{trackingId}</h3><span className={`pill ${statusColors[status] || 'grey'}`}>{status}</span></div>
    <p><b>Destination:</b> {destinationCity}</p>
    <p><b>Weight:</b> {weightKg} kg</p>
    <p><b>Service:</b> {serviceType} {serviceType === 'express' && <span className="express">EXPRESS</span>}</p>
    <p><b>Charge:</b> ₹{charge}</p>
    {status === 'booked' && <button className="danger" onClick={() => onCancel?.(trackingId)}>Cancel</button>}
  </article>;
}
