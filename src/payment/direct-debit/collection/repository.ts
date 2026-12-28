import "server-only";

import { and, eq, inArray, like, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  formatCentsDecimal,
  isValidBic,
  isValidIban,
} from "@/payment/bill/payment-batch/sepa-pain001";

import {
  directDebitCollectionItems,
  directDebitCollections,
  sepaMandates,
} from "../db";
import type { CandidateOut } from "../definition-shared";
import { DirectDebitItemStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { isValidCreditorId } from "../profile";
import { buildSepaPain008Xml } from "../sepa-pain008";
import {
  type CollectionCandidate,
  earliestCollectionDate,
  loadCollectionCandidates,
  loadDirectDebitContext,
  schemeCode,
  sequenceCode,
  todayIso,
} from "../server";
import type {
  DirectDebitCollectionRequest,
  DirectDebitCollectionResponse,
} from "./definition";

function invalid(message: TranslatedKeyType): ErrorResponseType {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

function candidateOut(row: CollectionCandidate): CandidateOut {
  return {
    invoiceId: row.invoiceId,
    invoiceNumber: row.invoiceNumber,
    invoiceDate: row.invoiceDate,
    dueDate: row.dueDate,
    partnerName: row.partnerName,
    currency: row.currency,
    amount: formatCentsDecimal(row.openCents),
    mandateReference: row.mandateReference,
    sequenceType: row.sequenceType,
    skipReason: row.skipReason,
  };
}

/** Invoice numbers or ids, separated by commas, spaces or new lines. */
function parseExcluded(text: string | undefined): Set<string> {
  return new Set(
    (text ?? "")
      .split(/[\s,;]+/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0),
  );
}

export class DirectDebitCollectionRepository {
  static async create(
    data: DirectDebitCollectionRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DirectDebitCollectionResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const member = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      data.preview && !data.existingCollectionId
        ? CompanyMemberRole.VIEWER
        : CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!member.success) {
      return member;
    }
    try {
      if (data.existingCollectionId) {
        const [stored] = await db
          .select()
          .from(directDebitCollections)
          .where(
            and(
              eq(directDebitCollections.id, data.existingCollectionId),
              eq(directDebitCollections.companyId, data.companyId),
            ),
          )
          .limit(1);
        if (!stored) {
          return fail({
            message: t("collection.errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        return success({
          collectionId: stored.id,
          collectionNumber: stored.collectionNumber,
          total: stored.total,
          itemCount: stored.itemCount,
          included: [],
          skipped: [],
          fileName: stored.fileName,
          sha256: stored.xmlSha256,
          content: stored.xml,
        });
      }
      return await db.transaction(async (tx) => {
        // Serialises collection numbering and mandate sequence state.
        await lockLedgerCompany(tx, data.companyId);
        const context = await loadDirectDebitContext(tx, data.companyId);
        if (!context) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!context.profile.available) {
          return invalid(
            t("errors.notAvailable", {
              country: context.profile.country || "-",
            }),
          );
        }
        const today = todayIso();
        const earliest = earliestCollectionDate(context.profile, today);
        if (data.collectionDate < earliest) {
          return invalid(t("collection.errors.tooEarly", { date: earliest }));
        }

        const excluded = parseExcluded(data.excludeInvoices);
        const candidates = await loadCollectionCandidates(
          tx,
          data.companyId,
          data.collectionDate,
          context.profile,
        );
        const isExcluded = (row: CollectionCandidate): boolean =>
          excluded.has(row.invoiceId) || excluded.has(row.invoiceNumber);
        const included = candidates.filter(
          (row) => row.skipReason === null && !isExcluded(row),
        );
        const skipped = candidates.filter((row) => row.skipReason !== null);
        const totalCents = included.reduce(
          (sum, row) => sum + row.openCents,
          0,
        );
        const base = {
          total: formatCentsDecimal(totalCents),
          itemCount: included.length,
          included: included.map(candidateOut),
          skipped: skipped.map(candidateOut),
        };
        if (data.preview) {
          return success({
            ...base,
            collectionId: null,
            collectionNumber: null,
            fileName: null,
            sha256: null,
            content: null,
          });
        }

        if (!context.creditorId || !isValidCreditorId(context.creditorId)) {
          return invalid(t("collection.errors.noCreditorId"));
        }
        if (!context.creditorIban || !isValidIban(context.creditorIban)) {
          return invalid(t("collection.errors.noCompanyIban"));
        }
        if (context.creditorBic && !isValidBic(context.creditorBic)) {
          return invalid(t("collection.errors.noCompanyIban"));
        }
        if (included.length === 0) {
          return invalid(
            t("collection.errors.nothingToCollect", {
              date: data.collectionDate,
            }),
          );
        }

        const year = data.collectionDate.slice(0, 4);
        const [count] = await tx
          .select({ n: sql<number>`count(*)`.mapWith(Number) })
          .from(directDebitCollections)
          .where(
            and(
              eq(directDebitCollections.companyId, data.companyId),
              like(directDebitCollections.collectionNumber, `DD-${year}-%`),
            ),
          );
        const collectionNumber = `DD-${year}-${String((count?.n ?? 0) + 1).padStart(4, "0")}`;
        const collectionId = crypto.randomUUID();
        const messageId = `${collectionNumber}-${collectionId.slice(0, 8)}`;
        const items = included.map((row, index) => ({
          row,
          endToEndId: `${collectionNumber}-${String(index + 1).padStart(3, "0")}`,
        }));
        const file = buildSepaPain008Xml({
          messageId,
          creationDateTime: new Date(),
          collectionDate: data.collectionDate,
          creditorName: context.creditorName,
          creditorIban: context.creditorIban,
          creditorBic: context.creditorBic,
          creditorId: context.creditorId,
          items: items.map(({ row, endToEndId }) => ({
            endToEndId,
            amountCents: row.openCents,
            mandateId: row.mandateReference ?? "",
            mandateSignedOn: row.mandateSignedOn ?? "",
            debtorName: row.debtorName ?? row.partnerName,
            debtorIban: row.iban ?? "",
            debtorBic: row.bic,
            remittanceInfo: row.invoiceNumber,
            scheme: row.scheme ? schemeCode(row.scheme) : "CORE",
            sequenceType: row.sequenceType
              ? sequenceCode(row.sequenceType)
              : "RCUR",
          })),
        });
        const fileName = `${collectionNumber.toLowerCase()}-pain.008.001.02.xml`;

        await tx.insert(directDebitCollections).values({
          id: collectionId,
          companyId: data.companyId,
          collectionNumber,
          collectionDate: data.collectionDate,
          currency: context.profile.currency,
          total: formatCentsDecimal(totalCents),
          itemCount: items.length,
          messageId,
          creditorId: context.creditorId,
          fileName,
          xml: file.xml,
          xmlSha256: file.sha256,
          createdByUserId: userId,
        });
        await tx.insert(directDebitCollectionItems).values(
          items.flatMap(({ row, endToEndId }) =>
            row.mandateId && row.sequenceType
              ? [
                  {
                    collectionId,
                    companyId: data.companyId,
                    invoiceId: row.invoiceId,
                    mandateId: row.mandateId,
                    amount: formatCentsDecimal(row.openCents),
                    sequenceType: row.sequenceType,
                    endToEndId,
                    status: DirectDebitItemStatus.SUBMITTED,
                  },
                ]
              : [],
          ),
        );
        const mandateIds = [
          ...new Set(
            included
              .map((row) => row.mandateId)
              .filter((id): id is string => id !== null),
          ),
        ];
        await tx
          .update(sepaMandates)
          .set({
            lastCollectionOn: sql`greatest(coalesce(${sepaMandates.lastCollectionOn}, ${data.collectionDate}::date), ${data.collectionDate}::date)`,
            updatedAt: new Date(),
          })
          .where(inArray(sepaMandates.id, mandateIds));

        logger.info("Direct debit collection file created", {
          companyId: data.companyId,
          collectionNumber,
          items: items.length,
        });
        return success({
          ...base,
          collectionId,
          collectionNumber,
          fileName,
          sha256: file.sha256,
          content: file.xml,
        });
      });
    } catch (error) {
      logger.error(
        "Failed to create a direct debit collection",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
