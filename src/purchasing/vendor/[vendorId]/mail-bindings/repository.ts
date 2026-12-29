/**
 * Vendor mail senders: list, add, change and remove the senders whose bill
 * mails belong to a vendor. The bill mailbox intake reads these rows.
 */

import "server-only";

import { and, asc, eq, ne, or, sql } from "drizzle-orm";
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
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { contactPartners } from "@/contacts/db";
import { getDocumentAccess } from "@/finance/document-company-scope";

import {
  purchasingVendorMailBindings,
  type VENDOR_MAIL_COST_DOCUMENTS,
} from "../../../db";
import type {
  VendorMailBindingRemoveResponseOutput,
  VendorMailBindingUpdateRequestOutput,
  VendorMailBindingUpdateResponseOutput,
} from "./[bindingId]/definition";
import type {
  VendorMailBindingAddRequestOutput,
  VendorMailBindingAddResponseOutput,
  VendorMailBindingsResponseOutput,
} from "./definition";
import type { VendorMailBinding } from "./fields";
import { scopedTranslation, type VendorMailBindingT } from "./i18n";

type BindingRow = typeof purchasingVendorMailBindings.$inferSelect;

interface BindingValues {
  sender: string;
  recipient: string | null;
  debitAccountId: string;
  nativeCurrency: string | null;
  autoDraft: boolean;
  providerSender: string | null;
  providerSubjectPrefix: string | null;
  costDocument: (typeof VENDOR_MAIL_COST_DOCUMENTS)[number] | null;
  allowAiReview: boolean;
  isActive: boolean;
}

