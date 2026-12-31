import { customType } from "drizzle-orm/pg-core";

import { CREDIT_DECIMAL_PLACES } from "./precision";

/**
 * Custom numeric type that returns numbers instead of strings
 * Database: numeric(16, 6) - supports up to 9,999,999,999 credits
 * TypeScript: number - for calculations and type safety
 */
export const creditNumeric = customType<{
  data: number;
  driverData: string;
}>({
  dataType() {
    return `numeric(16, ${CREDIT_DECIMAL_PLACES})`;
  },
  toDriver(value: number): string {
    return value.toString();
  },
  fromDriver(value: string): number {
    return Number(value);
  },
});
