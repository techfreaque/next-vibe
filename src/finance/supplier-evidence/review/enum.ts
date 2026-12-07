import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const {
  enum: ReviewSourceChannel,
  options: ReviewSourceChannelOptions,
  Value: ReviewSourceChannelValue,
} = createEnumOptions(scopedTranslation, {
  UBL_XML: "UBL_XML",
  EMAIL_ATTACHMENT: "EMAIL_ATTACHMENT",
  PDF_UPLOAD: "PDF_UPLOAD",
  PHOTO_UPLOAD: "PHOTO_UPLOAD",
  MANUAL_INTAKE: "MANUAL_INTAKE",
});

export const ReviewSourceChannelDB = [
  ReviewSourceChannel.UBL_XML,
  ReviewSourceChannel.EMAIL_ATTACHMENT,
  ReviewSourceChannel.PDF_UPLOAD,
  ReviewSourceChannel.PHOTO_UPLOAD,
  ReviewSourceChannel.MANUAL_INTAKE,
] as const;

export const {
  enum: ReviewStatus,
  options: ReviewStatusOptions,
  Value: ReviewStatusValue,
} = createEnumOptions(scopedTranslation, {
  PENDING_REVIEW: "PENDING_REVIEW",
  NEEDS_CLARIFICATION: "NEEDS_CLARIFICATION",
  APPROVED_TO_DRAFT: "APPROVED_TO_DRAFT",
  REJECTED: "REJECTED",
});

export const ReviewStatusDB = [
  ReviewStatus.PENDING_REVIEW,
  ReviewStatus.NEEDS_CLARIFICATION,
  ReviewStatus.APPROVED_TO_DRAFT,
  ReviewStatus.REJECTED,
] as const;

export const {
  enum: ReviewDocumentType,
  options: ReviewDocumentTypeOptions,
  Value: ReviewDocumentTypeValue,
} = createEnumOptions(scopedTranslation, {
  INVOICE: "INVOICE",
  CREDIT_NOTE: "CREDIT_NOTE",
  RECEIPT: "RECEIPT",
});

export const ReviewDocumentTypeDB = [
  ReviewDocumentType.INVOICE,
  ReviewDocumentType.CREDIT_NOTE,
  ReviewDocumentType.RECEIPT,
] as const;

export const {
  enum: ReviewResolveAction,
  options: ReviewResolveActionOptions,
  Value: ReviewResolveActionValue,
} = createEnumOptions(scopedTranslation, {
  APPROVE_TO_DRAFT: "approve_to_draft",
  REJECT: "reject",
  SAVE_CORRECTIONS: "save_corrections",
});

export const ReviewResolveActionDB = [
  ReviewResolveAction.APPROVE_TO_DRAFT,
  ReviewResolveAction.REJECT,
  ReviewResolveAction.SAVE_CORRECTIONS,
] as const;

export const ReviewConfidenceProvenances = [
  "ubl_xml",
  "vendor_directory_match",
  "manual_correction",
  "extracted_unverified",
  "missing",
] as const;

export type ReviewConfidenceProvenance =
  (typeof ReviewConfidenceProvenances)[number];

export const reviewExtractedLineSchema = z.object({
  description: z.string().min(1).max(500),
  quantity: z.number().finite(),
  unitPrice: z.number().finite(),
  taxRate: z.number().finite().min(0).max(1),
  taxAmount: z.number().finite(),
  lineTotal: z.number().finite(),
  vatCategory: z.string().max(16).optional(),
});

export type ReviewExtractedLine = z.output<typeof reviewExtractedLineSchema>;

export const fieldConfidenceEntrySchema = z.object({
  score: z.number().min(0).max(1),
  provenance: z.enum(ReviewConfidenceProvenances),
  reason: z.string().optional(),
});

export type FieldConfidenceEntry = z.output<typeof fieldConfidenceEntrySchema>;

export const reviewCorrectionEntrySchema = z.object({
  field: z.string().min(1).max(100),
  before: z.string().nullable(),
  after: z.string().nullable(),
  reason: z.string().min(1).max(500),
  actorUserId: z.uuid(),
  correctedAt: z.string(),
});

export type ReviewCorrectionEntry = z.output<
  typeof reviewCorrectionEntrySchema
>;

export const reviewItemDtoSchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  sourceChannel: z.enum(ReviewSourceChannelDB),
  status: z.enum(ReviewStatusDB),
  documentType: z.enum(ReviewDocumentTypeDB),
  sourceFilename: z.string().nullable(),
  sourceMimeType: z.string().nullable(),
  sourceSha256: z.string(),
  rawPayloadText: z.string().nullable(),
  supplierName: z.string().nullable(),
  supplierVatNumber: z.string().nullable(),
  supplierRegistrationNumber: z.string().nullable(),
  supplierIban: z.string().nullable(),
  matchedVendorId: z.uuid().nullable(),
  documentNumber: z.string().nullable(),
  issueDate: z.string().nullable(),
  dueDate: z.string().nullable(),
  currency: z.string().nullable(),
  subtotal: z.string().nullable(),
  taxAmount: z.string().nullable(),
  totalAmount: z.string().nullable(),
  extractedLines: z.array(reviewExtractedLineSchema),
  fieldConfidences: z.record(z.string(), fieldConfidenceEntrySchema),
  overallConfidence: z.string(),
  uncertaintyReasons: z.array(z.string()),
  duplicateCandidateBillIds: z.array(z.uuid()),
  correctionHistory: z.array(reviewCorrectionEntrySchema),
  createdBillId: z.uuid().nullable(),
  resolutionNote: z.string().nullable(),
  resolvedByUserId: z.uuid().nullable(),
  resolvedAt: z.string().nullable(),
  submittedByUserId: z.uuid().nullable(),
  revision: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ReviewItemDto = z.output<typeof reviewItemDtoSchema>;

export const reviewEndpointErrors = {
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
};
