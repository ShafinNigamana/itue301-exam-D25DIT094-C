const Parcel = require('../models/Parcel');
const { calculateParcelCharge } = require('../utils/chargeCalculator');

const PARCEL_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

/**
 * POST /api/v1/parcels
 * Customer books a new parcel.
 */
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required',
      });
    }

    const charge = calculateParcelCharge(weightKg, serviceType);
    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/v1/parcels/my
 * Lists parcels belonging to the authenticated customer.
 */
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancels a parcel owned by the authenticated customer (403 if not the owner).
 */
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent moves a parcel to its next delivery status.
 */
async function updateParcelStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const currentIndex = PARCEL_FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex >= PARCEL_FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from status '${parcel.status}'`,
      });
    }

    const requestedStatus = req.body && req.body.status;
    const nextStatus = requestedStatus || PARCEL_FLOW[currentIndex + 1];

    if (nextStatus !== PARCEL_FLOW[currentIndex + 1]) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus}'. Expected '${PARCEL_FLOW[currentIndex + 1]}'`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: `Parcel status updated to '${nextStatus}'`,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
