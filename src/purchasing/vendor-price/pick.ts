/**
 * Which vendor price applies: pure rules shared by purchase order line
 * defaults and the replenishment report.
 */

export interface VendorPriceCandidate {
  id: string;
  vendorId: string;
  vendorName: string;
  productId: string;
  currency: string;
  price: number;
  minQuantity: number;
  leadTimeDays: number;
  isPreferred: boolean;
  validFrom: Date | null;
  validTo: Date | null;
  isActive: boolean;
}

/** YYYY-MM-DD (UTC) of a date. */
export function calendarDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Active and inside its validity window on the given day (both ends inclusive). */
export function isPriceUsableOn(
  candidate: Pick<VendorPriceCandidate, "isActive" | "validFrom" | "validTo">,
  day: string,
): boolean {
  return (
    candidate.isActive &&
    (!candidate.validFrom || calendarDay(candidate.validFrom) <= day) &&
    (!candidate.validTo || calendarDay(candidate.validTo) >= day)
  );
}

/**
 * The price tier for a quantity: the usable row with the highest minimum
 * quantity the order reaches. Undefined when the quantity is below every
 * minimum.
 */
export function tierForQuantity<T extends VendorPriceCandidate>(
  candidates: readonly T[],
  quantity: number,
  day: string,
): T | undefined {
  let best: T | undefined;
  for (const candidate of candidates) {
    if (
      !isPriceUsableOn(candidate, day) ||
      candidate.minQuantity > quantity ||
      (best &&
        (candidate.minQuantity < best.minQuantity ||
          (candidate.minQuantity === best.minQuantity &&
            candidate.price >= best.price)))
    ) {
      continue;
    }
    best = candidate;
  }
  return best;
}

/**
 * The tier a replenishment order uses: the tier the quantity reaches, else
 * the smallest minimum (the order is raised to it).
 */
function orderTier<T extends VendorPriceCandidate>(
  candidates: readonly T[],
  quantity: number,
  day: string,
): T | undefined {
  const reached = tierForQuantity(candidates, quantity, day);
  if (reached) {
    return reached;
  }
  let lowest: T | undefined;
  for (const candidate of candidates) {
    if (
      isPriceUsableOn(candidate, day) &&
      (!lowest ||
        candidate.minQuantity < lowest.minQuantity ||
        (candidate.minQuantity === lowest.minQuantity &&
          candidate.price < lowest.price))
    ) {
      lowest = candidate;
    }
  }
  return lowest;
}

export interface ChosenVendorPrice<T extends VendorPriceCandidate> {
  price: T;
  /** Quantity raised to the tier's minimum when it was below. */
  quantity: number;
}

/**
 * The vendor to reorder a product from: the preferred vendor when it has a
 * usable price, else the lowest order total (unit price times the quantity
 * raised to the tier minimum; ties: shorter lead time).
 * Prices in different currencies are compared through `comparable` (the
 * price in one currency, null without a rate); a vendor whose price cannot
 * be converted only wins when no vendor's price can be compared.
 * Null when no vendor has a usable price.
 */
export function chooseReplenishmentPrice<T extends VendorPriceCandidate>(
  candidates: readonly T[],
  quantity: number,
  day: string,
  comparable: (candidate: T) => number | null = (candidate) => candidate.price,
): ChosenVendorPrice<T> | null {
  const usable = candidates.filter((c) => isPriceUsableOn(c, day));
  const preferredVendor = usable.find((c) => c.isPreferred)?.vendorId;
  if (preferredVendor) {
    const tier = orderTier(
      usable.filter((c) => c.vendorId === preferredVendor),
      quantity,
      day,
    );
    if (tier) {
      return { price: tier, quantity: Math.max(quantity, tier.minQuantity) };
    }
  }
  let best: T | undefined;
  let bestValue: number | null = null;
  for (const vendorId of new Set(usable.map((c) => c.vendorId))) {
    const tier = orderTier(
      usable.filter((c) => c.vendorId === vendorId),
      quantity,
      day,
    );
    if (!tier) {
      continue;
    }
    // Rank by what the order costs: a cheaper unit price with a minimum
    // far above the need is the dearer order.
    const unit = comparable(tier);
    const value =
      unit === null ? null : unit * Math.max(quantity, tier.minQuantity);
    const better =
      !best ||
      (value !== null &&
        (bestValue === null ||
          value < bestValue ||
          (value === bestValue && tier.leadTimeDays < best.leadTimeDays)));
    if (better) {
      best = tier;
      bestValue = value;
    }
  }
  return best
    ? { price: best, quantity: Math.max(quantity, best.minQuantity) }
    : null;
}

/** The day `leadTimeDays` after `day` (YYYY-MM-DD). */
export function addDays(day: string, leadTimeDays: number): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + leadTimeDays);
  return calendarDay(date);
}
