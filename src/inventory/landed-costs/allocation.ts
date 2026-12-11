/**
 * Landed cost math, pure: spread an amount over lots by a basis (value,
 * quantity or weight) to the cent, and split each lot's share into the part
 * still on hand (Inventory) and the part already issued (cost of goods sold).
 */

export interface AllocationInput {
  lotId: string;
  /** Value, quantity or weight; > 0. */
  basis: number;
  receivedQty: number;
  onHandQty: number;
}

export interface AllocationShare {
  lotId: string;
  cents: number;
  inventoryCents: number;
  cogsCents: number;
}

/**
 * Largest-remainder split of `amountCents` by basis: the shares add up to
 * the amount exactly. Ties go to the earlier lot in input order.
 */
export function allocateLandedCost(
  amountCents: number,
  lots: readonly AllocationInput[],
): AllocationShare[] {
  const totalBasis = lots.reduce((sum, lot) => sum + lot.basis, 0);
  if (lots.length === 0 || totalBasis <= 0 || amountCents <= 0) {
    return [];
  }
  const raw = lots.map((lot) => (amountCents * lot.basis) / totalBasis);
  const cents = raw.map((value) => Math.floor(value));
  let rest = amountCents - cents.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .toSorted(
      (left, right) =>
        right.fraction - left.fraction || left.index - right.index,
    );
  for (const { index } of order) {
    if (rest <= 0) {
      break;
    }
    cents[index] = (cents[index] ?? 0) + 1;
    rest -= 1;
  }
  return lots.map((lot, index) => {
    const share = cents[index] ?? 0;
    const onHandShare =
      lot.receivedQty > 0
        ? Math.min(1, Math.max(0, lot.onHandQty / lot.receivedQty))
        : 0;
    const inventoryCents = Math.round(share * onHandShare);
    return {
      lotId: lot.lotId,
      cents: share,
      inventoryCents,
      cogsCents: share - inventoryCents,
    };
  });
}

/** One line of the "lots" text: a lot id or lot number, optional weight. */
export interface LotRef {
  ref: string;
  weight: number | null;
}

/**
 * Parse "LOT-1 = 120" / "LOT-1;120" / "LOT-1" lines (also comma separated
 * when no weights are given). Returns null on a malformed weight.
 */
export function parseLotRefs(text: string | undefined): LotRef[] | null {
  if (!text) {
    return [];
  }
  const refs: LotRef[] = [];
  const lines = text
    .split(/\n+/)
    .flatMap((line) => (/[=;:]/.test(line) ? [line] : line.split(",")));
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }
    const [refPart, weightPart] = line.split(/\s*[=;:]\s*/, 2);
    const ref = refPart?.trim() ?? "";
    if (ref.length === 0) {
      return null;
    }
    if (weightPart === undefined || weightPart.trim() === "") {
      refs.push({ ref, weight: null });
      continue;
    }
    const weight = Number(weightPart.trim().replace(",", "."));
    if (!Number.isFinite(weight) || weight <= 0) {
      return null;
    }
    refs.push({ ref, weight });
  }
  return refs;
}

export function centsToAmount(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}
