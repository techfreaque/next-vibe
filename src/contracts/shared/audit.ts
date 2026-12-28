/**
 * Contract price differences as audit findings (finance/audit-controls):
 * every invoice or bill line priced away from its contract becomes a
 * reviewable finding with evidence, resolved with a note like any other
 * audit check. One finding per document line, stable across scans.
 */

import "server-only";

import { db } from "next-vibe/database";

import {
  type AuditFindingCandidate,
  buildFingerprint,
  ENTITY_PERIOD_KEY,
} from "@/finance/audit-controls/detectors";
import type {
  AuditFindingSeverity,
  AuditFindingSubKind,
} from "@/finance/audit-controls/enum";

import { ContractDocumentType, ContractKind, PriceDeviation } from "../enum";
import type { PriceDifferenceRow } from "./fields";
import { priceDifferences } from "./server";

/** Supplier billed 10 % or more above contract: high. */
const HIGH_RATIO = 0.1;

function severityOf(row: PriceDifferenceRow): AuditFindingSeverity {
  if (row.deviation === PriceDeviation.NOT_IN_CONTRACT) {
    return "LOW";
  }
  if (row.kind === ContractKind.VENDOR) {
    if (row.deviation === PriceDeviation.BELOW) {
      return "LOW";
    }
    return (row.ratio ?? 0) >= HIGH_RATIO ? "HIGH" : "MEDIUM";
  }
  // Customer billed off contract: lost revenue or a dispute ahead.
  return "MEDIUM";
}

function subKindOf(row: PriceDifferenceRow): AuditFindingSubKind {
  if (row.deviation === PriceDeviation.ABOVE) {
    return "CONTRACT_PRICE_ABOVE";
  }
  if (row.deviation === PriceDeviation.BELOW) {
    return "CONTRACT_PRICE_BELOW";
  }
  return "CONTRACT_ITEM_MISSING";
}

export async function contractPriceFindings(input: {
  companyId: string;
  periodFrom: string;
  periodTo: string;
}): Promise<AuditFindingCandidate[]> {
  const rows = await priceDifferences(db, input.companyId, {
    from: input.periodFrom,
    to: input.periodTo,
  });
  return rows.map((row) => ({
    ruleCode: "CONTRACT_PRICE_MISMATCH",
    severity: severityOf(row),
    fingerprint: buildFingerprint(
      input.companyId,
      "CONTRACT_PRICE_MISMATCH",
      ENTITY_PERIOD_KEY,
      `${row.contractId}:${row.lineId}`,
    ),
    periodKey: ENTITY_PERIOD_KEY,
    periodFrom: input.periodFrom,
    periodTo: input.periodTo,
    entityType:
      row.documentType === ContractDocumentType.INVOICE
        ? "CUSTOMER_INVOICE"
        : "SUPPLIER_BILL",
    entityId: row.documentId,
    title: "findings.CONTRACT_PRICE_MISMATCH.title",
    summary:
      row.deviation === PriceDeviation.NOT_IN_CONTRACT
        ? "findings.CONTRACT_PRICE_MISMATCH.summaryNotInContract"
        : "findings.CONTRACT_PRICE_MISMATCH.summary",
    evidence: {
      subKinds: [subKindOf(row)],
      currency: row.currency,
      amount: row.impact,
      contractNumber: row.contractNumber,
      counterparty: row.partnerName,
      documentNumber: row.documentNumber,
      issueDate: row.documentDate,
      lineDescription: row.description,
      quantity: row.quantity,
      agreedPrice: row.agreedUnitPrice,
      billedPrice: row.billedUnitPrice,
    },
  }));
}
