import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryDays,
  collectionSummaryPeriod,
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { documentPage } from "@/finance/document-list";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";

import {
  diffDaysUtc,
  evaluateCreditExposure,
  formatCentsToMoney,
  normalizeCustomerEmail,
  parseMoneyToCents,
} from "../calculator";
import { customerCreditLimits } from "../db";
import { scopedTranslation } from "../i18n";
import type { creditLimitItemSchema } from "./[id]/shared/fields";
import type {
  CreditLimitsGetRequest,
  CreditLimitsGetResponse,
  CreditLimitsPostRequest,
  CreditLimitsPostResponse,
} from "./definition";
import summaryDefinition from "./definition";

const CURRENCY_REGEX = /^[A-Z]{3}$/u;

const invoiceCustomerMetaSchema = z
  .object({
    customerId: z.uuid().optional(),
    customerEmail: z.string().optional(),
    customerName: z.string().optional(),
  })
  .loose();

interface ExposureAccumulator {
  openCents: bigint;
  overdueCents: bigint;
  openInvoiceCount: number;
  overdueInvoiceCount: number;
}

export class CreditControlLimitsRepository {
  static async openDashboard(
    data: CreditLimitsGetRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditLimitsGetResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const actor = { user, locale };
    const range = data.asOfDate ? undefined : collectionSummaryPeriod(data);

    return await openCollectionSummary({
      read: () =>
        CreditControlLimitsRepository.listLimits(
          user.id,
          {
            ...data,
            ...(range ? { asOfDate: collectionSummaryDays(range).to } : {}),
          },
          logger,
          locale,
        ),
      responseSchema: summaryDefinition.GET.responseSchema,
      request: data,
      alias: "credit-control-limits",
      title: t("limits.title"),
      actor,
      companyId: (result) => result.selectedCompanyId,
      canShare: ({ selectedCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.currency === undefined ? {} : { currency: data.currency }),
        ...(data.onlyAlerts === undefined
          ? {}
          : { onlyAlerts: data.onlyAlerts }),
        ...(data.asOfDate === undefined ? {} : { asOfDate: data.asOfDate }),
        ...(data.page === undefined ? {} : { page: data.page }),
        ...(data.pageSize === undefined ? {} : { pageSize: data.pageSize }),
      },
      logger,
      result: ({ summary }) =>
        collectionSummaryResult({
          locale,
          range,
          counts: [
            {
              key: "totalCustomers",
              label: t("limits.summaryTotal"),
              value: summary.totalCustomers,
            },
            {
              key: "breachedCount",
              label: t("limits.summaryBreached"),
              value: summary.breachedCount,
              tone: summary.breachedCount > 0 ? "critical" : undefined,
            },
            {
              key: "warningCount",
              label: t("limits.summaryWarning"),
              value: summary.warningCount,
              tone: summary.warningCount > 0 ? "warning" : undefined,
            },
            {
              key: "onHoldCount",
              label: t("limits.summaryOnHold"),
              value: summary.onHoldCount,
              tone: summary.onHoldCount > 0 ? "critical" : undefined,
            },
          ],
        }),
    });
  }

