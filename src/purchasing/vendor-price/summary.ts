import type { PurchasingVendorPrice } from "../db";
import { calendarDay } from "./pick";

export interface VendorPriceSummary {
  id: string;
  companyId: string;
  vendorId: string;
  productId: string;
  currency: string;
  price: number;
  minQuantity: number;
  leadTimeDays: number;
  isPreferred: boolean;
  isActive: boolean;
  validFrom: string | null;
  validTo: string | null;
}

/** The response shape of a stored vendor price. */
export function vendorPriceSummary(
  row: PurchasingVendorPrice,
): VendorPriceSummary {
  return {
    id: row.id,
    companyId: row.companyId,
    vendorId: row.vendorId,
    productId: row.productId,
    currency: row.currency,
    price: row.price,
    minQuantity: row.minQuantity,
    leadTimeDays: row.leadTimeDays,
    isPreferred: row.isPreferred,
    isActive: row.isActive,
    validFrom: row.validFrom ? calendarDay(row.validFrom) : null,
    validTo: row.validTo ? calendarDay(row.validTo) : null,
  };
}
