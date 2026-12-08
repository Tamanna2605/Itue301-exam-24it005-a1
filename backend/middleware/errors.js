function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'A record with this unique value already exists' });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID or value' });
  console.error('[ERROR]', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
}
module.exports = { notFound, errorHandler };
