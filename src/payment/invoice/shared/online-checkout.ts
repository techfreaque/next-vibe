/**
 * Online payment of company invoices: Stripe, Whop (card) and NOWPayments
 * (crypto) through one checkout. `online-settlement.ts` books the money.
 *
 * - Amount and currency always come from the open balance of the invoice.
 * - A draft can be paid when the caller allows it. It gets its number when the
 *   payment succeeds, so an abandoned checkout never uses one.
 * - Whop and NOWPayments pay into the merchant account of this installation.
 *   They are open only to a company with an active offer of that provider
 *   (payment/accounting/mapping), which also names the clearing account.
 * - Both get a payment_transactions row: the hold review, the crypto
 *   reconciliation and protective refunds work on it.
 */

import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import type Stripe from "stripe";
import { z } from "zod";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentAccountingOffers } from "@/payment/accounting/db";
import { ensureCheckoutTransaction } from "@/payment/checkout/transaction";
import { companyPaymentSettings, paymentInvoices } from "@/payment/db";
import {
  CheckoutMode,
  InvoiceStatus,
  PaymentProvider,
  type PaymentProviderValue,
} from "@/payment/enum";
import { scopedTranslation } from "@/payment/invoice/recurring/i18n";
import { buildInvoiceViewUrl } from "@/payment/invoice/shared/view-token";
import { minorToDecimal } from "@/payment/money";
import { checkBuyerCheckoutAvailable } from "@/payment/providers/availability";
import { NOWPaymentsProvider } from "@/payment/providers/nowpayments/repository";
import { StripeProvider } from "@/payment/providers/stripe/repository";
import type {
  InvoiceCheckoutOpening,
  InvoiceCheckoutParams,
} from "@/payment/providers/types";
import { WhopProvider } from "@/payment/providers/whop/repository";
import { checkCardCheckout } from "@/payment/risk/card-block/state";

import { ERP_INVOICE_CHECKOUT_TYPE } from "./online-payment";

type Provider = typeof PaymentProviderValue;

/** Where an invoice keeps the open checkout of each provider. */
const CHECKOUT_KEY = {
  [PaymentProvider.STRIPE]: "stripeCheckout",
  [PaymentProvider.WHOP]: "whopCheckout",
  [PaymentProvider.NOWPAYMENTS]: "nowpaymentsCheckout",
} as const satisfies Record<Provider, string>;

const storedCheckoutSchema = z.object({
  sessionId: z.string(),
  url: z.string(),
  expectedCents: z.number().int().positive(),
  currency: z.string(),
  createdAt: z.string(),
});

const invoiceMetadataSchema = z.object({
  stripeCheckout: storedCheckoutSchema.optional().catch(undefined),
  whopCheckout: storedCheckoutSchema.optional().catch(undefined),
  nowpaymentsCheckout: storedCheckoutSchema.optional().catch(undefined),
  customerEmail: z.email().optional().catch(undefined),
});

const invoiceCustomerSchema = z.object({ customerId: z.uuid() });

/** Use the invoice's customer, since the invoice owner may be its issuer. */
async function findInvoiceBuyer({
  companyId,
  partnerId,
  metadata,
}: Pick<
  typeof paymentInvoices.$inferSelect,
  "companyId" | "partnerId" | "metadata"
>): Promise<string | null> {
  const explicit = invoiceCustomerSchema.safeParse(metadata);
  if (explicit.success) {
    return explicit.data.customerId;
  }
  if (!companyId || !partnerId) {
    return null;
  }
  const [partner] = await db
    .select({ userId: contactPartners.userId })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  return partner?.userId ?? null;
}

/** Clearing account the provider pays into for this company, null when it may not use it. */
export async function readInvoiceClearingAccount(
  client: Pick<typeof db, "select">,
  companyId: string,
  provider: Provider,
): Promise<string | null> {
  const [offer] = await client
    .select({ accountId: paymentAccountingOffers.clearingAccountId })
    .from(paymentAccountingOffers)
    .where(
      and(
        eq(paymentAccountingOffers.companyId, companyId),
        eq(paymentAccountingOffers.provider, provider),
        eq(paymentAccountingOffers.active, true),
      ),
    )
    .orderBy(asc(paymentAccountingOffers.createdAt))
    .limit(1);
  return offer?.accountId ?? null;
}

