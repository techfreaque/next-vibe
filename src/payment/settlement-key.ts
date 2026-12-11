import { z } from "zod";

/**
 * Client-chosen idempotency key of a settlement request (bill payment,
 * advance application): same shape as the invoice receipt key.
 */
export const settlementRequestKeySchema = z
  .string()
  .min(1)
  .max(128)
  .regex(/^[a-zA-Z0-9._:-]+$/);
