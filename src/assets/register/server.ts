import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { hrDepartments, hrEmployees } from "@/hr/db";

import { fixedAssets } from "../db";
import { fixedAssetAssignments, fixedAssetTransfers } from "./db";
import { AssetTransferSource } from "./enum";
import { scopedTranslation } from "./i18n";

export type RegisterTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
type Client = Pick<typeof db, "select">;

export interface RegisterCompany {
  id: string;
  country: string | null;
  currency: string;
  role: string;
  canManage: boolean;
}

export function canManageRegister(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

/** Active membership with at least `minimumRole`, plus the company facts the register needs. */
export async function registerCompany(
  userId: string,
  companyId: string,
  minimumRole: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole],
  logger: EndpointLogger,
  locale: CountryLanguage,
  client: Client = db,
): Promise<ResponseType<RegisterCompany>> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
    client,
  );
  if (!member.success) {
    return member;
  }
  const [company] = await client
    .select({
      id: companies.id,
      country: companies.country,
      currency: companies.currency,
    })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)))
    .limit(1);
  if (!company) {
    const { t } = scopedTranslation.scopedT(locale);
    return fail({
      message: t("errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({
    id: company.id,
    country: company.country,
    currency: (company.currency ?? "EUR").toUpperCase(),
    role: member.data.role,
    canManage: canManageRegister(member.data.role),
  });
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export interface TransferInput {
  companyId: string;
  assetId: string;
  transferDate: string;
  source: (typeof AssetTransferSource)[keyof typeof AssetTransferSource];
  /** Undefined keeps the current value. */
  toLocation?: string;
  toResponsible?: string;
  /** Undefined keeps the current department; null clears it. */
  toDepartmentId?: string | null;
  toEmployeeId?: string | null;
  reason: string;
  countId?: string | null;
  userId: string;
}

export interface TransferApplied {
  transferId: string;
  revision: number;
}

/**
 * Moves an asset to a new location, responsible person, department or
 * custodian and appends the history row, in the caller's transaction.
 * The caller has locked the asset row and checked its state.
 */
export async function applyAssetTransfer(
  tx: RegisterTransaction,
  asset: {
    id: string;
    location: string;
    responsiblePerson: string;
    revision: number;
  },
  input: TransferInput,
): Promise<TransferApplied> {
  const [assignment] = await tx
    .select({
      departmentId: fixedAssetAssignments.departmentId,
      custodianEmployeeId: fixedAssetAssignments.custodianEmployeeId,
    })
    .from(fixedAssetAssignments)
    .where(eq(fixedAssetAssignments.assetId, asset.id))
    .limit(1);
  const fromDepartmentId = assignment?.departmentId ?? null;
  const fromEmployeeId = assignment?.custodianEmployeeId ?? null;
  const toDepartmentId =
    input.toDepartmentId === undefined
      ? fromDepartmentId
      : input.toDepartmentId;
  const toEmployeeId =
    input.toEmployeeId === undefined ? fromEmployeeId : input.toEmployeeId;
  const toLocation = input.toLocation ?? asset.location;
  const toResponsible = input.toResponsible ?? asset.responsiblePerson;
  const revision = asset.revision + 1;

  await tx
    .update(fixedAssets)
    .set({
      location: toLocation,
      responsiblePerson: toResponsible,
      revision,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(fixedAssets.id, asset.id),
        eq(fixedAssets.companyId, input.companyId),
      ),
    );
  await tx
    .insert(fixedAssetAssignments)
    .values({
      assetId: asset.id,
      companyId: input.companyId,
      departmentId: toDepartmentId,
      custodianEmployeeId: toEmployeeId,
    })
    .onConflictDoUpdate({
      target: fixedAssetAssignments.assetId,
      set: {
        departmentId: toDepartmentId,
        custodianEmployeeId: toEmployeeId,
        updatedAt: new Date(),
      },
    });
  const [row] = await tx
    .insert(fixedAssetTransfers)
    .values({
      companyId: input.companyId,
      assetId: asset.id,
      transferDate: input.transferDate,
      source: input.source,
      fromLocation: asset.location,
      toLocation,
      fromResponsible: asset.responsiblePerson,
      toResponsible,
      fromDepartmentId,
      toDepartmentId,
      fromEmployeeId,
      toEmployeeId,
      reason: input.reason,
      countId: input.countId ?? null,
      createdByUserId: input.userId,
    })
    .returning({ id: fixedAssetTransfers.id });
  return { transferId: row?.id ?? "", revision };
}

/** Latest transfer date of an asset, or null. */
export async function latestTransferDate(
  client: Client,
  companyId: string,
  assetId: string,
): Promise<string | null> {
  const [row] = await client
    .select({ transferDate: fixedAssetTransfers.transferDate })
    .from(fixedAssetTransfers)
    .where(
      and(
        eq(fixedAssetTransfers.companyId, companyId),
        eq(fixedAssetTransfers.assetId, assetId),
      ),
    )
    .orderBy(desc(fixedAssetTransfers.transferDate))
    .limit(1);
  return row?.transferDate ?? null;
}

/**
 * History row for a location or responsible-person change made by editing
 * the asset card, so the transfer history stays complete.
 */
export async function recordAssignmentEdit(
  tx: RegisterTransaction,
  input: {
    companyId: string;
    assetId: string;
    fromLocation: string;
    toLocation: string;
    fromResponsible: string;
    toResponsible: string;
    userId: string;
  },
): Promise<void> {
  if (
    input.fromLocation === input.toLocation &&
    input.fromResponsible === input.toResponsible
  ) {
    return;
  }
  const [assignment] = await tx
    .select({
      departmentId: fixedAssetAssignments.departmentId,
      custodianEmployeeId: fixedAssetAssignments.custodianEmployeeId,
    })
    .from(fixedAssetAssignments)
    .where(eq(fixedAssetAssignments.assetId, input.assetId))
    .limit(1);
  await tx.insert(fixedAssetTransfers).values({
    companyId: input.companyId,
    assetId: input.assetId,
    transferDate: todayIso(),
    source: AssetTransferSource.EDIT,
    fromLocation: input.fromLocation,
    toLocation: input.toLocation,
    fromResponsible: input.fromResponsible,
    toResponsible: input.toResponsible,
    fromDepartmentId: assignment?.departmentId ?? null,
    toDepartmentId: assignment?.departmentId ?? null,
    fromEmployeeId: assignment?.custodianEmployeeId ?? null,
    toEmployeeId: assignment?.custodianEmployeeId ?? null,
    // Stable id, not text: the source column says it was a card edit.
    reason: "edit",
    createdByUserId: input.userId,
  });
}

/** Active department of the company, or null. */
export async function findDepartment(
  client: Client,
  companyId: string,
  departmentId: string,
): Promise<{ id: string; name: string } | null> {
  const [row] = await client
    .select({ id: hrDepartments.id, name: hrDepartments.name })
    .from(hrDepartments)
    .where(
      and(
        eq(hrDepartments.id, departmentId),
        eq(hrDepartments.companyId, companyId),
        eq(hrDepartments.isActive, true),
      ),
    )
    .limit(1);
  return row ?? null;
}

/** Active employee of the company, or null. */
export async function findEmployee(
  client: Client,
  companyId: string,
  employeeId: string,
): Promise<{ id: string; name: string } | null> {
  const [row] = await client
    .select({ id: hrEmployees.id, name: hrEmployees.name })
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.id, employeeId),
        eq(hrEmployees.companyId, companyId),
        eq(hrEmployees.isActive, true),
      ),
    )
    .limit(1);
  return row ?? null;
}
