/**
 * @param {{ fee: number; minimum?: number | null; freeFrom?: number | null; freeAbove?: number | null }} zone
 * @param {number} subtotal
 * @returns {number | null}
 */
export function quotedFee(zone, subtotal) {
  if (zone.minimum != null && subtotal < zone.minimum) return null;
  const free = (zone.freeFrom != null && subtotal >= zone.freeFrom)
    || (zone.freeAbove != null && subtotal > zone.freeAbove);
  return free ? 0 : zone.fee;
}
