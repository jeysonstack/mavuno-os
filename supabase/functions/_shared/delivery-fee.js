export const DELIVERY_FREE_RADIUS_KM = 6;
export const DELIVERY_RATE_PER_KM = 30;

export function calculateDeliveryFee(roadDistanceKm, freeRadiusKm = DELIVERY_FREE_RADIUS_KM, ratePerKm = DELIVERY_RATE_PER_KM) {
  if (!Number.isFinite(roadDistanceKm) || roadDistanceKm < 0) throw new TypeError("Road distance must be a non-negative number.");
  if (!Number.isFinite(freeRadiusKm) || freeRadiusKm < 0) throw new TypeError("Free radius must be a non-negative number.");
  if (!Number.isFinite(ratePerKm) || ratePerKm < 0) throw new TypeError("Rate must be a non-negative number.");
  return Math.round(Math.max(0, roadDistanceKm - freeRadiusKm) * ratePerKm * 100) / 100;
}
