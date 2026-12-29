/**
 * Project write rules shared by create and update: customer and manager of
 * the same company, unique code, date order, and the optional PROJECT
 * accounting dimension. The customer is a contact partner or, for the company
 * that sells the platform, a picked user account resolved to its one linked
 * contact record (customer = user, never a copied customer row).
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type {
  CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { db } from "next-vibe/database";

import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import { customerPartnerIdFor } from "@/contacts/partner/shared/document-customer";

import { projects } from "../../db";
import type { ProjectBillingModeDB, ProjectStatusDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  cleanOptional,
  companyEmployee,
  optionalNumber,
  projectsConflict,
  projectsInvalid,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";

type Writer = Pick<typeof db, "select" | "insert">;
/** Transaction handle that may link a picked user account to a contact. */
type ProjectValuesWriter = Pick<
  typeof db,
  "select" | "selectDistinct" | "insert" | "update"
>;

export interface ProjectInput {
  name?: string;
  code?: string;
  partnerId?: string | null;
  managerEmployeeId?: string | null;
  billingMode?: (typeof ProjectBillingModeDB)[number];
  hourlyRate?: number | null;
  currency?: (typeof CurrenciesArr)[number];
  fixedPrice?: number | null;
  budgetHours?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
  description?: string;
  status?: (typeof ProjectStatusDB)[number];
}

export interface ProjectValues {
  name?: string;
  code?: string | null;
  partnerId?: string | null;
  managerEmployeeId?: string | null;
  billingMode?: (typeof ProjectBillingModeDB)[number];
  hourlyRate?: string | null;
  currency?: (typeof CurrenciesArr)[number];
  fixedPrice?: string | null;
  budgetHours?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
  status?: (typeof ProjectStatusDB)[number];
}

function optionalDay(
  value: Date | null | undefined,
): string | null | undefined {
  return value === undefined
    ? undefined
    : value === null
      ? null
      : isoDay(value);
}

/**
 * Validate the input against the company and turn it into column values.
 * `current` is the stored project on update (null on create).
 */
export async function prepareProjectValues(
  reader: ProjectValuesWriter,
  companyId: string,
  current: {
    id: string;
    startDate: string | null;
    endDate: string | null;
  } | null,
  input: ProjectInput,
  locale: CountryLanguage,
): Promise<ResponseType<ProjectValues>> {
  const { t } = scopedTranslation.scopedT(locale);
  const values: ProjectValues = {
    name: input.name === undefined ? undefined : input.name.trim(),
    code: cleanOptional(input.code),
    partnerId: input.partnerId,
    managerEmployeeId: input.managerEmployeeId,
    billingMode: input.billingMode,
    hourlyRate: optionalNumber(input.hourlyRate),
    currency: input.currency,
    fixedPrice: optionalNumber(input.fixedPrice),
    budgetHours: optionalNumber(input.budgetHours),
    startDate: optionalDay(input.startDate),
    endDate: optionalDay(input.endDate),
    description: cleanOptional(input.description),
    status: input.status,
  };
  if (values.name === "") {
    return projectsInvalid(t("errors.nameRequired"));
  }
  const start =
    values.startDate === undefined ? current?.startDate : values.startDate;
  const end = values.endDate === undefined ? current?.endDate : values.endDate;
  if (start && end && end < start) {
    return projectsInvalid(t("errors.invalidDates"));
  }
  if (values.partnerId) {
    // A picked platform account resolves to its linked contact record.
    const partnerId = await customerPartnerIdFor(
      reader,
      companyId,
      values.partnerId,
    );
    if (!partnerId) {
      return projectsInvalid(t("errors.unknownPartner"));
    }
    values.partnerId = partnerId;
  }
  if (values.managerEmployeeId) {
    const manager = await companyEmployee(
      reader,
      companyId,
      values.managerEmployeeId,
    );
    if (!manager) {
      return projectsInvalid(t("errors.unknownEmployee"));
    }
  }
  if (values.code) {
    const [taken] = await reader
      .select({ name: projects.name })
      .from(projects)
      .where(
        and(
          eq(projects.companyId, companyId),
          eq(projects.code, values.code),
          current ? ne(projects.id, current.id) : undefined,
        ),
      )
      .limit(1);
    if (taken) {
      return projectsConflict(
        t("errors.duplicateCode", { code: values.code, name: taken.name }),
      );
    }
  }
  return success(values);
}

/** Dimension code from the project code, or from its name. */
function dimensionCode(name: string, code: string | null): string {
  const base = (code ?? name)
    .normalize("NFKD")
    .replaceAll(/[^A-Za-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .toUpperCase()
    .slice(0, 64);
  return base || "PROJECT";
}

/**
 * The PROJECT dimension for this project: an existing one with the same code
 * is reused, otherwise one is created, so revenue and costs can be reported
 * per project.
 */
export async function ensureProjectDimension(
  writer: Writer,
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
        eq(accountingDimensions.dimensionType, "PROJECT"),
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
      dimensionType: "PROJECT",
      code: dimension,
      name,
      createdByUserId: userId,
    })
    .returning({ id: accountingDimensions.id });
  return created?.id ?? null;
}

export const projectSummaryColumns = {
  id: projects.id,
  companyId: projects.companyId,
  name: projects.name,
  code: projects.code,
  status: projects.status,
  dimensionId: projects.dimensionId,
};
