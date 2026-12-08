require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errors');

// Register the listener once when the process starts.
require('./listeners/notificationListener');

const app = express();
app.use(requestLogger);                 // global logger first
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));

app.use(notFound);                      // 404 after all routers
app.use(errorHandler);                  // global error handler last

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`[SERVER] Running on ${PORT}`)))
  .catch(err => { console.error('[DB] Connection failed', err.message); process.exit(1); });
