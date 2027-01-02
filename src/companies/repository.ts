/**
 * Companies Shared Repository
 * Shared authorization helpers for company-scoped operations
 */

import { and, asc, count, eq, getTableColumns } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMember } from "./db";
import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "./db";
import type { CompanyTypeDB } from "./enum";
import { CompanyMemberRole } from "./enum";
import { scopedTranslation } from "./i18n";

export class CompanyAuthRepository {
  private static readonly roleOrder: Record<CompanyMember["role"], number> = {
    [CompanyMemberRole.OWNER]: 5,
    [CompanyMemberRole.ADMIN]: 4,
    [CompanyMemberRole.ACCOUNTANT]: 3,
    [CompanyMemberRole.MEMBER]: 2,
    [CompanyMemberRole.VIEWER]: 1,
    [CompanyMemberRole.BOOKS_VIEWER]: 0,
  };

  /**
   * Verify the caller is an active member of an active company.
   * Optionally enforce a minimum role.
   */
  static async requireMember(
    userId: string,
    companyId: string,
    minimumRole: CompanyMember["role"] | null,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    client: Pick<typeof db, "select"> = db,
  ): Promise<ResponseType<CompanyMember>> {
    return this.requireMembership(
      userId,
      companyId,
      minimumRole,
      logger,
      locale,
      client,
      "operations",
    );
  }