/** What the customer still owes on the invoice, in cents. */
export async function readInvoiceOpenCents(
  tx: Pick<LedgerTransaction, "select">,
  invoice: Pick<
    typeof paymentInvoices.$inferSelect,
    "id" | "currency" | "amount"
  >,
  companyId: string,
): Promise<number> {
  const parts = getInvoiceOpenBalanceParts(tx, companyId, invoice.currency);
  const [balance] = await tx
    .select({ openAmount: parts.openAmount })
    .from(paymentInvoices)
    .leftJoin(parts.payments, parts.paymentJoin)
    .leftJoin(parts.credits, parts.creditJoin)
    .where(eq(paymentInvoices.id, invoice.id))
    .limit(1);
  return Math.round(Number(balance?.openAmount ?? invoice.amount) * 100);
}

export interface PreparedInvoiceCheckout {
  invoiceId: string;
  sessionId: string;
  paymentUrl: string;
  amountCents: number;
  currency: string;
  reused: boolean;
}

export type StripeCheckoutSessionCreateParams = NonNullable<
  Parameters<Stripe["checkout"]["sessions"]["create"]>[0]
>;

export interface StripeCheckoutClient {
  checkout: {
    sessions: {
      create(
        params: StripeCheckoutSessionCreateParams,
      ): Promise<{ id: string; url: string | null }>;
    };
  };
}

export interface InvoiceCheckoutOptions {
  provider?: Provider;
  /** Page the buyer returns to. Built by the server, never taken from a request. */
  returnUrl?: string;
  /** Let the buyer pay a draft, which is issued once the money is there. */
  acceptDraft?: boolean;
  checkoutIp?: string;
  /** Who pays, for an invoice that names only a company. */
  buyerId?: string;
  stripeClient?: StripeCheckoutClient;
}

async function openStripeCheckout(
  params: InvoiceCheckoutParams & {
    invoiceId: string;
    companyId: string;
    customerEmail?: string;
  },
  client: StripeCheckoutClient | null,
): Promise<InvoiceCheckoutOpening | null> {
  if (!client) {
    return null;
  }
  const session = await client.checkout.sessions.create({
    mode: "payment",
    customer_email: params.customerEmail,
    line_items: [
      {
        price_data: {
          currency: params.currency.toLowerCase(),
          unit_amount: params.amountMinor,
          product_data: { name: params.title },
        },
        quantity: 1,
      },
    ],
    metadata: {
      ...params.metadata,
      invoiceId: params.invoiceId,
      expectedCents: String(params.amountMinor),
      currency: params.currency.toUpperCase(),
    },
    success_url: `${params.returnUrl}${params.returnUrl.includes("?") ? "&" : "?"}paid=1`,
    cancel_url: params.returnUrl,
  });
  const url = session.url ?? params.returnUrl;
  return { sessionId: session.id, url, buyerUrl: url };
}

