/** Places an order: company, contact, name, and for online payment a draft. */

import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  inArray,
  ne,
  or,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompaniesCreateRepository } from "@/companies/create/repository";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { consumePublicContactQuota } from "@/contact/intake-rate-limit";
import { contactPartners } from "@/contacts/db";
import { validatePartnerIdentifiers } from "@/contacts/partner/shared/checks";
import { partnerPatch } from "@/contacts/partner/shared/write";

import { type CloudOrder, vibewerkCloudOrders } from "../db";
import { CloudNameState, CloudOrderStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { checkInstanceName, normalizeInstanceName } from "../shared/address";
import { openCloudCheckout } from "../shared/checkout";
import { writeFirstInvoice } from "../shared/invoice";
import { sendCustomerMail } from "../shared/mail";
import {
  isOnlineMethod,
  readCloudOffer,
  readCloudPaymentMethods,
  readCloudSaleVat,
} from "../shared/offer";
import { sendTeamMail } from "../shared/team-mail";
import type { CloudOrderRequest, CloudOrderResponse } from "./definition";

export type CloudOrderPrefill = Partial<CloudOrderRequest>;

/** People who may order in the name of a company. */
const ORDERING_ROLES = [CompanyMemberRole.OWNER, CompanyMemberRole.ADMIN];

export class CloudOrderRepository {
  /** What we already know about the person fills the form. */
  static async readPrefill(userId: string): Promise<CloudOrderPrefill> {
    const [[company], [account]] = await Promise.all([
      readOwnCompanies(userId),
      db.select({ email: users.email }).from(users).where(eq(users.id, userId)),
    ]);
    const known = {
      companyName: company?.name,
      addressLine1: company?.addressLine1,
      postalCode: company?.postalCode,
      city: company?.city,
      country: company?.country,
      vatNumber: company?.vatNumber,
      email: company?.email ?? account?.email,
    };
    return Object.fromEntries(
      Object.entries(known).filter(([, value]) => Boolean(value)),
    );
  }

  static async placeOrder(
    user: JwtPayloadType,
    data: CloudOrderRequest,
    headers: Headers | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudOrderResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const instanceName = normalizeInstanceName(data.instanceName);
    const nameProblem = checkInstanceName(instanceName);
    if (nameProblem) {
      return fail({
        message:
          nameProblem === CloudNameState.TAKEN
            ? t("errors.name.taken")
            : t("errors.name.invalid"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const identifiers = validatePartnerIdentifiers(
      { vatNumber: data.vatNumber, email: data.email },
      locale,
    );
    if (!identifiers.success) {
      return identifiers;
    }
    const seconds = await consumePublicContactQuota(user.leadId, headers);
    if (seconds > 0) {
      return fail({
        message: t("errors.limited", { seconds }),
        errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
      });
    }

    try {
      const offer = await readCloudOffer(db);
      if (!offer) {
        return fail({
          message: t("errors.closed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const { paymentMethod } = data;
      if (
        !(await readCloudPaymentMethods(db, offer, logger)).includes(
          paymentMethod,
        )
      ) {
        return fail({
          message: t("errors.method"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const companyId = await findOrCreateCompany(
        user.id,
        data,
        logger,
        locale,
      );
      if (!companyId.success) {
        return companyId;
      }

      const placed = await db.transaction(async (tx) => {
        // One order at a time per seller: the checks below stay true.
        await lockLedgerCompany(tx, offer.sellerCompanyId);
        const taken = await tx
          .select({ instanceName: vibewerkCloudOrders.instanceName })
          .from(vibewerkCloudOrders)
          .where(
            and(
              ne(vibewerkCloudOrders.status, CloudOrderStatus.ENDED),
              or(
                eq(vibewerkCloudOrders.instanceName, instanceName),
                eq(vibewerkCloudOrders.companyId, companyId.data),
              ),
            ),
          );
        if (taken.length > 0) {
          return fail({
            message: taken.some((row) => row.instanceName !== instanceName)
              ? t("errors.openOrder")
              : t("errors.name.taken"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const partnerId = await writePartner(tx, {
          sellerCompanyId: offer.sellerCompanyId,
          companyId: companyId.data,
          data,
          locale,
        });
        let invoiceId: string | null = null;
        if (isOnlineMethod(paymentMethod)) {
          const vat = await readCloudSaleVat(tx, offer, {
            country: data.country,
            vatNumber: data.vatNumber ?? null,
          });
          if (!vat) {
            return fail({
              message: t("errors.vat"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const invoice = await writeFirstInvoice(tx, {
            offer,
            vat,
            partnerId,
            buyerId: user.id,
            instanceName,
            locale,
          });
          if (!invoice.success) {
            return invoice;
          }
          invoiceId = invoice.data;
        }
        const [order] = await tx
          .insert(vibewerkCloudOrders)
          .values({
            companyId: companyId.data,
            userId: user.id,
            sellerCompanyId: offer.sellerCompanyId,
            partnerId,
            productId: offer.monthly.productId,
            instanceName,
            paymentMethod,
            status: invoiceId
              ? CloudOrderStatus.AWAITING_PAYMENT
              : CloudOrderStatus.REQUESTED,
            invoiceId,
            locale,
          })
          .returning();
        return success(order);
      });
      if (!placed.success) {
        return placed;
      }
      return success(await afterOrder(placed.data, headers, logger, locale));
    } catch (error) {
      logger.error("Cloud order could not be placed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/** The order is stored: whatever fails now can be done again from the profile. */
async function afterOrder(
  order: CloudOrder,
  headers: Headers | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<CloudOrderResponse> {
  if (!order.invoiceId || !isOnlineMethod(order.paymentMethod)) {
    await Promise.all([
      sendTeamMail("requested", order, logger),
      sendCustomerMail({ kind: "requested" }, order, logger),
    ]);
    return { id: order.id, paymentUrl: null, message: null };
  }
  const checkout = await openCloudCheckout(
    order.invoiceId,
    order.paymentMethod,
    order.userId,
    headers,
    logger,
    locale,
  );
  return {
    id: order.id,
    paymentUrl: checkout.success ? checkout.data.paymentUrl : null,
    message: checkout.success ? null : checkout.message,
  };
}

/** Companies the person may order for, the oldest first. */
async function readOwnCompanies(
  userId: string,
): Promise<(typeof companies.$inferSelect)[]> {
  return db
    .select(getTableColumns(companies))
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, userId),
        eq(companyMembers.isActive, true),
        inArray(companyMembers.role, ORDERING_ROLES),
        eq(companies.isActive, true),
      ),
    )
    .orderBy(asc(companies.createdAt));
}

/** The caller's own company of this name, or a new one with the typed data. */
async function findOrCreateCompany(
  userId: string,
  data: CloudOrderRequest,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<string>> {
  const own = await readOwnCompanies(userId);
  const typed = data.companyName.toLowerCase();
  const match = own.find((row) => row.name.trim().toLowerCase() === typed);
  if (match) {
    return success(match.id);
  }
  const created = await CompaniesCreateRepository.createCompany(
    {
      details: {
        name: data.companyName,
        type: CompanyType.B2B,
        vatNumber: data.vatNumber,
        country: data.country,
        addressLine1: data.addressLine1,
        postalCode: data.postalCode,
        city: data.city,
        email: data.email,
        phone: undefined,
        website: undefined,
      },
    },
    logger,
    userId,
    locale,
  );
  return created.success ? success(created.data.result.id) : created;
}

/**
 * The customer as a contact of the seller, reused when the company comes back.
 * It is the company, not the person: a person has one contact of their own.
 */
async function writePartner(
  tx: LedgerTransaction,
  {
    sellerCompanyId,
    companyId,
    data,
    locale,
  }: {
    sellerCompanyId: string;
    companyId: string;
    data: CloudOrderRequest;
    locale: CountryLanguage;
  },
): Promise<string> {
  const values = {
    ...partnerPatch({
      name: data.companyName,
      addressLine1: data.addressLine1,
      postalCode: data.postalCode,
      city: data.city,
      country: data.country,
      vatNumber: data.vatNumber ?? "",
      email: data.email,
      language: locale,
    }),
    isCustomer: true,
    isActive: true,
  };
  const [earlier] = await tx
    .select({ partnerId: vibewerkCloudOrders.partnerId })
    .from(vibewerkCloudOrders)
    .where(
      and(
        eq(vibewerkCloudOrders.companyId, companyId),
        eq(vibewerkCloudOrders.sellerCompanyId, sellerCompanyId),
      ),
    )
    .orderBy(desc(vibewerkCloudOrders.createdAt))
    .limit(1);
  if (earlier) {
    const [updated] = await tx
      .update(contactPartners)
      .set(values)
      .where(eq(contactPartners.id, earlier.partnerId))
      .returning({ id: contactPartners.id });
    if (updated) {
      return updated.id;
    }
  }
  const [created] = await tx
    .insert(contactPartners)
    .values({
      ...values,
      companyId: sellerCompanyId,
      name: data.companyName,
    })
    .returning({ id: contactPartners.id });
  return created.id;
}