  static async requireBooksReader(
    userId: string,
    companyId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CompanyMember>> {
    return this.requireMembership(
      userId,
      companyId,
      null,
      logger,
      locale,
      db,
      "books",
    );
  }

  private static async requireMembership(
    userId: string,
    companyId: string,
    minimumRole: CompanyMember["role"] | null,
    logger: EndpointLogger,
    locale: CountryLanguage,
    client: Pick<typeof db, "select">,
    area: "operations" | "books",
  ): Promise<ResponseType<CompanyMember>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [member] = await client
        .select(getTableColumns(companyMembers))
        .from(companyMembers)
        .innerJoin(companies, eq(companies.id, companyMembers.companyId))
        .where(
          and(
            eq(companyMembers.userId, userId),
            eq(companyMembers.companyId, companyId),
            area === "books"
              ? eq(companyMembers.isActive, true)
              : activeCompanyOperationsMembership(),
            eq(companies.isActive, true),
          ),
        )
        .limit(1);

      if (
        !member ||
        !Object.hasOwn(this.roleOrder, member.role) ||
        (minimumRole !== null &&
          (!Object.hasOwn(this.roleOrder, minimumRole) ||
            this.roleOrder[member.role] < this.roleOrder[minimumRole]))
      ) {
        // "Access denied" left a model guessing on (prod vcLo1lGm).
        return withRouteFailureSource(
          fail({
            message: t("auth.errors.noAccess.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
          "handler-result",
          "company-access-refused",
          { member: Boolean(member) },
        );
      }

      return success(member);
    } catch (error) {
      logger.error("Error verifying company membership", parseError(error));
      return fail({
        message: t("auth.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Owners and admins set layouts and defaults for everybody in the company. */
  static async managesCompany(
    userId: string,
    companyId: string | null | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<boolean> {
    return companyId
      ? (
          await this.requireMember(
            userId,
            companyId,
            CompanyMemberRole.ADMIN,
            logger,
            locale,
          )
        ).success
      : false;
  }

  /**
   * The company a screen shows: the chosen one, or the caller's first by name.
   * Null without any company.
   */
  static async openCompany(
    userId: string,
    companyId: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CompanyMember | null>> {
    return this.openMembership(userId, companyId, logger, locale, "operations");
  }

  static async openBooksCompany(
    userId: string,
    companyId: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CompanyMember | null>> {
    return this.openMembership(userId, companyId, logger, locale, "books");
  }

  private static async openMembership(
    userId: string,
    companyId: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
    area: "operations" | "books",
  ): Promise<ResponseType<CompanyMember | null>> {
    if (companyId) {
      if (area === "books") {
        return this.requireBooksReader(userId, companyId, logger, locale);
      }
      return this.requireMember(
        userId,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
    }
    try {
      const [first] = await db
        .select(getTableColumns(companyMembers))
        .from(companyMembers)
        .innerJoin(companies, eq(companies.id, companyMembers.companyId))
        .where(
          and(
            eq(companyMembers.userId, userId),
            area === "books"
              ? eq(companyMembers.isActive, true)
              : activeCompanyOperationsMembership(),
            eq(companies.isActive, true),
          ),
        )
        .orderBy(asc(companies.name))
        .limit(1);
      return success(first ?? null);
    } catch (error) {
      const { t } = scopedTranslation.scopedT(locale);
      logger.error("Error opening the company", parseError(error));
      return fail({
        message: t("auth.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async withMemberMutation<T>(
    userId: string,
    companyId: string,
    minimumRole: CompanyMember["role"],
    logger: EndpointLogger,
    locale: CountryLanguage,
    mutate: (
      tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
      membership: { caller: CompanyMember; ownerUserId: string },
    ) => Promise<ResponseType<T>>,
  ): Promise<ResponseType<T>> {
    return db.transaction(async (tx) => {
      // Serialize membership writes before reading caller roles or counting owners.
      const [company] = await tx
        .select({ ownerUserId: companies.ownerUserId })
        .from(companies)
        .where(and(eq(companies.id, companyId), eq(companies.isActive, true)))
        .for("no key update");
      if (!company) {
        const { t } = scopedTranslation.scopedT(locale);
        return fail({
          message: t("auth.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const caller = await this.requireMember(
        userId,
        companyId,
        minimumRole,
        logger,
        locale,
        tx,
      );
      if (!caller.success) {
        return caller;
      }

      return mutate(tx, {
        caller: caller.data,
        ownerUserId: company.ownerUserId,
      });
    });
  }
}

export class CompaniesRepository {
  static async getCompanyById(
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      id: string;
      name: string;
      type: (typeof CompanyTypeDB)[number];
      vatNumber: string | null;
      taxId: string | null;
      registrationNumber: string | null;
      fiscalYearStart: number | null;
      address: string | null;
      addressLine1: string | null;
      addressLine2: string | null;
      city: string | null;
      region: string | null;
      postalCode: string | null;
      memberCount: number;
      memberRole: CompanyMember["role"];
      country: string | null;
      currency: string | null;
      email: string | null;
      phone: string | null;
      website: string | null;
      logoUrl: string | null;
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    const authResult = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      null,
      logger,
      locale,
    );
    if (!authResult.success) {
      return authResult;
    }

    try {
      const [company] = await db
        .select()
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);

      if (!company) {
        return fail({
          message: t("auth.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const [membership] = await db
        .select({ total: count() })
        .from(companyMembers)
        .where(
          and(
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.isActive, true),
          ),
        );
      const address = [
        company.addressLine1,
        company.addressLine2,
        [company.postalCode, company.city].filter(Boolean).join(" "),
        company.region,
      ]
        .filter(Boolean)
        .join(", ");

      return success({
        id: company.id,
        name: company.name,
        type: company.type,
        vatNumber: company.vatNumber ?? null,
        taxId: company.taxId ?? null,
        registrationNumber: company.registrationNumber ?? null,
        fiscalYearStart: company.fiscalYearStart ?? 1,
        address: address || null,
        addressLine1: company.addressLine1 ?? null,
        addressLine2: company.addressLine2 ?? null,
        city: company.city ?? null,
        region: company.region ?? null,
        postalCode: company.postalCode ?? null,
        memberCount: membership?.total ?? 0,
        memberRole: authResult.data.role,
        country: company.country ?? null,
        currency: company.currency ?? null,
        email: company.email ?? null,
        phone: company.phone ?? null,
        website: company.website ?? null,
        logoUrl: company.logoUrl ?? null,
        isActive: company.isActive,
        createdAt: company.createdAt,
        updatedAt: company.updatedAt,
      });
    } catch (error) {
      logger.error("Error fetching company", parseError(error));
      return fail({
        message: t("auth.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updateCompany(
    companyId: string,
    userId: string,
    data: {
      name?: string;
      type?: (typeof CompanyTypeDB)[number];
      vatNumber?: string | null;
      taxId?: string | null;
      registrationNumber?: string | null;
      fiscalYearStart?: number;
      country?: string | null;
      currency?: string | null;
      email?: string | null;
      phone?: string | null;
      website?: string | null;
      addressLine1?: string | null;
      addressLine2?: string | null;
      city?: string | null;
      region?: string | null;
      postalCode?: string | null;
      logoUrl?: string | null;
    },
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<{ result: { id: string; name: string } }>> {
    const { t } = scopedTranslation.scopedT(locale);

    const authResult = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.ADMIN,
      logger,
      locale,
    );
    if (!authResult.success) {
      return authResult;
    }

    try {
      const [updated] = await db
        .update(companies)
        .set({
          name: data.name,
          type: data.type,
          vatNumber: data.vatNumber,
          taxId: data.taxId,
          registrationNumber: data.registrationNumber,
          fiscalYearStart: data.fiscalYearStart,
          country: data.country,
          currency: data.currency,
          email: data.email,
          phone: data.phone,
          website: data.website,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          city: data.city,
          region: data.region,
          postalCode: data.postalCode,
          logoUrl: data.logoUrl,
          updatedAt: new Date(),
        })
        .where(eq(companies.id, companyId))
        .returning({ id: companies.id, name: companies.name });

      if (!updated) {
        return fail({
          message: t("auth.errors.patchNotFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      return success({ result: { id: updated.id, name: updated.name } });
    } catch (error) {
      logger.error("Error updating company", parseError(error));
      return fail({
        message: t("auth.errors.patchServer.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
