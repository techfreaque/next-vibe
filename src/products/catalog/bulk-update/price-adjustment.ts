import { type SQL, sql } from "drizzle-orm";

import { catalogProducts } from "../../db";

/** Preserve finer prices already in use, with at least two decimal places. */
export function groupPriceAfterChange(rate: number): SQL<number> {
  const price = catalogProducts.basePrice;
  return sql`round(${price} * (1 + ${rate}::numeric), greatest(2, scale(trim_scale(${price}))))`.mapWith(
    Number,
  );
}
