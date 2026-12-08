const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Registers background listeners for parcel lifecycle events once at server startup.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS to ${customerEmail} for ${trackingId} -> ${destinationCity}`
    );

    await delay(2000);

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | SMS delivered to ${customerEmail} for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
