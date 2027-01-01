import "server-only";

import { and, eq, sql } from "drizzle-orm";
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

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { companyPaymentSettings, paymentBills } from "@/payment/db";

import { checkPayments } from "../../payment-batch/check-payments";
import { extractBillBankDetails } from "../../payment-batch/model";
import { paymentProblemText } from "../../payment-batch/problems";
import {
  isValidBic,
  isValidIban,
  normalizeBic,
  normalizeIban,
} from "../../payment-batch/sepa-pain001";
import { scopedTranslation } from "../i18n";
import { loadPaymentPlan, todayIso } from "../shared/load-plan";
import type {
  SupplierAccountRequest,
  SupplierAccountResponse,
} from "./definition";

/** Remembers that these suppliers really are paid to one account. */
async function confirmSharedAccount(
  tx: LedgerTransaction,
  companyId: string,
  iban: string,
  suppliers: readonly string[],
  userId: string,
): Promise<void> {
  const [settings] = await tx
    .select({ shared: companyPaymentSettings.sharedSupplierAccounts })
    .from(companyPaymentSettings)
    .where(eq(companyPaymentSettings.companyId, companyId))
    .limit(1);
  const known = settings?.shared ?? [];
  const before = known.find((entry) => entry.iban === iban)?.suppliers ?? [];
  const sharedSupplierAccounts = [
    ...known.filter((entry) => entry.iban !== iban),
    { iban, suppliers: [...new Set([...before, ...suppliers])] },
  ];
  await tx
    .insert(companyPaymentSettings)
    .values({ companyId, sharedSupplierAccounts, updatedByUserId: userId })
    .onConflictDoUpdate({
      target: companyPaymentSettings.companyId,
      set: { sharedSupplierAccounts, updatedByUserId: userId },
    });
}

export class SupplierAccountRepository {
  static async save(
    data: SupplierAccountRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SupplierAccountResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [owner] = await db
        .select({ companyId: paymentBills.companyId })
        .from(paymentBills)
        .where(eq(paymentBills.id, data.billId))
        .limit(1);
      if (!owner) {
        return fail({
          message: t("errors.billNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = owner;
      const iban = normalizeIban(data.iban);
      const bic = normalizeBic(data.bic);
      if (!isValidIban(iban) || (bic && !isValidBic(bic))) {
        return fail({
          message: t(isValidIban(iban) ? "account.badBic" : "account.badIban"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction<ResponseType<SupplierAccountResponse>>(
        async (tx) => {
          await lockLedgerCompany(tx, companyId);
          const member = await CompanyAuthRepository.requireMember(
            userId,
            companyId,
            CompanyMemberRole.ACCOUNTANT,
            logger,
            locale,
            tx,
          );
          if (!member.success) {
            return member;
          }
          const [bill] = await tx
            .select()
            .from(paymentBills)
            .where(eq(paymentBills.id, data.billId))
            .limit(1)
            .for("update");
          if (!bill) {
            return fail({
              message: t("errors.billNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          const plan = await loadPaymentPlan(tx, companyId, todayIso());
          const payment = {
            billId: bill.id,
            billNumber: bill.billNumber ?? "",
            supplierName: bill.supplierName,
            vendorId: bill.vendorId,
            iban,
            supplierIban: iban,
            isApproved: true,
            hasReceipt: false,
            isHeld: false,
            amountCents: 1,
            openCents: 1,
            otherRun: null,
          };
          // The supplier's other bills move to the new account with this one.
          const others = plan.flatMap((row) =>
            row.billId === bill.id ||
            (row.vendorId !== null && row.vendorId === bill.vendorId)
              ? []
              : [
                  {
                    ...payment,
                    billId: row.billId,
                    supplierName: row.supplierName,
                    vendorId: row.vendorId,
                    iban: row.iban,
                  },
                ],
          );
          const problems =
            (await checkPayments(tx, companyId, [payment, ...others])).get(
              bill.id,
            ) ?? [];
          const own = problems.find(({ kind }) => kind === "ownAccount");
          if (own) {
            return fail({
              message: paymentProblemText(own, bill.currency, locale),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const shared = problems.find(({ kind }) => kind === "sharedAccount");
          const names = shared?.names ?? [];
          if (shared && !data.confirmShared) {
            return fail({
              message: t("account.sharedRefused", { names: names.join(", ") }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (shared) {
            await confirmSharedAccount(
              tx,
              companyId,
              iban,
              [bill.supplierName, ...names],
              userId,
            );
          }
          if (bill.vendorId) {
            await tx
              .update(contactPartners)
              .set({ iban, bic, updatedAt: new Date() })
              .where(
                and(
                  eq(contactPartners.id, bill.vendorId),
                  eq(contactPartners.companyId, companyId),
                ),
              );
          }
          // The account on the bill wins over the contact's, so it moves too.
          if (!bill.vendorId || extractBillBankDetails(bill.metadata).iban) {
            await tx
              .update(paymentBills)
              .set({
                metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify({ creditorIban: iban, creditorBic: bic ?? "" })}::jsonb`,
                updatedAt: new Date(),
              })
              .where(eq(paymentBills.id, bill.id));
          }
          logger.info("Supplier bank account saved", {
            billId: bill.id,
            vendorId: bill.vendorId,
            confirmedShared: Boolean(shared),
          });
          return success({ supplierName: bill.supplierName, savedIban: iban });
        },
      );
    } catch (error) {
      logger.error("Failed to save the supplier account", parseError(error), {
        billId: data.billId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
