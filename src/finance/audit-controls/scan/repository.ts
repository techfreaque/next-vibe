import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contractPriceFindings } from "@/contracts/shared/audit";

import { type AuditControlFindingRow, auditControlFindings } from "../db";
import {
  type AuditFindingCandidate,
  daysBetween,
  detectMarginAndRatioAnomalies,
  detectSupplierIbanChanges,
  detectSuspiciousSupplierPayments,
  detectUnpublishedSupplierIbans,
  detectUnrecordedLiabilities,
  detectUnusualJournalEntries,
  sortCandidates,
} from "../detectors";
import { AUDIT_CONTROL_RULES, type AuditControlRule } from "../enum";
import {
  loadBankLineFacts,
  loadBillFacts,
  loadJournalFacts,
  loadPublishedAccountFacts,
  loadRatioFacts,
} from "../facts";
import { scopedTranslation } from "../i18n";
import { resolveAuditProfileState } from "../profile";
import { toFindingDto } from "../shared/findings";
import type {
  AuditControlsScanRequest,
  AuditControlsScanResponse,
} from "./definition";

/** Longest period a single scan may cover (about ten years). */
export const AUDIT_SCAN_MAX_DAYS = 3660;

const INSERT_CHUNK_SIZE = 200;

const RATIO_RULES: readonly AuditControlRule[] = [
  "MARGIN_DETERIORATION",
  "FINANCIAL_WEAKNESS",
  "RATIO_ANOMALY",
];

const SEVERITY_RANK: Record<AuditFindingCandidate["severity"], number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