  static async listLimits(
    userId: string,
    data: CreditLimitsGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditLimitsGetResponse>> {
    const result = await CreditControlLimitsRepository.readLimits(
      userId,
      data,
      logger,
      locale,
    );
    if (!result.success) {
      return result;
    }
    const total = result.data.items.length;
    const pageSize = data.pageSize ?? 20;
    const page = documentPage(total, data.page ?? 1, pageSize);
    const offset = (page.currentPage - 1) * pageSize;
    return success({
      selectedCompanyId: result.data.selectedCompanyId,
      canManage: result.data.canManage,
      summary: result.data.summary,
      ...page,
      total,
      items: result.data.items.slice(offset, offset + pageSize).map((item) => ({
        asOfDate: result.data.evaluatedAsOfDate,
        id: item.id,
        customerEmail: item.customerEmail,
        customerName: item.customerName,
        displayName: item.customerName || item.customerEmail,
        currency: item.currency,
        creditLimit: item.creditLimit,
        openExposure: item.openExposure,
        utilizationPercent: item.utilizationPercent,
        alertStatus: item.alertStatus,
      })),
    });
  }

  static async readLimits(
    userId: string,
    data: CreditLimitsGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    limitId?: string,
  ): Promise<
    ResponseType<
      Pick<
        CreditLimitsGetResponse,
        "selectedCompanyId" | "canManage" | "summary"
      > & {
        evaluatedAsOfDate: string;
        items: (typeof creditLimitItemSchema)["_output"][];
      }
    >
  > {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    const manageAuth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    const canManage = manageAuth.success;
    const asOfDate = data.asOfDate ?? new Date().toISOString().slice(0, 10);

    try {
      const balanceParts = getInvoiceOpenBalanceParts(db, data.companyId);

      const [limitRows, openInvoiceRows] = await Promise.all([
        db
          .select()
          .from(customerCreditLimits)
          .where(
            and(
              eq(customerCreditLimits.companyId, data.companyId),
              limitId ? eq(customerCreditLimits.id, limitId) : undefined,
              data.currency
                ? eq(customerCreditLimits.currency, data.currency.toUpperCase())
                : undefined,
            ),
          )
          .orderBy(asc(customerCreditLimits.customerEmail)),
        db
          .select({
            id: paymentInvoices.id,
            currency: paymentInvoices.currency,
            dueDate: paymentInvoices.dueDate,
            metadata: paymentInvoices.metadata,
            openAmount: balanceParts.openAmount,
          })
          .from(paymentInvoices)
          .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
          .leftJoin(balanceParts.credits, balanceParts.creditJoin)
          .where(
            and(
              eq(paymentInvoices.companyId, data.companyId),
              eq(paymentInvoices.status, InvoiceStatus.OPEN),
              sql`${paymentInvoices.amount} > 0`,
            ),
          ),
      ]);

      // Resolve customer emails for invoices that reference customerId without inline email
      const lookupUserIds = new Set<string>();
      for (const inv of openInvoiceRows) {
        const metaParsed = invoiceCustomerMetaSchema.safeParse(
          inv.metadata ?? {},
        );
        const legal = readLegalSnapshot(inv.metadata);
        const inlineEmail =
          normalizeCustomerEmail(
            metaParsed.success ? metaParsed.data.customerEmail : undefined,
          ) ?? normalizeCustomerEmail(legal?.customer?.email);
        if (!inlineEmail && metaParsed.success && metaParsed.data.customerId) {
          lookupUserIds.add(metaParsed.data.customerId);
        }
      }

      const userEmailMap = new Map<string, string>();
      if (lookupUserIds.size > 0) {
        const foundUsers = await db
          .select({ id: users.id, email: users.email })
          .from(users)
          .where(inArray(users.id, [...lookupUserIds]));
        for (const u of foundUsers) {
          const normalized = normalizeCustomerEmail(u.email);
          if (normalized) {
            userEmailMap.set(u.id, normalized);
          }
        }
      }

      // Accumulate live open AR strictly per (normalizedEmail, currency) — never mix currencies
      const exposureByCustomerCurrency = new Map<string, ExposureAccumulator>();
      const currenciesCountByCustomer = new Map<string, Map<string, number>>();

      for (const inv of openInvoiceRows) {
        const openCents = parseMoneyToCents(inv.openAmount) ?? BigInt(0);
        if (openCents <= BigInt(0)) {
          continue;
        }
        const metaParsed = invoiceCustomerMetaSchema.safeParse(
          inv.metadata ?? {},
        );
        const legal = readLegalSnapshot(inv.metadata);
        const fallbackEmail =
          metaParsed.success && metaParsed.data.customerId
            ? userEmailMap.get(metaParsed.data.customerId)
            : undefined;
        const email =
          normalizeCustomerEmail(
            metaParsed.success ? metaParsed.data.customerEmail : undefined,
          ) ??
          normalizeCustomerEmail(legal?.customer?.email) ??
          fallbackEmail ??
          null;
        if (!email) {
          continue;
        }
        const curr = inv.currency.toUpperCase();
        const key = `${email}::${curr}`;
        const acc = exposureByCustomerCurrency.get(key) ?? {
          openCents: BigInt(0),
          overdueCents: BigInt(0),
          openInvoiceCount: 0,
          overdueInvoiceCount: 0,
        };
        acc.openCents += openCents;
        acc.openInvoiceCount += 1;

        if (inv.dueDate) {
          const dueIso = inv.dueDate.toISOString().slice(0, 10);
          if (diffDaysUtc(asOfDate, dueIso) > 0) {
            acc.overdueCents += openCents;
            acc.overdueInvoiceCount += 1;
          }
        }
        exposureByCustomerCurrency.set(key, acc);

        const currMap =
          currenciesCountByCustomer.get(email) ?? new Map<string, number>();
        currMap.set(curr, (currMap.get(curr) ?? 0) + 1);
        currenciesCountByCustomer.set(email, currMap);
      }

      let breachedCount = 0;
      let warningCount = 0;
      let onHoldCount = 0;

      const evaluatedItems = limitRows.map((row) => {
        const normalizedEmail = row.customerEmail.trim().toLowerCase();
        const curr = row.currency.toUpperCase();
        const acc = exposureByCustomerCurrency.get(
          `${normalizedEmail}::${curr}`,
        );
        const openCents = acc?.openCents ?? BigInt(0);
        const overdueCents = acc?.overdueCents ?? BigInt(0);
        const creditLimitCents =
          parseMoneyToCents(row.creditLimit) ?? BigInt(0);

        const evaluation = evaluateCreditExposure({
          creditLimitCents,
          openExposureCents: openCents,
          warningThresholdPercent: row.warningThresholdPercent,
          creditHold: row.creditHold,
        });

        if (evaluation.isBreached) {
          breachedCount += 1;
        }
        if (evaluation.isWarning) {
          warningCount += 1;
        }
        if (row.creditHold) {
          onHoldCount += 1;
        }

        const customerCurrencies =
          currenciesCountByCustomer.get(normalizedEmail);
        let otherCurrencyOpenCount = 0;
        if (customerCurrencies) {
          for (const [otherCurr, count] of customerCurrencies.entries()) {
            if (otherCurr !== curr) {
              otherCurrencyOpenCount += count;
            }
          }
        }

        return {
          id: row.id,
          customerEmail: normalizedEmail,
          customerName: row.customerName,
          currency: curr,
          creditLimit: evaluation.creditLimit,
          warningThresholdPercent: row.warningThresholdPercent,
          creditHold: row.creditHold,
          holdReason: row.holdReason,
          openExposure: evaluation.openExposure,
          overdueExposure: formatCentsToMoney(overdueCents),
          availableCredit: evaluation.availableCredit,
          excessAmount: evaluation.excessAmount,
          utilizationPercent: evaluation.utilizationPercent,
          isWarning: evaluation.isWarning,
          isBreached: evaluation.isBreached,
          alertStatus: evaluation.alertStatus,
          openInvoiceCount: acc?.openInvoiceCount ?? 0,
          overdueInvoiceCount: acc?.overdueInvoiceCount ?? 0,
          otherCurrencyOpenCount,
          updatedByUserId: row.updatedByUserId,
          updatedAt: row.updatedAt.toISOString(),
        };
      });

      const filteredItems = data.onlyAlerts
        ? evaluatedItems.filter((item) => item.alertStatus !== "OK")
        : evaluatedItems;

      return success({
        selectedCompanyId: data.companyId,
        evaluatedAsOfDate: asOfDate,
        canManage,
        summary: {
          totalCustomers: limitRows.length,
          breachedCount,
          warningCount,
          onHoldCount,
        },
        items: filteredItems,
      });
    } catch (error) {
      logger.error("Failed to list customer credit limits", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async mutateLimit(
    userId: string,
    data: CreditLimitsPostRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditLimitsPostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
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

    const normalizedEmail = normalizeCustomerEmail(data.customerEmail);
    if (!normalizedEmail) {
      return fail({
        message: t("limits.invalidEmail"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      if (data.action === "upsert_limit") {
        const currency = data.currency.trim().toUpperCase();
        if (!CURRENCY_REGEX.test(currency)) {
          return fail({
            message: t("limits.invalidCurrency"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const limitCents = parseMoneyToCents(data.creditLimit);
        if (limitCents === null || limitCents < BigInt(0)) {
          return fail({
            message: t("limits.invalidAmount"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const trimmedHoldReason = data.holdReason?.trim() || null;
        if (data.creditHold && !trimmedHoldReason) {
          return fail({
            message: t("limits.holdReasonRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const result = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);

          const [existing] = await tx
            .select({ id: customerCreditLimits.id })
            .from(customerCreditLimits)
            .where(
              and(
                eq(customerCreditLimits.companyId, data.companyId),
                sql`lower(btrim(${customerCreditLimits.customerEmail})) = ${normalizedEmail}`,
              ),
            )
            .limit(1);

          const payload = {
            customerEmail: normalizedEmail,
            customerName: data.customerName?.trim() || null,
            currency,
            creditLimit: formatCentsToMoney(limitCents),
            warningThresholdPercent: data.warningThresholdPercent,
            creditHold: data.creditHold,
            holdReason: data.creditHold ? trimmedHoldReason : null,
            updatedByUserId: userId,
            updatedAt: new Date(),
          };

          if (existing) {
            await tx
              .update(customerCreditLimits)
              .set(payload)
              .where(eq(customerCreditLimits.id, existing.id));
            return { id: existing.id, creditHold: payload.creditHold };
          }

          const [inserted] = await tx
            .insert(customerCreditLimits)
            .values({
              companyId: data.companyId,
              ...payload,
            })
            .returning({
              id: customerCreditLimits.id,
              creditHold: customerCreditLimits.creditHold,
            });
          return inserted ?? null;
        });

        return success({
          saved: true,
          actionPerformed: data.action,
          limitId: result?.id ?? null,
          resultingCreditHold: result?.creditHold ?? data.creditHold,
        });
      }

      if (data.action === "set_credit_hold") {
        const trimmedHoldReason = data.holdReason?.trim() || null;
        if (!trimmedHoldReason) {
          return fail({
            message: t("limits.holdReasonRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const updatedId = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);
          const [existing] = await tx
            .select({ id: customerCreditLimits.id })
            .from(customerCreditLimits)
            .where(
              and(
                eq(customerCreditLimits.companyId, data.companyId),
                sql`lower(btrim(${customerCreditLimits.customerEmail})) = ${normalizedEmail}`,
              ),
            )
            .limit(1);

          if (!existing) {
            return null;
          }

          await tx
            .update(customerCreditLimits)
            .set({
              creditHold: true,
              holdReason: trimmedHoldReason,
              updatedByUserId: userId,
              updatedAt: new Date(),
            })
            .where(eq(customerCreditLimits.id, existing.id));
          return existing.id;
        });

        if (!updatedId) {
          return fail({
            message: t("limits.limitNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        return success({
          saved: true,
          actionPerformed: data.action,
          limitId: updatedId,
          resultingCreditHold: true,
        });
      }

      if (data.action === "release_credit_hold") {
        const releaseNote = data.holdReason?.trim() || null;
        const updatedId = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);
          const [existing] = await tx
            .select({ id: customerCreditLimits.id })
            .from(customerCreditLimits)
            .where(
              and(
                eq(customerCreditLimits.companyId, data.companyId),
                sql`lower(btrim(${customerCreditLimits.customerEmail})) = ${normalizedEmail}`,
              ),
            )
            .limit(1);

          if (!existing) {
            return null;
          }

          await tx
            .update(customerCreditLimits)
            .set({
              creditHold: false,
              holdReason: releaseNote,
              updatedByUserId: userId,
              updatedAt: new Date(),
            })
            .where(eq(customerCreditLimits.id, existing.id));
          return existing.id;
        });

        if (!updatedId) {
          return fail({
            message: t("limits.limitNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        return success({
          saved: true,
          actionPerformed: data.action,
          limitId: updatedId,
          resultingCreditHold: false,
        });
      }

      if (data.action === "delete_limit") {
        const deletedId = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);
          const [deleted] = await tx
            .delete(customerCreditLimits)
            .where(
              and(
                eq(customerCreditLimits.companyId, data.companyId),
                sql`lower(btrim(${customerCreditLimits.customerEmail})) = ${normalizedEmail}`,
              ),
            )
            .returning({ id: customerCreditLimits.id });
          return deleted?.id ?? null;
        });

        if (!deletedId) {
          return fail({
            message: t("limits.limitNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        return success({
          saved: true,
          actionPerformed: data.action,
          limitId: deletedId,
          resultingCreditHold: false,
        });
      }

      return fail({
        message: t("errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    } catch (error) {
      logger.error("Failed to mutate customer credit limit", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
