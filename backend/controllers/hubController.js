const Hub = require('../models/Hub');

/**
 * GET /api/v1/hubs
 * Lists all courier hubs.
 */
async function getHubs(req, res, next) {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      count: hubs.length,
      data: hubs,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle a hub's isOperational flag.
 */
async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({
      success: true,
      message: `Hub marked as ${hub.isOperational ? 'operational' : 'non-operational'}`,
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHubs, toggleHubOperational };
