/**
 * Definition pieces shared by the direct debit endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  DirectDebitItemStatusDB,
  MandateSchemeDB,
  MandateStatusDB,
  SequenceTypeDB,
  SkipReasonDB,
} from "../enum";

export const directDebitRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const directDebitErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const ddDateSchema = z.iso
  .date()
  .refine((date) => date >= "1900-01-01" && date < "9900-01-01");

export const mandateRowSchema = z.object({
  id: z.uuid(),
  partnerId: z.uuid(),
  partnerName: z.string(),
  reference: z.string(),
  scheme: z.enum(MandateSchemeDB),
  signedOn: z.string(),
  debtorName: z.string(),
  iban: z.string(),
  bic: z.string().nullable(),
  status: z.enum(MandateStatusDB),
  lastCollectionOn: z.string().nullable(),
  revokedOn: z.string().nullable(),
  revokeReason: z.string().nullable(),
  note: z.string().nullable(),
});
export type MandateRowOut = z.infer<typeof mandateRowSchema>;

export const candidateSchema = z.object({
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  invoiceDate: z.string(),
  dueDate: z.string().nullable(),
  partnerName: z.string(),
  currency: z.string(),
  amount: z.string(),
  mandateReference: z.string().nullable(),
  sequenceType: z.enum(SequenceTypeDB).nullable(),
  skipReason: z.enum(SkipReasonDB).nullable(),
});
export type CandidateOut = z.infer<typeof candidateSchema>;

export const collectionRowSchema = z.object({
  id: z.uuid(),
  collectionNumber: z.string(),
  collectionDate: z.string(),
  createdAt: z.string(),
  itemCount: z.number().int(),
  returnedCount: z.number().int(),
  total: z.string(),
  currency: z.string(),
  fileName: z.string(),
});

/** One invoice in a collection file, for the file and for its mandate. */
export const collectedItemSchema = z.object({
  id: z.uuid(),
  collectionId: z.uuid(),
  collectionNumber: z.string(),
  collectionDate: z.string(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  invoicePaid: z.boolean(),
  partnerName: z.string(),
  mandateId: z.uuid(),
  mandateReference: z.string(),
  amount: z.string(),
  currency: z.string(),
  sequenceType: z.enum(SequenceTypeDB),
  status: z.enum(DirectDebitItemStatusDB),
  returnReason: z.string().nullable(),
});
export type CollectedItemOut = z.infer<typeof collectedItemSchema>;

export const profileSchema = z.object({
  country: z.string(),
  available: z.boolean(),
  currency: z.string(),
  preNotificationDays: z.number().int(),
  leadBusinessDays: z.number().int(),
  mandateExpiryMonths: z.number().int(),
  earliestCollectionDate: z.string(),
  legalBasis: z.string(),
});

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_PARTNER_ID = "00000000-0000-4000-8000-0000000000d1";
export const EXAMPLE_MANDATE_ID = "00000000-0000-4000-8000-0000000000d2";
export const EXAMPLE_INVOICE_ID = "00000000-0000-4000-8000-0000000000d3";
export const EXAMPLE_COLLECTION_ID = "00000000-0000-4000-8000-0000000000d4";
export const EXAMPLE_ITEM_ID = "00000000-0000-4000-8000-0000000000d5";
