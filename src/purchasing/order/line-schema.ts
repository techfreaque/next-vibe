import { z } from "zod";

/**
 * One line of a purchase order. Without a unit price a product line takes the
 * supplier's price for its quantity; the tax rate is a fraction.
 */
export const purchaseLineInputSchema = z.object({
  description: z.string().trim().min(1).max(255),
  productId: z.uuid().optional(),
  quantity: z.number().positive(),
  unitPrice: z.number().min(0).optional(),
  taxRate: z.number().min(0).max(1).optional(),
});
