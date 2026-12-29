/**
 * Department write rules: parent and head in the same company, no cycles,
 * unique code, and the optional DEPARTMENT accounting dimension.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { db } from "next-vibe/database";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";

import { hrDepartments, hrEmployees } from "../../db";
import { scopedTranslation } from "../../i18n";
import type { HrReader } from "../../shared/access";

type HrWriter = Pick<typeof db, "select" | "insert">;

export async function validateDepartmentLinks(
  reader: HrReader,
  companyId: string,
  selfId: string | null,
  input: {
    code?: string | null;
    parentId?: string | null;
    managerEmployeeId?: string | null;
  },
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  const { t } = scopedTranslation.scopedT(locale);
  if (input.parentId) {
    if (input.parentId === selfId) {
      return fail({
        message: t("errors.departmentCycle"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    let cursor: string | null = input.parentId;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      const [row] = await reader
        .select({ id: hrDepartments.id, parentId: hrDepartments.parentId })
        .from(hrDepartments)
        .where(
          and(
            eq(hrDepartments.id, cursor),
            eq(hrDepartments.companyId, companyId),
          ),
        )
        .limit(1);
      if (!row) {
        return fail({
          message: t("errors.unknownDepartment"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (selfId && row.parentId === selfId) {
        return fail({
          message: t("errors.departmentCycle"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      cursor = row.parentId;
    }
  }
  if (input.managerEmployeeId) {
    const [manager] = await reader
      .select({ id: hrEmployees.id })
      .from(hrEmployees)
      .where(
        and(
          eq(hrEmployees.id, input.managerEmployeeId),
          eq(hrEmployees.companyId, companyId),
        ),
      )
      .limit(1);
    if (!manager) {
      return fail({
        message: t("errors.unknownManager"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }
  if (input.code) {
    const [taken] = await reader
      .select({ name: hrDepartments.name })
      .from(hrDepartments)
      .where(
        and(
          eq(hrDepartments.companyId, companyId),
          eq(hrDepartments.code, input.code),
          selfId ? ne(hrDepartments.id, selfId) : undefined,
        ),
      )
      .limit(1);
    if (taken) {
      return fail({
        message: t("errors.duplicateCode", { code: input.code }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
  }
  return success(true);
}

/** Dimension code from the department code, or from its name. */
function dimensionCode(name: string, code: string | null): string {
  const base = (code ?? name)
    .normalize("NFKD")
    .replaceAll(/[^A-Za-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .toUpperCase()
    .slice(0, 64);
  return base || "DEPARTMENT";
}

/**
 * The DEPARTMENT dimension for this department: an existing one with the same
 * code is reused, otherwise one is created. Expenses and costs can then be
 * reported per department.
 */
export async function ensureDepartmentDimension(
  writer: HrWriter,
  companyId: string,
  name: string,
  code: string | null,
  userId: string,
): Promise<string | null> {
  const dimension = dimensionCode(name, code);
  const [existing] = await writer
    .select({ id: accountingDimensions.id })
    .from(accountingDimensions)
    .where(
      and(
        eq(accountingDimensions.companyId, companyId),
        eq(accountingDimensions.dimensionType, "DEPARTMENT"),
        eq(accountingDimensions.code, dimension),
      ),
    )
    .limit(1);
  if (existing) {
    return existing.id;
  }
  const [created] = await writer
    .insert(accountingDimensions)
    .values({
      companyId,
      dimensionType: "DEPARTMENT",
      code: dimension,
      name,
      createdByUserId: userId,
    })
    .returning({ id: accountingDimensions.id });
  return created?.id ?? null;
}

export const departmentSummaryColumns = {
  id: hrDepartments.id,
  companyId: hrDepartments.companyId,
  name: hrDepartments.name,
  code: hrDepartments.code,
  dimensionId: hrDepartments.dimensionId,
  isActive: hrDepartments.isActive,
};
