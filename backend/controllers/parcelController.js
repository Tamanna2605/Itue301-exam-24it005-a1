const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
}

exports.bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    const customer = await Customer.findById(req.user.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }
    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId, destinationCity,
      weightKg, serviceType, charge: calculateCharge(weightKg, serviceType)
    });
    // Do not await notification work; the HTTP response can finish immediately.
    setImmediate(() => parcelEvents.emit('parcel-booked', {
      trackingId, destinationCity, email: customer.email
    }));
    res.status(201).json({ success: true, parcel });
  } catch (err) { next(err); }
};

exports.myParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 }).populate('originHubId', 'name city');
    res.json({ success: true, parcels });
  } catch (err) { next(err); }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You do not own this parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const currentIndex = flow.indexOf(parcel.status);
    const nextIndex = flow.indexOf(req.body.status);
    if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Status must move forward exactly one step' });
    }
    parcel.status = req.body.status;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (err) { next(err); }
};
