import "server-only";

import { and, eq, ne } from "drizzle-orm";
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

import { prices } from "../../offer";
import { vibewerkCloudOrders } from "../db";
import {
  CloudNameState,
  type CloudNameStateValue,
  CloudOrderStatus,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { checkInstanceName, normalizeInstanceName } from "../shared/address";
import {
  firstInvoiceTotals,
  readCloudOffer,
  readCloudPaymentMethods,
  readCloudSaleVat,
} from "../shared/offer";
import type { CloudCheckRequest, CloudCheckResponse } from "./definition";

async function nameState(typed: string): Promise<typeof CloudNameStateValue> {
  const name = normalizeInstanceName(typed);
  const problem = checkInstanceName(name);
  if (problem) {
    return problem;
  }
  const [taken] = await db
    .select({ id: vibewerkCloudOrders.id })
    .from(vibewerkCloudOrders)
    .where(
      and(
        eq(vibewerkCloudOrders.instanceName, name),
        ne(vibewerkCloudOrders.status, CloudOrderStatus.ENDED),
      ),
    )
    .limit(1);
  return taken ? CloudNameState.TAKEN : CloudNameState.FREE;
}

export class CloudCheckRepository {
  static async check(
    data: CloudCheckRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudCheckResponse>> {
    try {
      const name = data.instanceName
        ? await nameState(data.instanceName)
        : null;
      const offer = await readCloudOffer(db);
      if (!offer) {
        return success({
          name,
          open: false,
          methods: [],
          currency: prices.currency,
          setup: prices.setup,
          monthly: prices.ourServerMonthly,
          taxRate: null,
          tax: null,
          total: null,
          notice: null,
        });
      }
      const vat = await readCloudSaleVat(db, offer, {
        country: data.country || null,
        vatNumber: data.vatNumber || null,
      });
      const totals = vat ? firstInvoiceTotals(offer, vat.rate) : null;
      return success({
        name,
        open: true,
        methods: await readCloudPaymentMethods(db, offer, logger),
        currency: offer.currency,
        setup: offer.setup.price,
        monthly: offer.monthly.price,
        taxRate: vat?.rate ?? null,
        tax: totals?.tax ?? null,
        total: totals?.total ?? null,
        notice: vat?.notice ?? null,
      });
    } catch (error) {
      logger.error("Cloud order could not be checked", parseError(error));
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
