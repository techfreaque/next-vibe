import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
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

import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes, journalEntries } from "../../db";
import { canWriteJournal } from "../../journal/templates/access";
import { accountingProvisionEvents, accountingProvisions } from "../db";
import { scopedTranslation } from "../i18n";
import { formatCents, setAsideCents } from "../model";
import type { ProvisionResponse } from "./definition";

export class ProvisionRepository {
  static async get(
    provisionId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProvisionResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.provisionNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [found] = await db
        .select({ provision: accountingProvisions, country: companies.country })
        .from(accountingProvisions)
        .innerJoin(
          companies,
          and(
            eq(companies.id, accountingProvisions.companyId),
            eq(companies.isActive, true),
          ),
        )
        .where(eq(accountingProvisions.id, provisionId));
      if (!found) {
        return notFound;
      }
      const { provision, country } = found;
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        provision.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        // Outsiders learn nothing, not even that the record exists.
        return notFound;
      }

      const events = await db
        .select({
          id: accountingProvisionEvents.id,
          eventType: accountingProvisionEvents.eventType,
          eventDate: accountingProvisionEvents.eventDate,
          amountCents: accountingProvisionEvents.amountCents,
          counterAccountId: accountingProvisionEvents.counterAccountId,
          journalEntryId: accountingProvisionEvents.journalEntryId,
          journalEntryNumber: journalEntries.entryNumber,
          notes: accountingProvisionEvents.notes,
          createdAt: accountingProvisionEvents.createdAt,
        })
        .from(accountingProvisionEvents)
        .innerJoin(
          journalEntries,
          eq(journalEntries.id, accountingProvisionEvents.journalEntryId),
        )
        .where(eq(accountingProvisionEvents.provisionId, provisionId))
        .orderBy(
          asc(accountingProvisionEvents.eventDate),
          asc(accountingProvisionEvents.createdAt),
        );
      const accounts = await db
        .select({
          id: accountNodes.id,
          code: accountNodes.code,
          name: accountNodes.name,
        })
        .from(accountNodes)
        .where(
          inArray(accountNodes.id, [
            provision.expenseAccountId,
            provision.provisionAccountId,
            ...events.flatMap(({ counterAccountId }) =>
              counterAccountId ? [counterAccountId] : [],
            ),
          ]),
        );
      const accountLabel = (id: string): string => {
        const account = accounts.find((row) => row.id === id);
        return account
          ? `${account.code} ${templateAccountLabel(country, account.code, account.name, locale)}`
          : "";
      };

      return success({
        id: provision.id,
        companyId: provision.companyId,
        canWrite: canWriteJournal(auth.data.role),
        provisionNumber: provision.provisionNumber,
        title: provision.title,
        description: provision.description,
        kind: provision.kind,
        status: provision.status,
        basisSummary: provision.basisSummary,
        counterpartyName: provision.counterpartyName,
        sourceDocumentRef: provision.sourceDocumentRef,
        currency: provision.currency,
        originalAmount: formatCents(provision.originalAmountCents),
        utilizedAmount: formatCents(provision.utilizedAmountCents),
        releasedAmount: formatCents(provision.releasedAmountCents),
        remainingAmount: formatCents(setAsideCents(provision)),
        expenseAccountId: provision.expenseAccountId,
        expenseAccount: accountLabel(provision.expenseAccountId),
        provisionAccountId: provision.provisionAccountId,
        provisionAccount: accountLabel(provision.provisionAccountId),
        effectiveDate: provision.effectiveDate,
        reviewDate: provision.reviewDate,
        events: events.map(
          ({ amountCents, counterAccountId, createdAt, ...event }) => ({
            ...event,
            amount: formatCents(amountCents),
            counterAccount: counterAccountId
              ? accountLabel(counterAccountId)
              : null,
            createdAt: createdAt.toISOString(),
          }),
        ),
      });
    } catch (error) {
      logger.error("Error reading a provision", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
