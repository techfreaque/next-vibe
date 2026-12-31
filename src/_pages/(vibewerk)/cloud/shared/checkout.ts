import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { clientIpFromHeaders } from "@/leads/geo/lookup";
import {
  type PreparedInvoiceCheckout,
  prepareInvoiceCheckout,
} from "@/payment/invoice/shared/online-checkout";

import { ORDER_PATH } from "../../offer";
import { ONLINE_PROVIDER, type OnlinePaymentMethod } from "./offer";

/** Opens the payment page for an invoice of an order. It leads back to the order. */
export function openCloudCheckout(
  invoiceId: string,
  method: OnlinePaymentMethod,
  buyerId: string,
  headers: Headers | undefined,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<PreparedInvoiceCheckout>> {
  return prepareInvoiceCheckout(invoiceId, logger, locale, {
    provider: ONLINE_PROVIDER[method],
    returnUrl: `${coreEnv.NEXT_PUBLIC_APP_URL}/${locale}/${ORDER_PATH}`,
    acceptDraft: true,
    buyerId,
    checkoutIp: headers ? clientIpFromHeaders(headers) : undefined,
  });
}
