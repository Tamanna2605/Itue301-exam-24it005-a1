const Hub = require('../models/Hub');
const cache = require('../cache/hubCache');

exports.listHubs = async (req, res, next) => {
  try {
    const key = 'hubs:all';
    const cached = cache.get(key);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ city: 1 });
    cache.set(key, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (err) { next(err); }
};

exports.toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del('hubs:all');
    res.json({ success: true, hub });
  } catch (err) { next(err); }
};
