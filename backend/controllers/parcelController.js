const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateParcelCharge } = require('../utils/chargeCalculator');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

/**
 * POST /api/v1/parcels
 * Customer books a new parcel from an operational origin hub.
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

    const originHub = await Hub.findById(originHubId);
    if (!originHub || !originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    // Always compute charge server-side; ignore any charge supplied by client
    const computedCharge = calculateParcelCharge(weightKg, serviceType);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: originHub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge: computedCharge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown@swiftparcel.com',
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
 * GET /api/v1/parcels
 * Agent-only listing of all parcels sorted newest first with origin hub and customer info.
 */
async function getAllParcels(req, res, next) {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .populate('customerId', 'name email');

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
 * GET /api/v1/parcels/my
 * Lists logged-in customer's parcels sorted newest first with origin hub details populated.
 */
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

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
 * Owner-only cancellation, allowed only while parcel status is 'booked'.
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

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status; only 'booked' parcels can be cancelled`,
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
 * Agent-only forward-only progression along FLOW:
 * booked -> in-transit -> out-for-delivery -> delivered.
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

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex >= FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Parcel with status '${parcel.status}' cannot be advanced further`,
      });
    }

    const requestedStatus = req.body && req.body.status;
    const targetStatus = requestedStatus !== undefined ? requestedStatus : FLOW[currentIndex + 1];
    const targetIndex = FLOW.indexOf(targetStatus);

    if (targetIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid transition from '${parcel.status}' to '${targetStatus}'. Next allowed status is '${FLOW[currentIndex + 1]}'`,
      });
    }

    parcel.status = targetStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: `Parcel status updated to '${targetStatus}'`,
      data: parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bookParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
