require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    await Hub.insertMany([
      { name: 'Nadiad Central Hub', city: 'Nadiad', pincode: '387001', isOperational: true },
      { name: 'Ahmedabad North Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Surat Regional Hub', city: 'Surat', pincode: '395003', isOperational: false }
    ]);
    console.log('Seeded 3 hubs');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