export class VendorMailBindingRepository {
  static async list(
    vendorId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorMailBindingsResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const vendor = await VendorMailBindingRepository.vendor(vendorId);
      const access = vendor && (await getDocumentAccess(userId, vendor));
      if (!vendor) {
        return fail({
          message: t("errors.vendorNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!access) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const rows = await db
        .select({
          binding: purchasingVendorMailBindings,
          account: accountNodes,
        })
        .from(purchasingVendorMailBindings)
        .leftJoin(
          accountNodes,
          and(
            eq(accountNodes.id, purchasingVendorMailBindings.debitAccountId),
            eq(accountNodes.companyId, purchasingVendorMailBindings.companyId),
          ),
        )
        .where(
          and(
            eq(purchasingVendorMailBindings.vendorId, vendor.id),
            eq(purchasingVendorMailBindings.companyId, vendor.companyId),
          ),
        )
        .orderBy(
          sql`${purchasingVendorMailBindings.isActive} desc`,
          asc(purchasingVendorMailBindings.sender),
        );
      // The accounts a binding may book to, for the form's account choice.
      const accounts = access.canManage
        ? await db
            .select({
              id: accountNodes.id,
              code: accountNodes.code,
              name: accountNodes.name,
              type: accountNodes.type,
              subtype: accountNodes.subtype,
            })
            .from(accountNodes)
            .where(
              and(
                eq(accountNodes.companyId, vendor.companyId),
                eq(accountNodes.isActive, true),
                eq(accountNodes.isPostable, true),
                or(
                  eq(accountNodes.type, AccountType.EXPENSE),
                  and(
                    eq(accountNodes.type, AccountType.ASSET),
                    eq(accountNodes.subtype, AccountSubtype.PREPAID),
                  ),
                ),
              ),
            )
            .orderBy(asc(accountNodes.code))
        : [];
      return success({
        selectedVendorId: vendor.id,
        vendorName: vendor.name,
        companyId: vendor.companyId,
        canWrite: access.canManage,
        bindings: rows.map(({ binding, account }) => ({
          ...VendorMailBindingRepository.toDto(
            binding,
            account ? `${account.code} ${account.name}` : null,
          ),
          vendorId: vendor.id,
          companyId: vendor.companyId,
          canWrite: access.canManage,
        })),
        accounts: accounts.map((account) => ({
          id: account.id,
          label: `${account.code} ${account.name}`,
          prepaid: account.type === AccountType.ASSET,
        })),
      });
    } catch (error) {
      logger.error(
        "Vendor mail senders could not be listed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async add(
    vendorId: string,
    data: VendorMailBindingAddRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorMailBindingAddResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const vendor = await VendorMailBindingRepository.writableVendor(
        vendorId,
        userId,
      );
      if (vendor === "missing" || vendor === "forbidden") {
        return VendorMailBindingRepository.vendorFailure(vendor, t);
      }
      if (data.companyId && data.companyId !== vendor.companyId) {
        return VendorMailBindingRepository.vendorFailure("missing", t);
      }
      const values: BindingValues = {
        sender: data.sender,
        recipient: data.recipient ?? null,
        debitAccountId: data.debitAccountId,
        nativeCurrency: data.nativeCurrency ?? null,
        autoDraft: data.autoDraft ?? false,
        providerSender: data.providerSender ?? null,
        providerSubjectPrefix: data.providerSubjectPrefix ?? null,
        costDocument: data.costDocument ?? null,
        allowAiReview: data.allowAiReview ?? false,
        isActive: true,
      };
      const invalid = await VendorMailBindingRepository.validate(
        vendor,
        values,
        null,
        t,
      );
      if (invalid) {
        return invalid;
      }
      const [row] = await db
        .insert(purchasingVendorMailBindings)
        .values({ ...values, companyId: vendor.companyId, vendorId })
        .returning();
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Vendor mail sender added", { vendorId, bindingId: row.id });
      return success({
        binding: await VendorMailBindingRepository.withAccount(row),
      });
    } catch (error) {
      logger.error("Vendor mail sender could not be added", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async update(
    vendorId: string,
    bindingId: string,
    data: VendorMailBindingUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorMailBindingUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const vendor = await VendorMailBindingRepository.writableVendor(
        vendorId,
        userId,
      );
      if (vendor === "missing" || vendor === "forbidden") {
        return VendorMailBindingRepository.vendorFailure(vendor, t);
      }
      if (data.companyId && data.companyId !== vendor.companyId) {
        return VendorMailBindingRepository.vendorFailure("missing", t);
      }
      const existing = await VendorMailBindingRepository.binding(
        vendor,
        bindingId,
      );
      if (!existing) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const values: BindingValues = {
        sender: data.sender ?? existing.sender,
        recipient:
          data.recipient === undefined ? existing.recipient : data.recipient,
        debitAccountId: data.debitAccountId ?? existing.debitAccountId,
        nativeCurrency:
          data.nativeCurrency === undefined
            ? existing.nativeCurrency
            : data.nativeCurrency,
        autoDraft: data.autoDraft ?? existing.autoDraft,
        providerSender:
          data.providerSender === undefined
            ? existing.providerSender
            : data.providerSender,
        providerSubjectPrefix:
          data.providerSubjectPrefix === undefined
            ? existing.providerSubjectPrefix
            : data.providerSubjectPrefix,
        costDocument:
          data.costDocument === undefined
            ? existing.costDocument
            : data.costDocument,
        allowAiReview: data.allowAiReview ?? existing.allowAiReview,
        isActive: data.isActive ?? existing.isActive,
      };
      const invalid = await VendorMailBindingRepository.validate(
        vendor,
        values,
        existing.id,
        t,
      );
      if (invalid) {
        return invalid;
      }
      const [row] = await db
        .update(purchasingVendorMailBindings)
        .set({ ...values, updatedAt: new Date() })
        .where(
          and(
            eq(purchasingVendorMailBindings.id, existing.id),
            eq(purchasingVendorMailBindings.companyId, vendor.companyId),
          ),
        )
        .returning();
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Vendor mail sender updated", { vendorId, bindingId });
      return success({
        binding: await VendorMailBindingRepository.withAccount(row),
      });
    } catch (error) {
      logger.error(
        "Vendor mail sender could not be updated",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async remove(
    vendorId: string,
    bindingId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorMailBindingRemoveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const vendor = await VendorMailBindingRepository.writableVendor(
        vendorId,
        userId,
      );
      if (vendor === "missing" || vendor === "forbidden") {
        return VendorMailBindingRepository.vendorFailure(vendor, t);
      }
      const [row] = await db
        .delete(purchasingVendorMailBindings)
        .where(
          and(
            eq(purchasingVendorMailBindings.id, bindingId),
            eq(purchasingVendorMailBindings.vendorId, vendor.id),
            eq(purchasingVendorMailBindings.companyId, vendor.companyId),
          ),
        )
        .returning({ id: purchasingVendorMailBindings.id });
      if (!row) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Vendor mail sender removed", { vendorId, bindingId });
      return success({ removedId: row.id });
    } catch (error) {
      logger.error(
        "Vendor mail sender could not be removed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async vendor(
    vendorId: string,
  ): Promise<{ id: string; companyId: string; name: string } | undefined> {
    const [vendor] = await db
      .select({
        id: contactPartners.id,
        companyId: contactPartners.companyId,
        name: contactPartners.name,
      })
      .from(contactPartners)
      .where(
        and(
          eq(contactPartners.id, vendorId),
          eq(contactPartners.isVendor, true),
        ),
      )
      .limit(1);
    return vendor;
  }

  private static async writableVendor(
    vendorId: string,
    userId: string,
  ): Promise<
    { id: string; companyId: string; name: string } | "missing" | "forbidden"
  > {
    const vendor = await VendorMailBindingRepository.vendor(vendorId);
    if (!vendor) {
      return "missing";
    }
    return (await getDocumentAccess(userId, vendor))?.canManage
      ? vendor
      : "forbidden";
  }

  private static vendorFailure(
    reason: "missing" | "forbidden",
    t: VendorMailBindingT,
  ): ReturnType<typeof fail> {
    return reason === "missing"
      ? fail({
          message: t("errors.vendorNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        })
      : fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
  }

  private static async binding(
    vendor: { id: string; companyId: string },
    bindingId: string,
  ): Promise<BindingRow | undefined> {
    const [row] = await db
      .select()
      .from(purchasingVendorMailBindings)
      .where(
        and(
          eq(purchasingVendorMailBindings.id, bindingId),
          eq(purchasingVendorMailBindings.vendorId, vendor.id),
          eq(purchasingVendorMailBindings.companyId, vendor.companyId),
        ),
      )
      .limit(1);
    return row;
  }

  /**
   * Same rules the intake applies before it reads a sender: automatic drafts
   * need a trusted route, and the account must take expenses or prepaid
   * top-ups of this company.
   */
  private static async validate(
    vendor: { id: string; companyId: string },
    values: BindingValues,
    excludeId: string | null,
    t: VendorMailBindingT,
  ): Promise<ReturnType<typeof fail> | null> {
    if (
      values.autoDraft &&
      !(
        values.recipient &&
        values.providerSender &&
        values.providerSubjectPrefix
      )
    ) {
      return fail({
        message: t("errors.autoDraftIncomplete"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [account] = await db
      .select({ type: accountNodes.type, subtype: accountNodes.subtype })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, values.debitAccountId),
          eq(accountNodes.companyId, vendor.companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      )
      .limit(1);
    const prepaid =
      account?.type === AccountType.ASSET &&
      account.subtype === AccountSubtype.PREPAID;
    const expense = account?.type === AccountType.EXPENSE;
    if (
      !account ||
      (values.costDocument === "prepaidFunding" && !prepaid) ||
      (values.costDocument === "supplierExpense" && !expense) ||
      (!prepaid && !expense)
    ) {
      return fail({
        message: t("errors.accountUnusable"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [duplicate] = await db
      .select({ id: purchasingVendorMailBindings.id })
      .from(purchasingVendorMailBindings)
      .where(
        and(
          eq(purchasingVendorMailBindings.vendorId, vendor.id),
          eq(purchasingVendorMailBindings.companyId, vendor.companyId),
          eq(purchasingVendorMailBindings.sender, values.sender),
          sql`${purchasingVendorMailBindings.recipient} is not distinct from ${values.recipient}`,
          sql`${purchasingVendorMailBindings.providerSender} is not distinct from ${values.providerSender}`,
          sql`${purchasingVendorMailBindings.providerSubjectPrefix} is not distinct from ${values.providerSubjectPrefix}`,
          excludeId
            ? ne(purchasingVendorMailBindings.id, excludeId)
            : undefined,
        ),
      )
      .limit(1);
    return duplicate
      ? fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        })
      : null;
  }

  private static async withAccount(
    row: BindingRow,
  ): Promise<VendorMailBinding> {
    const [account] = await db
      .select({ code: accountNodes.code, name: accountNodes.name })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, row.debitAccountId),
          eq(accountNodes.companyId, row.companyId),
        ),
      )
      .limit(1);
    return VendorMailBindingRepository.toDto(
      row,
      account ? `${account.code} ${account.name}` : null,
    );
  }

  private static toDto(
    row: BindingRow,
    debitAccountName: string | null,
  ): VendorMailBinding {
    return {
      id: row.id,
      sender: row.sender,
      recipient: row.recipient,
      debitAccountId: row.debitAccountId,
      debitAccountName,
      nativeCurrency: row.nativeCurrency,
      autoDraft: row.autoDraft,
      providerSender: row.providerSender,
      providerSubjectPrefix: row.providerSubjectPrefix,
      costDocument: row.costDocument,
      allowAiReview: row.allowAiReview,
      isActive: row.isActive,
    };
  }
}
