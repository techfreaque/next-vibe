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

const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);

/** Convert the decimal representation, including exponent notation, to an integer and scale. */
function decimalParts(value: string | number): {
  units: bigint;
  scale: number;
} {
  const [mantissa = "0", exponent = "0"] = String(value).split(/e/i);
  const [whole = "0", fraction = ""] = mantissa.split(".");
  return {
    units: BigInt(whole + fraction),
    scale: fraction.length - Number(exponent),
  };
}

function scaledInteger(
  value: ReturnType<typeof decimalParts>,
  scale: number,
): bigint {
  return value.units * powerOfTen(scale - value.scale);
}

function powerOfTen(exponent: number): bigint {
  return BigInt(`1${"0".repeat(exponent)}`);
}

/** Round monetary input to cents, with half cents rounded away from zero. */
export function toCents(amount: string | number): number {
  const value = decimalParts(amount);
  if (value.scale <= 2) {
    return Number(scaledInteger(value, 2));
  }
  const divisor = powerOfTen(value.scale - 2);
  const half = value.units < ZERO ? -divisor / TWO : divisor / TWO;
  return Number((value.units + half) / divisor);
}

/** Split by largest remainder; exact ties go to the earlier lot. */
export function allocateLandedCost(
  amountCents: number,
  lots: readonly AllocationInput[],
): AllocationShare[] {
  const bases = lots.map((lot) => decimalParts(lot.basis));
  const scale = bases.reduce((max, value) => Math.max(max, value.scale), 0);
  const weights = bases.map((value) => scaledInteger(value, scale));
  const total = weights.reduce((sum, weight) => sum + weight, ZERO);
  if (total <= ZERO || amountCents <= 0) {
    return [];
  }
  const amount = BigInt(amountCents);
  const portions = weights.map((weight, index) => {
    const numerator = amount * weight;
    return { index, cents: numerator / total, remainder: numerator % total };
  });
  const leftovers =
    amount - portions.reduce((sum, portion) => sum + portion.cents, ZERO);
  const order = portions.toSorted((left, right) => {
    if (left.remainder === right.remainder) {
      return left.index - right.index;
    }
    return left.remainder > right.remainder ? -1 : 1;
  });
  for (const portion of order.slice(0, Number(leftovers))) {
    portion.cents += ONE;
  }
  return lots.map((lot, index) => {
    const share = portions[index]?.cents ?? ZERO;
    const received = decimalParts(lot.receivedQty);
    const onHand = decimalParts(
      Math.min(lot.receivedQty, Math.max(0, lot.onHandQty)),
    );
    const quantityScale = Math.max(received.scale, onHand.scale);
    const denominator = scaledInteger(received, quantityScale);
    const inventory =
      denominator > ZERO
        ? (share * scaledInteger(onHand, quantityScale) + denominator / TWO) /
          denominator
        : ZERO;
    return {
      lotId: lot.lotId,
      cents: Number(share),
      inventoryCents: Number(inventory),
      cogsCents: Number(share - inventory),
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
