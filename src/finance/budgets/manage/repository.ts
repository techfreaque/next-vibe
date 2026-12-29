import "server-only";

import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import {
  haveCompanyAccounts,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { findLedgerReportCompany } from "@/chart-of-accounts/shared/report-currency";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { financeBudgetLines, financeBudgets } from "../db";
import { scopedTranslation } from "../i18n";
import { loadPlanAccounts } from "../ledger";
import { amountToCents, centsToMajor, resolveAccountKind } from "../model";
import type {
  BudgetsListRequest,
  BudgetsListResponse,
  BudgetsSaveRequest,
  BudgetsSaveResponse,
} from "./definition";

const WRITE_ROLES: ReadonlySet<string> = new Set([
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
]);

type BudgetLineOut = BudgetsListResponse["selectedBudgetLines"][number];
type BudgetSummaryOut = NonNullable<BudgetsSaveResponse["budget"]>;

async function loadBudgetLines(
  tx: Pick<typeof db, "select">,
  companyId: string,
  budgetId: string,
): Promise<BudgetLineOut[]> {
  const rows = await tx
    .select({
      id: financeBudgetLines.id,
      budgetId: financeBudgetLines.budgetId,
      accountId: financeBudgetLines.accountId,
      accountCode: accountNodes.code,
      accountName: accountNodes.name,
      accountType: accountNodes.type,
      month: financeBudgetLines.month,
      budgetAmount: financeBudgetLines.budgetAmount,
      note: financeBudgetLines.note,
    })
    .from(financeBudgetLines)
    .innerJoin(accountNodes, eq(financeBudgetLines.accountId, accountNodes.id))
    .where(
      and(
        eq(financeBudgetLines.companyId, companyId),
        eq(financeBudgetLines.budgetId, budgetId),
      ),
    )
    .orderBy(asc(accountNodes.code), asc(financeBudgetLines.month));

  return rows.map((row) => ({
    id: row.id,
    budgetId: row.budgetId,
    accountId: row.accountId,
    accountCode: row.accountCode,
    accountName: row.accountName,
    accountType: resolveAccountKind(row.accountType),
    month: row.month,
    budgetAmount: row.budgetAmount,
    note: row.note,
  }));
}

function summarizeBudget(
  header: {
    id: string;
    companyId: string;
    name: string;
    fiscalYear: number;
    currency: string;
    status: BudgetSummaryOut["status"];
    dimensionId: string | null;
    dimensionCode: string | null;
    dimensionName: string | null;
    createdAt: Date;
    updatedAt: Date;
  },
  lines: readonly BudgetLineOut[],
): BudgetSummaryOut {
  let revCents = 0;
  let expCents = 0;
  for (const line of lines) {
    const cents = amountToCents(line.budgetAmount);
    if (line.accountType === "REVENUE") {
      revCents += cents;
    } else {
      expCents += cents;
    }
  }
  return {
    id: header.id,
    companyId: header.companyId,
    name: header.name,
    fiscalYear: header.fiscalYear,
    currency: header.currency,
    status: header.status,
    dimensionId: header.dimensionId,
    dimensionCode: header.dimensionCode,
    dimensionName: header.dimensionName,
    totalRevenueBudget: centsToMajor(revCents),
    totalExpenseBudget: centsToMajor(expCents),
    lineCount: lines.length,
    createdAt: header.createdAt.toISOString(),
    updatedAt: header.updatedAt.toISOString(),
  };
}

async function validateDimension(
  tx: LedgerTransaction,
  companyId: string,
  dimensionId: string,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): Promise<ResponseType<{ id: string; code: string; name: string }>> {
  const [dim] = await tx
    .select({
      id: accountingDimensions.id,
      companyId: accountingDimensions.companyId,
      code: accountingDimensions.code,
      name: accountingDimensions.name,
      isActive: accountingDimensions.isActive,
    })
    .from(accountingDimensions)
    .where(eq(accountingDimensions.id, dimensionId))
    .limit(1);
  if (!dim) {
    return fail({
      message: t("validation.dimensionNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  if (dim.companyId !== companyId) {
    return fail({
      message: t("validation.foreignResource"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  if (!dim.isActive) {
    return fail({
      message: t("validation.dimensionInactive"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  return success({ id: dim.id, code: dim.code, name: dim.name });
}

async function upsertBudgetLines(
  tx: LedgerTransaction,
  companyId: string,
  budgetId: string,
  lines: NonNullable<BudgetsSaveRequest["lines"]>,
  replaceAll: boolean,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): Promise<ResponseType<BudgetLineOut[]>> {
  const seen = new Set<string>();
  const accountIds: string[] = [];
  for (const line of lines) {
    const key = `${line.accountId}:${line.month}`;
    if (seen.has(key)) {
      return fail({
        message: t("validation.duplicateAccountMonth"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    seen.add(key);
    accountIds.push(line.accountId);
  }

  if (accountIds.length > 0) {
    const accountsOk = await haveCompanyAccounts(tx, companyId, accountIds);
    if (!accountsOk) {
      return fail({
        message: t("validation.invalidAccount"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }

  if (replaceAll) {
    await tx
      .delete(financeBudgetLines)
      .where(
        and(
          eq(financeBudgetLines.companyId, companyId),
          eq(financeBudgetLines.budgetId, budgetId),
        ),
      );
  }

  if (lines.length > 0) {
    await tx
      .insert(financeBudgetLines)
      .values(
        lines.map((line) => ({
          budgetId,
          companyId,
          accountId: line.accountId,
          month: line.month,
          budgetAmount: centsToMajor(amountToCents(line.budgetAmount)),
          note: line.note?.trim() || null,
        })),
      )
      .onConflictDoUpdate({
        target: [
          financeBudgetLines.budgetId,
          financeBudgetLines.accountId,
          financeBudgetLines.month,
        ],
        set: {
          budgetAmount: sql`excluded.budget_amount`,
          note: sql`excluded.note`,
        },
      });
  }

  const saved = await loadBudgetLines(tx, companyId, budgetId);
  return success(saved);
}

export class BudgetsManageRepository {
  static async setStatus(
    status: "ACTIVE" | "ARCHIVED",
    budgetId: string,
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ status: "ACTIVE" | "ARCHIVED" }>> {
    const result = await BudgetsManageRepository.save(
      { action: "SET_STATUS", status, budgetId, companyId },
      userId,
      logger,
      locale,
    );
    return result.success ? success({ status }) : result;
  }

  static async list(
    data: BudgetsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BudgetsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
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
    }

    try {
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const memberResult = await CompanyAuthRepository.requireMember(
        userId,
        company.id,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!memberResult.success) {
        return memberResult;
      }

      const conditions = [eq(financeBudgets.companyId, company.id)];
      if (data.fiscalYear !== undefined) {
        conditions.push(eq(financeBudgets.fiscalYear, data.fiscalYear));
      }
      if (data.status) {
        conditions.push(eq(financeBudgets.status, data.status));
      }

      const headerRows = await db
        .select({
          id: financeBudgets.id,
          companyId: financeBudgets.companyId,
          name: financeBudgets.name,
          fiscalYear: financeBudgets.fiscalYear,
          currency: financeBudgets.currency,
          status: financeBudgets.status,
          dimensionId: financeBudgets.dimensionId,
          dimensionCode: accountingDimensions.code,
          dimensionName: accountingDimensions.name,
          createdAt: financeBudgets.createdAt,
          updatedAt: financeBudgets.updatedAt,
        })
        .from(financeBudgets)
        .leftJoin(
          accountingDimensions,
          eq(financeBudgets.dimensionId, accountingDimensions.id),
        )
        .where(and(...conditions))
        .orderBy(
          desc(financeBudgets.fiscalYear),
          desc(financeBudgets.createdAt),
        );

      const budgetIds = headerRows.map((row) => row.id);
      const allLines =
        budgetIds.length === 0
          ? []
          : await db
              .select({
                id: financeBudgetLines.id,
                budgetId: financeBudgetLines.budgetId,
                accountId: financeBudgetLines.accountId,
                accountCode: accountNodes.code,
                accountName: accountNodes.name,
                accountType: accountNodes.type,
                month: financeBudgetLines.month,
                budgetAmount: financeBudgetLines.budgetAmount,
                note: financeBudgetLines.note,
              })
              .from(financeBudgetLines)
              .innerJoin(
                accountNodes,
                eq(financeBudgetLines.accountId, accountNodes.id),
              )
              .where(
                and(
                  eq(financeBudgetLines.companyId, company.id),
                  inArray(financeBudgetLines.budgetId, budgetIds),
                ),
              )
              .orderBy(asc(accountNodes.code), asc(financeBudgetLines.month));

      const linesByBudget = new Map<string, BudgetLineOut[]>();
      for (const row of allLines) {
        const line: BudgetLineOut = {
          id: row.id,
          budgetId: row.budgetId,
          accountId: row.accountId,
          accountCode: row.accountCode,
          accountName: row.accountName,
          accountType: resolveAccountKind(row.accountType),
          month: row.month,
          budgetAmount: row.budgetAmount,
          note: row.note,
        };
        const bucket = linesByBudget.get(row.budgetId);
        if (bucket) {
          bucket.push(line);
        } else {
          linesByBudget.set(row.budgetId, [line]);
        }
      }

      const canWrite = WRITE_ROLES.has(memberResult.data.role);
      const budgets = headerRows.map((header) => {
        const budget = summarizeBudget(
          header,
          linesByBudget.get(header.id) ?? [],
        );
        return {
          ...budget,
          revenueAmount: budget.totalRevenueBudget.toFixed(2),
          expenseAmount: budget.totalExpenseBudget.toFixed(2),
          writableStatus: canWrite ? budget.status : null,
          canWrite,
        };
      });

      const selectedId = data.budgetId ?? budgets[0]?.id;
      const selectedBudgetLines = selectedId
        ? (linesByBudget.get(selectedId) ?? [])
        : [];

      const planCurrency = company.currency ?? "EUR";
      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        planCurrency,
        planAccounts:
          data.planYear === undefined
            ? []
            : await loadPlanAccounts(company.id, data.planYear, planCurrency),
        canWrite,
        budgets,
        selectedBudgetLines,
      });
    } catch (error) {
      logger.error("Error listing finance budgets", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async save(
    data: BudgetsSaveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BudgetsSaveResponse>> {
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

    try {
      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        if (!company) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const now = new Date();

        if (data.action === "CREATE_BUDGET") {
          if (!data.name || data.fiscalYear === undefined) {
            return fail({
              message: t("validation.missingRequiredFields"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const currency = (data.currency ?? company.currency ?? "EUR")
            .trim()
            .toUpperCase();
          if (!/^[A-Z]{3}$/u.test(currency)) {
            return fail({
              message: t("validation.invalidCurrency"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          let dimensionMeta: { id: string; code: string; name: string } | null =
            null;
          if (data.dimensionId) {
            const dimCheck = await validateDimension(
              tx,
              data.companyId,
              data.dimensionId,
              t,
            );
            if (!dimCheck.success) {
              return dimCheck;
            }
            dimensionMeta = dimCheck.data;
          }

          const [created] = await tx
            .insert(financeBudgets)
            .values({
              companyId: data.companyId,
              name: data.name.trim(),
              fiscalYear: data.fiscalYear,
              currency,
              status: data.status ?? "DRAFT",
              dimensionId: dimensionMeta?.id ?? null,
              createdByUserId: userId,
              createdAt: now,
              updatedAt: now,
            })
            .returning();

          if (!created) {
            return fail({
              message: t("errors.server.title"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          let savedLines: BudgetLineOut[] = [];
          if (data.lines && data.lines.length > 0) {
            const linesResult = await upsertBudgetLines(
              tx,
              data.companyId,
              created.id,
              data.lines,
              false,
              t,
            );
            if (!linesResult.success) {
              return linesResult;
            }
            savedLines = linesResult.data;
          }

          return success({
            scopeCompanyId: data.companyId,
            actionOut: data.action,
            budget: summarizeBudget(
              {
                ...created,
                dimensionCode: dimensionMeta?.code ?? null,
                dimensionName: dimensionMeta?.name ?? null,
              },
              savedLines,
            ),
            savedLines,
          });
        }

        // Remaining actions operate on an existing budget
        if (!data.budgetId) {
          return fail({
            message: t("validation.missingRequiredFields"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const [existing] = await tx
          .select()
          .from(financeBudgets)
          .where(eq(financeBudgets.id, data.budgetId))
          .limit(1);

        if (!existing) {
          return fail({
            message: t("validation.budgetNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (existing.companyId !== data.companyId) {
          return fail({
            message: t("validation.foreignResource"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        if (data.action === "UPSERT_LINES") {
          const linesResult = await upsertBudgetLines(
            tx,
            data.companyId,
            existing.id,
            data.lines ?? [],
            data.replaceAll ?? false,
            t,
          );
          if (!linesResult.success) {
            return linesResult;
          }

          const [updated] = await tx
            .update(financeBudgets)
            .set({ updatedAt: now })
            .where(eq(financeBudgets.id, existing.id))
            .returning();

          const dimRow = existing.dimensionId
            ? (
                await tx
                  .select({
                    code: accountingDimensions.code,
                    name: accountingDimensions.name,
                  })
                  .from(accountingDimensions)
                  .where(eq(accountingDimensions.id, existing.dimensionId))
                  .limit(1)
              )[0]
            : undefined;

          return success({
            scopeCompanyId: data.companyId,
            actionOut: data.action,
            budget: summarizeBudget(
              {
                ...(updated ?? existing),
                dimensionCode: dimRow?.code ?? null,
                dimensionName: dimRow?.name ?? null,
              },
              linesResult.data,
            ),
            savedLines: linesResult.data,
          });
        }

        if (data.action === "SET_STATUS") {
          if (!data.status) {
            return fail({
              message: t("validation.missingRequiredFields"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const [updated] = await tx
            .update(financeBudgets)
            .set({ status: data.status, updatedAt: now })
            .where(
              and(
                eq(financeBudgets.id, existing.id),
                eq(financeBudgets.companyId, data.companyId),
              ),
            )
            .returning();

          const dimRow = existing.dimensionId
            ? (
                await tx
                  .select({
                    code: accountingDimensions.code,
                    name: accountingDimensions.name,
                  })
                  .from(accountingDimensions)
                  .where(eq(accountingDimensions.id, existing.dimensionId))
                  .limit(1)
              )[0]
            : undefined;
          const savedLines = await loadBudgetLines(
            tx,
            data.companyId,
            existing.id,
          );

          return success({
            scopeCompanyId: data.companyId,
            actionOut: data.action,
            budget: summarizeBudget(
              {
                ...(updated ?? existing),
                dimensionCode: dimRow?.code ?? null,
                dimensionName: dimRow?.name ?? null,
              },
              savedLines,
            ),
            savedLines,
          });
        }

        // UPDATE_BUDGET
        let nextDimensionId = existing.dimensionId;
        let dimensionCode: string | null = null;
        let dimensionName: string | null = null;
        if (data.dimensionId !== undefined) {
          if (data.dimensionId === null) {
            nextDimensionId = null;
          } else {
            const dimCheck = await validateDimension(
              tx,
              data.companyId,
              data.dimensionId,
              t,
            );
            if (!dimCheck.success) {
              return dimCheck;
            }
            nextDimensionId = dimCheck.data.id;
            dimensionCode = dimCheck.data.code;
            dimensionName = dimCheck.data.name;
          }
        } else if (existing.dimensionId) {
          const [dimRow] = await tx
            .select({
              code: accountingDimensions.code,
              name: accountingDimensions.name,
            })
            .from(accountingDimensions)
            .where(eq(accountingDimensions.id, existing.dimensionId))
            .limit(1);
          dimensionCode = dimRow?.code ?? null;
          dimensionName = dimRow?.name ?? null;
        }

        const nextCurrency = data.currency
          ? data.currency.trim().toUpperCase()
          : existing.currency;
        if (!/^[A-Z]{3}$/u.test(nextCurrency)) {
          return fail({
            message: t("validation.invalidCurrency"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const [updated] = await tx
          .update(financeBudgets)
          .set({
            name: data.name?.trim() ?? existing.name,
            fiscalYear: data.fiscalYear ?? existing.fiscalYear,
            currency: nextCurrency,
            status: data.status ?? existing.status,
            dimensionId: nextDimensionId,
            updatedAt: now,
          })
          .where(
            and(
              eq(financeBudgets.id, existing.id),
              eq(financeBudgets.companyId, data.companyId),
            ),
          )
          .returning();

        let savedLines: BudgetLineOut[];
        if (data.lines) {
          const linesResult = await upsertBudgetLines(
            tx,
            data.companyId,
            existing.id,
            data.lines,
            data.replaceAll ?? false,
            t,
          );
          if (!linesResult.success) {
            return linesResult;
          }
          savedLines = linesResult.data;
        } else {
          savedLines = await loadBudgetLines(tx, data.companyId, existing.id);
        }

        return success({
          scopeCompanyId: data.companyId,
          actionOut: data.action,
          budget: summarizeBudget(
            {
              ...(updated ?? existing),
              dimensionCode,
              dimensionName,
            },
            savedLines,
          ),
          savedLines,
        });
      });
    } catch (error) {
      logger.error("Error saving finance budget", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
