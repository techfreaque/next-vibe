import "server-only";

import { and, eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { ProductIds } from "@/products/repository-client";

import { paymentTransactions } from "../../../db";
import { PaymentProvider, PaymentStatus } from "../../../enum";
import { getWhopAccountId, WHOP_CHECKOUT_ID_KEY, whopRequest } from "../api";
import { getWhopCredentials } from "../config";
import type { CardFormPayRequest, CardFormPayResponse } from "./definition";
import type { CardFormT } from "./i18n";

/** `payment_transactions.metadata.cardForm` of a checkout on our own page. */
const cardFormSchema = z.object({
  variantId: z.string(),
  productId: z.enum(ProductIds),
  interval: z.enum(["month", "year", "one_time"]),
  returnUrl: z.string(),
  hostedUrl: z.string(),
});
export type CardFormMetadata = z.infer<typeof cardFormSchema>;

const rowMetadataSchema = z.looseObject({ cardForm: cardFormSchema });

/** Everything the form needs in the browser. */
export interface CardFormCheckout extends CardFormMetadata {
  id: string;
  accountId: string;
  amount: number;
  currency: string;
  email: string;
  sandbox: boolean;
}

const createdPaymentSchema = z.object({
  id: z.string(),
  status: z.string(),
  client_secret: z.string().nullish(),
});

export class CardFormRepository {
  /** The buyer's own open checkout, or null: closed, unknown, not theirs. */
  private static async findOpen(
    userId: string,
    checkoutId: string,
  ): Promise<{
    amount: string;
    currency: string;
    email: string;
    metadata: z.infer<typeof rowMetadataSchema>;
  } | null> {
    const [row] = await db
      .select({
        amount: paymentTransactions.amount,
        currency: paymentTransactions.currency,
        metadata: paymentTransactions.metadata,
        email: users.email,
      })
      .from(paymentTransactions)
      .innerJoin(users, eq(users.id, paymentTransactions.userId))
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.WHOP),
          eq(paymentTransactions.userId, userId),
          eq(paymentTransactions.providerSessionId, checkoutId),
          eq(paymentTransactions.status, PaymentStatus.PENDING),
        ),
      )
      .limit(1);
    const metadata = rowMetadataSchema.safeParse(row?.metadata).data;
    return row?.email && metadata
      ? { ...row, email: row.email, metadata }
      : null;
  }

  static async read(
    userId: string,
    checkoutId: string,
  ): Promise<CardFormCheckout | null> {
    const [checkout, account] = await Promise.all([
      this.findOpen(userId, checkoutId),
      getWhopAccountId(),
    ]);
    if (!checkout || !account.ok) {
      return null;
    }
    return {
      ...checkout.metadata.cardForm,
      id: checkoutId,
      accountId: account.data,
      amount: Number(checkout.amount),
      currency: checkout.currency,
      email: checkout.email,
      sandbox: getWhopCredentials().environment === "sandbox",
    };
  }

  /**
   * Charge the checkout. The payment carries the checkout's own metadata, so
   * the webhook books it exactly like a payment on Whop's page.
   */
  static async pay(
    data: CardFormPayRequest,
    userId: string | undefined,
    logger: EndpointLogger,
    t: CardFormT,
  ): Promise<ResponseType<CardFormPayResponse>> {
    const checkout = userId
      ? await this.findOpen(userId, data.checkoutId)
      : null;
    if (!checkout) {
      return fail({
        message: t("closed"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const { cardForm, ...rest } = checkout.metadata;
    const metadata = Object.fromEntries(
      Object.entries(rest).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
    const account = await getWhopAccountId();
    const payment = account.ok
      ? await whopRequest({
          method: "POST",
          path: "/payments",
          schema: createdPaymentSchema,
          // One token is one attempt: a repeated request never charges twice.
          idempotencyKey: `ub-pay-${data.confirmationToken}`,
          body: {
            account_id: account.data,
            variant_id: cardForm.variantId,
            confirmation_token: data.confirmationToken,
            email: checkout.email,
            // Whop takes only https here; the browser names localhost itself.
            ...(cardForm.returnUrl.startsWith("https://") && {
              return_url: cardForm.returnUrl,
            }),
            metadata: { ...metadata, [WHOP_CHECKOUT_ID_KEY]: data.checkoutId },
          },
        })
      : account;
    if (!payment.ok) {
      logger.error("Whop card payment could not be started", {
        checkoutId: data.checkoutId,
        status: payment.status,
        error: payment.message,
      });
      return fail({
        message: t("notStarted"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    logger.info("Whop card payment started", {
      checkoutId: data.checkoutId,
      paymentId: payment.data.id,
      status: payment.data.status,
    });
    return success({
      paymentId: payment.data.id,
      paid: payment.data.status === "paid",
      clientSecret: payment.data.client_secret ?? null,
    });
  }
}
