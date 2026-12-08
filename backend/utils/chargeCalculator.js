/**
 * Calculates SwiftParcel booking charge in rupees.
 * Formula: (50 + 20 * weightKg), multiplied by 1.5 for express, rounded to nearest rupee.
 */
function calculateParcelCharge(weightKg, serviceType = 'standard') {
  const baseCharge = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(baseCharge * multiplier);
}

module.exports = { calculateParcelCharge };
