/**
 * Response shapes shared by the sourcing endpoints. Client-safe.
 */

import { z } from "zod";

import {
  RequisitionStatusDB,
  RfqStatusDB,
  RfqVendorStatusDB,
  VendorRatingDB,
} from "./enum";

export const requisitionHeaderSchema = z.object({
  id: z.uuid(),
  requisitionNumber: z.string(),
  title: z.string(),
  status: z.enum(RequisitionStatusDB),
  requestedBy: z.string().nullable(),
  neededBy: z.string().nullable(),
  currency: z.string(),
  estimatedTotal: z.string(),
  suggestedVendorName: z.string().nullable(),
  purchaseOrderNumber: z.string().nullable(),
  rfqNumber: z.string().nullable(),
  createdAt: z.string(),
});
export type RequisitionHeader = z.infer<typeof requisitionHeaderSchema>;

export const requisitionLineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid().nullable(),
  description: z.string(),
  quantity: z.string(),
  unit: z.string().nullable(),
  estimatedUnitPrice: z.string().nullable(),
});

export const rfqHeaderSchema = z.object({
  id: z.uuid(),
  rfqNumber: z.string(),
  title: z.string(),
  status: z.enum(RfqStatusDB),
  currency: z.string(),
  responseDue: z.string().nullable(),
  invited: z.number().int().nonnegative(),
  quoted: z.number().int().nonnegative(),
  awardedVendorName: z.string().nullable(),
  purchaseOrderNumber: z.string().nullable(),
  requisitionNumber: z.string().nullable(),
});
export type RfqHeader = z.infer<typeof rfqHeaderSchema>;

export const rfqLineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid().nullable(),
  description: z.string(),
  quantity: z.string(),
  unit: z.string().nullable(),
});

export const rfqVendorSchema = z.object({
  vendorId: z.uuid(),
  vendorName: z.string(),
  status: z.enum(RfqVendorStatusDB),
  respondedAt: z.string().nullable(),
  validUntil: z.string().nullable(),
  leadTimeDays: z.number().int().nullable(),
  quoteTotal: z.string().nullable(),
  revision: z.number().int(),
  notes: z.string().nullable(),
  prices: z.array(z.object({ rfqLineId: z.uuid(), unitPrice: z.string() })),
});

export const rankingSchema = z.object({
  vendorId: z.uuid(),
  vendorName: z.string(),
  total: z.string(),
  quotedLines: z.number().int().nonnegative(),
  complete: z.boolean(),
  expired: z.boolean(),
  leadTimeDays: z.number().int().nullable(),
  priceScore: z.number().nullable(),
  leadTimeScore: z.number().nullable(),
  performanceScore: z.number().nullable(),
  weightedScore: z.number().nullable(),
  rank: z.number().int().nullable(),
});

export const scoreRulesSchema = z.object({
  onTimeWeight: z.number().int(),
  fillRateWeight: z.number().int(),
  billAccuracyWeight: z.number().int(),
  responseWeight: z.number().int(),
  atRiskBelow: z.number().int(),
  watchBelow: z.number().int(),
  quotePriceWeight: z.number().int(),
  quoteLeadTimeWeight: z.number().int(),
  quotePerformanceWeight: z.number().int(),
});

export const vendorPerformanceSchema = z.object({
  vendorId: z.uuid(),
  vendorName: z.string(),
  orders: z.number().int().nonnegative(),
  deliveries: z.number().int().nonnegative(),
  onTimeRate: z.number().nullable(),
  fillRate: z.number().nullable(),
  billAccuracyRate: z.number().nullable(),
  responseRate: z.number().nullable(),
  avgLeadTimeDays: z.number().nullable(),
  score: z.number().nullable(),
  rating: z.enum(VendorRatingDB),
});

export const performancePointSchema = z.object({
  month: z.string(),
  deliveries: z.number().int().nonnegative(),
  onTimeRate: z.number().nullable(),
  fillRate: z.number().nullable(),
  score: z.number().nullable(),
});