export async function prepareInvoiceCheckout(
  invoiceId: string,
  logger: EndpointLogger,
  locale: CountryLanguage = defaultLocale,
  options: InvoiceCheckoutOptions = {},
): Promise<ResponseType<PreparedInvoiceCheckout>> {
  const { t } = scopedTranslation.scopedT(locale);
  const provider = options.provider ?? PaymentProvider.STRIPE;
  const conflict = (): ReturnType<typeof fail> =>
    fail({
      message: t("errors.conflict.description"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  try {
    const [observed] = await db
      .select({
        companyId: paymentInvoices.companyId,
        partnerId: paymentInvoices.partnerId,
        metadata: paymentInvoices.metadata,
      })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId))
      .limit(1);
    if (!observed?.companyId) {
      return fail({
        message: t("errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const companyId = observed.companyId;

    const buyerId =
      (await findInvoiceBuyer(observed)) ?? options.buyerId ?? null;
    if (provider !== PaymentProvider.STRIPE && !buyerId) {
      return fail({
        message: t("errors.customerMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (buyerId) {
      const denied =
        provider === PaymentProvider.STRIPE
          ? await checkCardCheckout(buyerId, provider, locale, logger)
          : await checkBuyerCheckoutAvailable(
              buyerId,
              provider,
              locale,
              logger,
            );
      if (denied) {
        return denied;
      }
    }

    const prepared = await db.transaction(async (tx) => {
      await lockLedgerCompany(tx, companyId);
      if (provider === PaymentProvider.STRIPE) {
        const [settings] = await tx
          .select({ stripeEnabled: companyPaymentSettings.stripeEnabled })
          .from(companyPaymentSettings)
          .where(eq(companyPaymentSettings.companyId, companyId))
          .limit(1);
        if (!settings?.stripeEnabled) {
          return conflict();
        }
      } else if (!(await readInvoiceClearingAccount(tx, companyId, provider))) {
        return conflict();
      }

      const [invoice] = await tx
        .select()
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.id, invoiceId),
            eq(paymentInvoices.companyId, companyId),
          ),
        )
        .limit(1)
        .for("update");
      const payable =
        invoice?.status === InvoiceStatus.OPEN ||
        (options.acceptDraft === true &&
          invoice?.status === InvoiceStatus.DRAFT);
      if (!invoice || !payable) {
        return conflict();
      }
      const openCents = await readInvoiceOpenCents(tx, invoice, companyId);
      if (openCents <= 0) {
        return conflict();
      }
      const metadata = invoiceMetadataSchema.safeParse(invoice.metadata ?? {});
      const stored = metadata.data?.[CHECKOUT_KEY[provider]];
      return success({
        invoice,
        openCents,
        customerEmail: metadata.data?.customerEmail,
        reusable:
          stored?.expectedCents === openCents &&
          stored.currency.toUpperCase() === invoice.currency.toUpperCase()
            ? stored
            : undefined,
      });
    });
    if (!prepared.success) {
      return prepared;
    }

    const { invoice, openCents, customerEmail, reusable } = prepared.data;
    if (reusable) {
      return success({
        invoiceId: invoice.id,
        sessionId: reusable.sessionId,
        paymentUrl: reusable.url,
        amountCents: openCents,
        currency: invoice.currency,
        reused: true,
      });
    }

    const reference = invoice.invoiceNumber?.trim();
    const publicViewUrl = buildInvoiceViewUrl(invoice.id);
    const params: InvoiceCheckoutParams = {
      userId: buyerId ?? "",
      amountMinor: openCents,
      currency: invoice.currency,
      title: reference
        ? t("checkout.invoiceTitle", { number: reference })
        : t("checkout.orderTitle"),
      returnUrl:
        options.returnUrl ??
        (publicViewUrl.startsWith("http")
          ? publicViewUrl
          : `${coreEnv.NEXT_PUBLIC_APP_URL}/${locale}${publicViewUrl.startsWith("/") ? "" : "/"}${publicViewUrl}`),
      // One session per invoice and amount, also when two requests race.
      idempotencyKey: `${invoice.id}-${openCents}`,
      checkoutIp: options.checkoutIp,
      metadata: {
        type: ERP_INVOICE_CHECKOUT_TYPE,
        erpInvoiceId: invoice.id,
        companyId,
        locale,
        ...(buyerId ? { userId: buyerId } : {}),
      },
    };
    let opening: InvoiceCheckoutOpening | null;
    if (provider === PaymentProvider.STRIPE) {
      opening = await openStripeCheckout(
        { ...params, invoiceId: invoice.id, companyId, customerEmail },
        options.stripeClient ?? StripeProvider.getStripe(),
      );
    } else {
      const opened = await (
        provider === PaymentProvider.WHOP
          ? new WhopProvider()
          : new NOWPaymentsProvider()
      ).createInvoiceCheckout(params, logger, locale);
      if (!opened.success) {
        return opened;
      }
      opening = opened.data;
    }
    if (!opening) {
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    if (provider !== PaymentProvider.STRIPE && buyerId) {
      await ensureCheckoutTransaction({
        userId: buyerId,
        providerSessionId: opening.sessionId,
        amount: minorToDecimal(openCents),
        currency: invoice.currency,
        provider,
        mode: CheckoutMode.PAYMENT,
        metadata: {
          ...params.metadata,
          interval: "one_time",
          ...opening.transactionMetadata,
        },
      });
    }

    const stored = {
      sessionId: opening.sessionId,
      url: opening.url,
      expectedCents: openCents,
      currency: invoice.currency.toUpperCase(),
      createdAt: new Date().toISOString(),
    };
    await db
      .update(paymentInvoices)
      .set({
        invoiceUrl: opening.url,
        metadata: sql`coalesce(${paymentInvoices.metadata}, '{}'::jsonb) || ${JSON.stringify(
          { [CHECKOUT_KEY[provider]]: stored },
        )}::jsonb`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(paymentInvoices.id, invoice.id),
          eq(paymentInvoices.companyId, companyId),
        ),
      );

    return success({
      invoiceId: invoice.id,
      sessionId: opening.sessionId,
      paymentUrl: opening.buyerUrl,
      amountCents: openCents,
      currency: invoice.currency,
      reused: false,
    });
  } catch (error) {
    logger.error("Failed to prepare invoice checkout", {
      provider,
      invoiceId,
      error: parseError(error),
    });
    return fail({
      message: t("errors.server.description"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
