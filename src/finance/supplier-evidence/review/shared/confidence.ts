/**
 * Deterministic, calibrated per-field and overall confidence scoring engine
 * for inbound supplier documents (UBL 2.1 XML, email attachments, PDF/photo
 * extraction, and manual intake).
 */

import type { InboundUblValidationIssue } from "@/finance/e-invoice/inbound-ubl";

import {
  type FieldConfidenceEntry,
  type ReviewConfidenceProvenance,
  type ReviewExtractedLine,
  ReviewSourceChannel,
  type ReviewSourceChannelValue,
} from "../enum";

export interface ConfidenceScoringInput {
  sourceChannel: typeof ReviewSourceChannelValue;
  supplierName: string | null;
  supplierVatNumber: string | null;
  supplierRegistrationNumber: string | null;
  supplierIban: string | null;
  matchedVendorId: string | null;
  buyerVatNumber: string | null;
  companyVatNumber: string | null;
  documentNumber: string | null;
  issueDate: string | null;
  dueDate: string | null;
  currency: string | null;
  subtotal: number | null;
  taxAmount: number | null;
  totalAmount: number | null;
  lines: readonly ReviewExtractedLine[];
  ublValidationIssues?: readonly InboundUblValidationIssue[];
  rawConfidenceHints?: Readonly<Record<string, number>>;
  duplicateCandidateBillIds: readonly string[];
  manuallyCorrectedFields?: ReadonlySet<string>;
}

export interface ConfidenceScoringResult {
  fieldConfidences: Record<string, FieldConfidenceEntry>;
  overallConfidence: number;
  overallConfidenceString: string;
  uncertaintyReasons: string[];
}

function normalizeId(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const normalized = value.replace(/[\s.\-/]+/gu, "").toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(1, value));
  return Math.round(clamped * 1000) / 1000;
}

function toCents(value: number): number {
  return Math.round(value * 100);
}

const ARITHMETIC_ISSUE_CODES = new Set([
  "line_sum_mismatch",
  "tax_total_mismatch",
  "payable_total_mismatch",
  "tax_subtotal_mismatch",
  "line_price_mismatch",
]);

/**
 * Computes calibrated per-field confidence scores (`0.000..1.000`), provenance,
 * overall confidence, and deterministic uncertainty reason codes.
 */
