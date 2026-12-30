/**
 * Response shapes shared by the contract endpoints. Client-safe.
 */

import { z } from "zod";

import {
  ContractDocumentTypeDB,
  ContractKindDB,
  ContractStatusDB,
  DocumentStateDB,
  ExpiryStateDB,
  MilestoneStatusDB,
  PriceDeviationDB,
} from "../enum";

export const contractHeaderSchema = z.object({
  id: z.uuid(),
  contractNumber: z.string(),
  title: z.string(),
  kind: z.enum(ContractKindDB),
  status: z.enum(ContractStatusDB),
  partnerId: z.uuid(),
  partnerName: z.string(),
  projectId: z.uuid().nullable(),
  projectName: z.string().nullable(),
  startDate: z.string(),
  endDate: z.string().nullable(),
  noticeDeadline: z.string().nullable(),
  expiry: z.enum(ExpiryStateDB),
  daysToNotice: z.number().int().nullable(),
  autoRenew: z.boolean(),
  currency: z.string(),
  totalValue: z.string().nullable(),
  monthlyAmount: z.string().nullable(),
  version: z.number().int(),
});
export type ContractHeader = z.infer<typeof contractHeaderSchema>;

export const priceLineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid().nullable(),
  description: z.string(),
  unit: z.string().nullable(),
  unitPrice: z.string(),
});

export const milestoneSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  dueDate: z.string().nullable(),
  amount: z.string().nullable(),
  status: z.enum(MilestoneStatusDB),
  overdue: z.boolean(),
  completedAt: z.string().nullable(),
  completedBy: z.string().nullable(),
  documentId: z.uuid().nullable(),
  documentNumber: z.string().nullable(),
  note: z.string().nullable(),
});
export type MilestoneRow = z.infer<typeof milestoneSchema>;

export const documentSchema = z.object({
  documentType: z.enum(ContractDocumentTypeDB),
  documentId: z.uuid(),
  number: z.string().nullable(),
  date: z.string().nullable(),
  state: z.enum(DocumentStateDB),
  currency: z.string(),
  total: z.string(),
});

export const revisionSchema = z.object({
  version: z.number().int(),
  event: z.string(),
  note: z.string().nullable(),
  changedBy: z.string().nullable(),
  changedAt: z.string(),
});

export const profitabilitySchema = z.object({
  currency: z.string(),
  revenue: z.number(),
  billCost: z.number(),
  labourCost: z.number(),
  totalCost: z.number(),
  margin: z.number(),
  /** Margin as a share of revenue (0.25 = 25 %), null without revenue. */
  marginRate: z.number().nullable(),
  /** Agreed value minus revenue so far (customer contracts with a value). */
  remainingValue: z.number().nullable(),
  unconvertedDocuments: z.number().int().nonnegative(),
  labourHoursWithoutCost: z.number(),
});
export type ContractProfitability = z.infer<typeof profitabilitySchema>;

export const priceDifferenceSchema = z.object({
  contractId: z.uuid(),
  contractNumber: z.string(),
  kind: z.enum(ContractKindDB),
  partnerName: z.string(),
  documentType: z.enum(ContractDocumentTypeDB),
  documentId: z.uuid(),
  documentNumber: z.string().nullable(),
  documentDate: z.string().nullable(),
  linked: z.boolean(),
  lineId: z.uuid(),
  description: z.string(),
  deviation: z.enum(PriceDeviationDB),
  quantity: z.number(),
  agreedUnitPrice: z.number().nullable(),
  billedUnitPrice: z.number(),
  impact: z.number(),
  ratio: z.number().nullable(),
  currency: z.string(),
});
export type PriceDifferenceRow = z.infer<typeof priceDifferenceSchema>;