function isRealIsoDay(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

export class AuditControlsScanRepository {
  static async scan(
    data: AuditControlsScanRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AuditControlsScanResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      if (
        !isRealIsoDay(data.periodFrom) ||
        !isRealIsoDay(data.periodTo) ||
        data.periodTo < data.periodFrom
      ) {
        return fail({
          message: t("errors.invalidPeriod"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (daysBetween(data.periodFrom, data.periodTo) > AUDIT_SCAN_MAX_DAYS) {
        return fail({
          message: t("errors.periodTooLong"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({
          id: companies.id,
          country: companies.country,
          currency: companies.currency,
        })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const profileState = resolveAuditProfileState(
        company.country,
        company.currency,
      );
      const profile = profileState.configured ? profileState.profile : null;

      const period = {
        companyId: data.companyId,
        periodFrom: data.periodFrom,
        periodTo: data.periodTo,
      };
      const bills = await loadBillFacts(data.companyId, data.periodTo);
      // IBAN changes need no country-specific thresholds or tax rules.
      const found = detectSupplierIbanChanges({ ...period, bills });
      let skippedRules: AuditControlRule[] = AUDIT_CONTROL_RULES.filter(
        (rule) => rule !== "SUPPLIER_IBAN_CHANGE",
      );
      if (profile) {
        const context = { ...period, profile, currency: profile.currency };
        const journal = await loadJournalFacts(
          data.companyId,
          profile.currency,
          data.periodFrom,
          data.periodTo,
        );
        const publishedAccounts = await loadPublishedAccountFacts(
          data.companyId,
        );
        const bankLines = await loadBankLineFacts(
          data.companyId,
          data.periodTo,
          profile.cutoff.lookaheadDays,
        );
        const ratios = await loadRatioFacts(
          company,
          data.periodFrom,
          data.periodTo,
        );
        found.push(
          ...detectUnusualJournalEntries({
            ...context,
            entries: journal.entries,
            history: journal.history,
          }),
          ...detectUnpublishedSupplierIbans({
            ...context,
            bills,
            publishedAccounts,
          }),
          ...detectSuspiciousSupplierPayments({
            ...context,
            bills,
            approvalThreshold: data.approvalThreshold,
          }),
          ...detectUnrecordedLiabilities({ ...context, bills, bankLines }),
          ...(await contractPriceFindings(context)),
        );
        if (ratios.status === "ok") {
          found.push(
            ...detectMarginAndRatioAnomalies({
              ...context,
              currency: ratios.currency,
              current: ratios.current,
              prior: ratios.prior,
              accountDeltas: ratios.accountDeltas,
            }),
          );
        }
        skippedRules = ratios.status === "ok" ? [] : [...RATIO_RULES];
      }

      const byFingerprint = new Map<string, AuditFindingCandidate>();
      for (const item of sortCandidates(found)) {
        if (!byFingerprint.has(item.fingerprint)) {
          byFingerprint.set(item.fingerprint, item);
        }
      }
      const candidates = [...byFingerprint.values()];

      // Preserve the review of an existing finding while its evidence is current.
      const insertedFingerprints = new Set<string>();
      await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, data.companyId);
        for (const part of chunk(candidates, INSERT_CHUNK_SIZE)) {
          const inserted = await tx
            .insert(auditControlFindings)
            .values(
              part.map((item) => ({
                companyId: data.companyId,
                ruleCode: item.ruleCode,
                severity: item.severity,
                fingerprint: item.fingerprint,
                periodFrom: item.periodFrom,
                periodTo: item.periodTo,
                entityType: item.entityType,
                entityId: item.entityId,
                title: item.title,
                summary: item.summary,
                evidence: item.evidence,
              })),
            )
            .onConflictDoNothing({
              target: [
                auditControlFindings.companyId,
                auditControlFindings.fingerprint,
              ],
            })
            .returning({ fingerprint: auditControlFindings.fingerprint });
          for (const row of inserted) {
            insertedFingerprints.add(row.fingerprint);
          }
          for (const finding of part) {
            if (
              finding.ruleCode !== "SUPPLIER_IBAN_CHANGE" ||
              insertedFingerprints.has(finding.fingerprint)
            ) {
              continue;
            }
            // A review is valid for the two accounts that were reviewed.
            // Reopen the same finding if the evidence on that bill changes.
            await tx
              .update(auditControlFindings)
              .set({
                evidence: finding.evidence,
                status: "OPEN",
                resolutionNote: null,
                resolvedAt: null,
                resolvedByUserId: null,
                updatedAt: new Date(),
              })
              .where(
                and(
                  eq(auditControlFindings.companyId, data.companyId),
                  eq(auditControlFindings.fingerprint, finding.fingerprint),
                  sql`(
                  ${auditControlFindings.evidence}->>'previousIban' IS DISTINCT FROM ${finding.evidence.previousIban ?? null} OR
                  ${auditControlFindings.evidence}->>'newIban' IS DISTINCT FROM ${finding.evidence.newIban ?? null}
                )`,
                ),
              );
          }
        }
      });

      const rowsByFingerprint = new Map<string, AuditControlFindingRow>();
      for (const part of chunk(
        candidates.map((item) => item.fingerprint),
        INSERT_CHUNK_SIZE,
      )) {
        const rows = await db
          .select()
          .from(auditControlFindings)
          .where(
            and(
              eq(auditControlFindings.companyId, data.companyId),
              inArray(auditControlFindings.fingerprint, part),
            ),
          );
        for (const row of rows) {
          rowsByFingerprint.set(row.fingerprint, row);
        }
      }

      const findings = candidates
        .toSorted(
          (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
        )
        .flatMap((item) => {
          const row = rowsByFingerprint.get(item.fingerprint);
          return row ? [toFindingDto(row, t, locale)] : [];
        });

      logger.info("Audit control scan finished", {
        companyId: data.companyId,
        periodFrom: data.periodFrom,
        periodTo: data.periodTo,
        newFindings: insertedFingerprints.size,
        candidates: candidates.length,
        userId,
      });

      return success({
        scopeCompanyId: data.companyId,
        profileId: profile?.id ?? null,
        currency: profile?.currency ?? company.currency ?? "EUR",
        scannedRules: AUDIT_CONTROL_RULES.filter(
          (rule) => !skippedRules.includes(rule),
        ),
        skippedRules,
        newFindings: insertedFingerprints.size,
        existingFindings: candidates.length - insertedFingerprints.size,
        findings,
      });
    } catch (error) {
      logger.error("Error scanning audit controls", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