export function evaluateDocumentConfidence(
  input: ConfidenceScoringInput,
): ConfidenceScoringResult {
  const isUbl = input.sourceChannel === ReviewSourceChannel.UBL_XML;
  const isManual = input.sourceChannel === ReviewSourceChannel.MANUAL_INTAKE;
  const corrected = input.manuallyCorrectedFields ?? new Set<string>();
  const hints = input.rawConfidenceHints ?? {};
  const reasons = new Set<string>();
  const fieldConfidences: Record<string, FieldConfidenceEntry> = {};

  // Surface any upstream UBL parser validation issues directly
  for (const issue of input.ublValidationIssues ?? []) {
    reasons.add(issue.code);
  }

  // Independent exact integer-cent arithmetic checks (applies to ALL channels,
  // including after manual corrections or non-UBL extractions)
  if (input.lines.length > 0 && input.subtotal !== null) {
    const computedLinesNetCents = input.lines.reduce(
      (sum, line) => sum + (toCents(line.lineTotal) - toCents(line.taxAmount)),
      0,
    );
    if (computedLinesNetCents !== toCents(input.subtotal)) {
      reasons.add("line_sum_mismatch");
    }
  }

  if (
    input.subtotal !== null &&
    input.taxAmount !== null &&
    input.totalAmount !== null
  ) {
    const expectedTotalCents =
      toCents(input.subtotal) + toCents(input.taxAmount);
    if (expectedTotalCents !== toCents(input.totalAmount)) {
      reasons.add("tax_total_mismatch");
    }
  }

  const hasArithmeticMismatch = [...reasons].some((code) =>
    ARITHMETIC_ISSUE_CODES.has(code),
  );

  // Buyer VAT mismatch check against active company
  const normalizedBuyerVat = normalizeId(input.buyerVatNumber);
  const normalizedCompanyVat = normalizeId(input.companyVatNumber);
  const hasBuyerVatMismatch =
    normalizedBuyerVat !== null &&
    normalizedCompanyVat !== null &&
    normalizedBuyerVat !== normalizedCompanyVat;
  if (hasBuyerVatMismatch) {
    reasons.add("buyer_vat_mismatch");
    fieldConfidences["buyerVatNumber"] = {
      score: 0.15,
      provenance: isUbl ? "ubl_xml" : "extracted_unverified",
      reason: "buyer_vat_mismatch",
    };
  } else if (normalizedBuyerVat !== null && normalizedCompanyVat !== null) {
    fieldConfidences["buyerVatNumber"] = {
      score: isUbl ? 1 : 0.92,
      provenance: isUbl ? "ubl_xml" : "extracted_unverified",
    };
  }

  // Supplier vendor directory resolution check
  const hasVendorMatch = Boolean(input.matchedVendorId);
  if (!hasVendorMatch) {
    reasons.add("unresolved_supplier");
  }

  // Duplicate check
  const hasDuplicate = input.duplicateCandidateBillIds.length > 0;
  if (hasDuplicate) {
    reasons.add("possible_duplicate");
  }

  const baseScoreForChannel = (fieldName: string): number => {
    const hint = hints[fieldName];
    if (typeof hint === "number" && Number.isFinite(hint)) {
      // Unverified extraction hints are capped below verified UBL/manual levels
      return clampScore(Math.min(hint, isUbl ? 0.99 : 0.9));
    }
    if (isUbl) {
      return 0.96;
    }
    if (isManual) {
      return 0.78;
    }
    return 0.65;
  };

  const scoreField = (params: {
    fieldName: string;
    present: boolean;
    required: boolean;
    missingReason?: string;
    vendorMatchedBoost?: boolean;
    affectedByArithmetic?: boolean;
  }): void => {
    const {
      fieldName,
      present,
      required,
      missingReason,
      vendorMatchedBoost,
      affectedByArithmetic,
    } = params;

    if (!present) {
      if (required && missingReason) {
        reasons.add(missingReason);
      }
      fieldConfidences[fieldName] = {
        score: 0,
        provenance: "missing",
        ...(missingReason ? { reason: missingReason } : {}),
      };
      return;
    }

    let score: number;
    let provenance: ReviewConfidenceProvenance;
    let reason: string | undefined;

    if (corrected.has(fieldName)) {
      score = 0.99;
      provenance = "manual_correction";
    } else if (vendorMatchedBoost && hasVendorMatch) {
      score = isUbl ? 0.99 : 0.92;
      provenance = "vendor_directory_match";
    } else if (isUbl) {
      score = baseScoreForChannel(fieldName);
      provenance = "ubl_xml";
    } else {
      score = baseScoreForChannel(fieldName);
      provenance = "extracted_unverified";
      if (required && score < 0.7) {
        reasons.add("low_extraction_confidence");
        reason = "low_extraction_confidence";
      }
    }

    if (
      fieldName === "supplierName" &&
      !hasVendorMatch &&
      !corrected.has(fieldName)
    ) {
      score = Math.min(score, isUbl ? 0.85 : 0.75);
      reason = reason ?? "unresolved_supplier";
    }

    if (affectedByArithmetic && hasArithmeticMismatch) {
      score = Math.min(score, 0.35);
      reason = reasons.has("line_sum_mismatch")
        ? "line_sum_mismatch"
        : reasons.has("tax_total_mismatch")
          ? "tax_total_mismatch"
          : "tax_subtotal_mismatch";
    }

    fieldConfidences[fieldName] = {
      score: clampScore(score),
      provenance,
      ...(reason ? { reason } : {}),
    };
  };

  scoreField({
    fieldName: "supplierName",
    present: Boolean(input.supplierName?.trim()),
    required: true,
    missingReason: "missing_supplier_name",
    vendorMatchedBoost: true,
  });
  scoreField({
    fieldName: "supplierVatNumber",
    present: Boolean(input.supplierVatNumber?.trim()),
    required: false,
    vendorMatchedBoost: true,
  });
  scoreField({
    fieldName: "supplierRegistrationNumber",
    present: Boolean(input.supplierRegistrationNumber?.trim()),
    required: false,
    vendorMatchedBoost: true,
  });
  scoreField({
    fieldName: "supplierIban",
    present: Boolean(input.supplierIban?.trim()),
    required: false,
  });
  scoreField({
    fieldName: "documentNumber",
    present: Boolean(input.documentNumber?.trim()),
    required: true,
    missingReason: "missing_document_number",
  });
  scoreField({
    fieldName: "issueDate",
    present: Boolean(input.issueDate?.trim()),
    required: true,
    missingReason: "missing_issue_date",
  });
  scoreField({
    fieldName: "dueDate",
    present: Boolean(input.dueDate?.trim()),
    required: false,
  });
  scoreField({
    fieldName: "currency",
    present: Boolean(input.currency?.trim()),
    required: true,
    missingReason: "missing_currency",
  });
  scoreField({
    fieldName: "subtotal",
    present: input.subtotal !== null && Number.isFinite(input.subtotal),
    required: false,
    affectedByArithmetic: true,
  });
  scoreField({
    fieldName: "taxAmount",
    present: input.taxAmount !== null && Number.isFinite(input.taxAmount),
    required: false,
    affectedByArithmetic: true,
  });
  scoreField({
    fieldName: "totalAmount",
    present: input.totalAmount !== null && Number.isFinite(input.totalAmount),
    required: true,
    missingReason: "missing_total_amount",
    affectedByArithmetic: true,
  });
  scoreField({
    fieldName: "lines",
    present: input.lines.length > 0,
    required: true,
    missingReason: "missing_lines",
    affectedByArithmetic: true,
  });

  // Calibrated weighted overall confidence across core accounting fields
  const weights: readonly [string, number][] = [
    ["supplierName", 0.2],
    ["documentNumber", 0.14],
    ["issueDate", 0.12],
    ["currency", 0.08],
    ["totalAmount", 0.2],
    ["lines", 0.14],
    ["subtotal", 0.06],
    ["taxAmount", 0.06],
  ];

  let weightedSum = 0;
  let totalWeight = 0;
  for (const [field, weight] of weights) {
    const entry = fieldConfidences[field];
    weightedSum += (entry?.score ?? 0) * weight;
    totalWeight += weight;
  }

  let overall = totalWeight > 0 ? weightedSum / totalWeight : 0;

  // Apply explicit penalties for high-severity risk flags so risky docs always surface
  if (hasBuyerVatMismatch) {
    overall = Math.min(overall, 0.45);
  }
  if (hasArithmeticMismatch) {
    overall = Math.min(overall, 0.5);
  }
  if (hasDuplicate) {
    overall = Math.min(overall, 0.55);
  }

  const overallConfidence = clampScore(overall);
  return {
    fieldConfidences,
    overallConfidence,
    overallConfidenceString: overallConfidence.toFixed(3),
    uncertaintyReasons: [...reasons],
  };
}
