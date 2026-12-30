import "server-only";

import {
  and,
  eq,
  exists,
  gt,
  ilike,
  inArray,
  isNull,
  or,
  type SQL,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "next-vibe/database";

import type { CompanyMember } from "@/companies/db";
import { documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";

import { type ExpenseReport, expenseReports } from "../db";
import { ExpenseReportStatus } from "../enum";
import { isOwnOrManagedReport, seesAllReports } from "./access";

interface RepaymentFilters {
  employeeId?: string;
  search?: string;
  status?: ExpenseReport["status"];
}

/** Applies the open repayments view to a query joined to the report's employee. */
export function openRepaymentReportWhere(
  member: Pick<CompanyMember, "companyId" | "role" | "userId">,
  { employeeId, search, status }: RepaymentFilters,
): SQL | undefined {
  const pattern = search ? documentSearchPattern(search) : undefined;
  const manager = alias(hrEmployees, "repayment_manager");
  const managerInCompany = exists(
    db
      .select({ id: manager.id })
      .from(manager)
      .where(
        and(
          eq(manager.id, hrEmployees.managerId),
          eq(manager.companyId, member.companyId),
        ),
      ),
  );
  return and(
    eq(expenseReports.companyId, member.companyId),
    eq(hrEmployees.companyId, member.companyId),
    seesAllReports(member.role)
      ? undefined
      : and(
          isOwnOrManagedReport(
            expenseReports.id,
            member.companyId,
            member.userId,
          ),
          or(eq(hrEmployees.userId, member.userId), managerInCompany),
        ),
    inArray(expenseReports.status, [
      ExpenseReportStatus.APPROVED,
      ExpenseReportStatus.POSTED,
    ]),
    isNull(expenseReports.paidAt),
    gt(expenseReports.reimbursableTotal, "0"),
    status ? eq(expenseReports.status, status) : undefined,
    employeeId ? eq(expenseReports.employeeId, employeeId) : undefined,
    pattern
      ? or(
          ilike(expenseReports.reportNumber, pattern),
          ilike(expenseReports.title, pattern),
          ilike(hrEmployees.name, pattern),
        )
      : undefined,
  );
}
