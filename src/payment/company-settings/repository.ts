import "server-only";

import { and, eq } from "drizzle-orm";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";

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

import { accountNodes } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { companyPaymentSettings } from "@/payment/db";

import {
  isValidBic,
  isValidIban,
  normalizeBic,
  normalizeIban,
  usesIban,
} from "../bill/payment-batch/sepa-pain001";
import { PaymentProvider } from "../enum";
import { scopedTranslation } from "../invoice/recurring/i18n";
import { getConfiguredCheckoutProviders } from "../providers/availability";
import type {
  CompanyPaymentSettingsGetRequest,
  CompanyPaymentSettingsGetResponse,
  CompanyPaymentSettingsPostRequest,
  CompanyPaymentSettingsPostResponse,
} from "./definition";

export class CompanyPaymentSettingsRepository {
  static async getSettings(
    userId: string,
    data: CompanyPaymentSettingsGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CompanyPaymentSettingsGetResponse>> {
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
    try {
      const [row] = await db
        .select()
        .from(companyPaymentSettings)
        .where(eq(companyPaymentSettings.companyId, data.companyId))
        .limit(1);
      const [clearing] = row?.stripeClearingAccountId
        ? await db
            .select({ code: accountNodes.code, name: accountNodes.name })
            .from(accountNodes)
            .where(
              and(
                eq(accountNodes.id, row.stripeClearingAccountId),
                eq(accountNodes.companyId, data.companyId),
              ),
            )
            .limit(1)
        : [];
      return success({
        selectedCompanyId: data.companyId,
        canCreateInvoice: canManageCompanyDocuments(auth.data.role),
        bankAccountHolder: row?.bankAccountHolder ?? null,
        bankIban: row?.bankIban ?? null,
        bankBic: row?.bankBic ?? null,
        stripeEnabled: row?.stripeEnabled ?? false,
        stripeAccountLabel: row?.stripeAccountLabel ?? null,
        stripeClearingAccountId: row?.stripeClearingAccountId ?? null,
        stripeClearingAccountName: clearing
          ? `${clearing.code} · ${clearing.name}`
          : null,
        autoBookStripePayments: row?.autoBookStripePayments ?? true,
        recurringInvoicesEnabled: row?.recurringInvoicesEnabled ?? false,
        // Pay-online links run through Stripe Checkout; when Stripe takes no
        // new checkouts (operator pause or account pause) no provider is shown.
        onlinePaymentProvider: getConfiguredCheckoutProviders().includes(
          PaymentProvider.STRIPE,
        )
          ? PaymentProvider.STRIPE
          : null,
      });
    } catch (error) {
      logger.error(
        "Failed to read company payment settings",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async saveSettings(
    userId: string,
    data: CompanyPaymentSettingsPostRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CompanyPaymentSettingsPostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ADMIN,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }
    try {
      // The Stripe clearing account must be one of this company's accounts.
      if (data.stripeClearingAccountId) {
        const [clearing] = await db
          .select({ id: accountNodes.id })
          .from(accountNodes)
          .where(
            and(
              eq(accountNodes.id, data.stripeClearingAccountId),
              eq(accountNodes.companyId, data.companyId),
            ),
          )
          .limit(1);
        if (!clearing) {
          return fail({
            message: t("errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }
      // Both are printed on every invoice: a typo sends customers' money astray.
      // Countries without IBAN keep their account number as entered.
      const ibanClean = data.bankIban?.trim()
        ? normalizeIban(data.bankIban)
        : null;
      if (ibanClean && !isValidIban(ibanClean)) {
        const [company] = await db
          .select({ country: companies.country })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .limit(1);
        if (usesIban(company?.country) || /^[A-Z]{2}\d{2}/u.test(ibanClean)) {
          return fail({
            message: t("settings.invalidIban", { value: ibanClean }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }
      const bicClean = normalizeBic(data.bankBic);
      if (bicClean && !isValidBic(bicClean)) {
        return fail({
          message: t("settings.invalidBic", { value: bicClean }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      await db
        .insert(companyPaymentSettings)
        .values({
          companyId: data.companyId,
          bankAccountHolder: data.bankAccountHolder?.trim() || null,
          bankIban: ibanClean,
          bankBic: bicClean,
          stripeEnabled: data.stripeEnabled,
          stripeAccountLabel: data.stripeAccountLabel?.trim() || null,
          stripeClearingAccountId: data.stripeClearingAccountId ?? null,
          autoBookStripePayments: data.autoBookStripePayments,
          recurringInvoicesEnabled: data.recurringInvoicesEnabled,
          updatedByUserId: userId,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: companyPaymentSettings.companyId,
          set: {
            bankAccountHolder: data.bankAccountHolder?.trim() || null,
            bankIban: ibanClean,
            bankBic: bicClean,
            stripeEnabled: data.stripeEnabled,
            stripeAccountLabel: data.stripeAccountLabel?.trim() || null,
            stripeClearingAccountId: data.stripeClearingAccountId ?? null,
            autoBookStripePayments: data.autoBookStripePayments,
            recurringInvoicesEnabled: data.recurringInvoicesEnabled,
            updatedByUserId: userId,
            updatedAt: new Date(),
          },
        });
      return success({ saved: true });
    } catch (error) {
      logger.error(
        "Failed to save company payment settings",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
