const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  const stamp = () => new Date().toISOString();
  try {
    console.log(`[NOTIFY] start ${stamp()} tracking=${trackingId} to=${email}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${stamp()} tracking=${trackingId} destination=${destinationCity}`);
  } catch (error) {
    console.error(`[NOTIFY] failed ${stamp()}`, error.message);
  }
});
