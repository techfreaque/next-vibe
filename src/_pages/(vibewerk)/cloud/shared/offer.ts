/**
 * What Vibewerk Cloud costs and who sells it: two products in the catalogue of
 * our own company. `products/` writes them from the prices of the page. Without
 * them nothing can be ordered.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type {
  CountryLanguage,
  Currencies,
} from "next-vibe/core/i18n/core/config";
import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { companyDocumentDay } from "@/payment/accounting/sale-document";
import { loadEuConsumerTurnover } from "@/payment/accounting/sale-vat";
import { PaymentProvider } from "@/payment/enum";
import { readInvoiceClearingAccount } from "@/payment/invoice/shared/online-checkout";
import { getCheckoutProviders } from "@/payment/providers/availability";
import { catalogProducts } from "@/products/db";
import type { VatTreatmentValue } from "@/tax/compliance/enum";
import { getCountryProfile } from "@/tax/compliance/profiles";
import { decideSaleVat } from "@/tax/compliance/sale-vat";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { prices } from "../../offer";
import { site } from "../../site";
import { CloudPaymentMethod, type CloudPaymentMethodValue } from "../enum";
import { scopedTranslation } from "../i18n";

export const CLOUD_SETUP_SKU = "vibewerk-cloud-setup";
export const CLOUD_MONTHLY_SKU = "vibewerk-cloud-monthly";

type Reader = Pick<typeof db, "select">;

export interface CloudOffer {
  sellerCompanyId: string;
  /** Acts for the seller when an order writes invoices. */
  sellerUserId: string;
  sellerCountry: string | null;
  currency: Currencies;
  setup: { productId: string; price: number };
  monthly: { productId: string; price: number };
}

/** What the invoice and the catalogue call the two products. */
export function cloudProductNames(locale: CountryLanguage): {
  setup: string;
  monthly: string;
} {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    setup: `${site.name} Cloud: ${t("order.setup", { hours: prices.setupHours })}`,
    monthly: `${site.name} Cloud: ${t("products.monthlyName")}`,
  };
}

export async function readCloudOffer(
  reader: Reader,
): Promise<CloudOffer | null> {
  const rows = await reader
    .select({
      companyId: companies.id,
      ownerUserId: companies.ownerUserId,
      country: companies.country,
      productId: catalogProducts.id,
      sku: catalogProducts.sku,
      price: catalogProducts.basePrice,
    })
    .from(catalogProducts)
    .innerJoin(companies, eq(companies.id, catalogProducts.companyId))
    .where(
      and(
        inArray(catalogProducts.sku, [CLOUD_SETUP_SKU, CLOUD_MONTHLY_SKU]),
        eq(catalogProducts.isActive, true),
        eq(catalogProducts.currency, prices.currency),
        eq(companies.isActive, true),
      ),
    )
    .orderBy(catalogProducts.createdAt);
  const monthly = rows.find((row) => row.sku === CLOUD_MONTHLY_SKU);
  const setup = rows.find(
    (row) =>
      row.sku === CLOUD_SETUP_SKU && row.companyId === monthly?.companyId,
  );
  if (!monthly || !setup) {
    return null;
  }
  return {
    sellerCompanyId: monthly.companyId,
    sellerUserId: monthly.ownerUserId,
    sellerCountry: monthly.country,
    currency: prices.currency,
    setup,
    monthly,
  };
}

export const ONLINE_PROVIDER = {
  [CloudPaymentMethod.CARD]: PaymentProvider.WHOP,
  [CloudPaymentMethod.CRYPTO]: PaymentProvider.NOWPAYMENTS,
} as const;

export type OnlinePaymentMethod = keyof typeof ONLINE_PROVIDER;

export function isOnlineMethod(
  method: typeof CloudPaymentMethodValue,
): method is OnlinePaymentMethod {
  return method !== CloudPaymentMethod.TRANSFER;
}

/** Bank transfer always, card and crypto where the seller can book them. */
export async function readCloudPaymentMethods(
  reader: Reader,
  offer: CloudOffer,
  logger: EndpointLogger,
): Promise<(typeof CloudPaymentMethodValue)[]> {
  const methods: (typeof CloudPaymentMethodValue)[] = [
    CloudPaymentMethod.TRANSFER,
  ];
  const providers = await getCheckoutProviders(logger);
  for (const method of [
    CloudPaymentMethod.CARD,
    CloudPaymentMethod.CRYPTO,
  ] as const) {
    const provider = ONLINE_PROVIDER[method];
    if (
      providers.includes(provider) &&
      (await readInvoiceClearingAccount(
        reader,
        offer.sellerCompanyId,
        provider,
      ))
    ) {
      methods.push(method);
    }
  }
  return methods;
}

export interface CloudSaleVat {
  /** Fraction: 0.19 is 19 %. */
  rate: number;
  treatment: typeof VatTreatmentValue | undefined;
  /** Printed on the invoice where no VAT is charged by law. */
  notice: string | null;
}

/**
 * The tax rule comes from the seller's company, the rate from the customer.
 * Null while the customer's country is open or nothing fits.
 */
export async function readCloudSaleVat(
  reader: Reader,
  offer: CloudOffer,
  customer: { country: string | null; vatNumber: string | null },
): Promise<CloudSaleVat | null> {
  const now = new Date();
  const regime = await getCompanyTaxRegime(reader, offer.sellerCompanyId, now);
  if (regime.exempt) {
    return { rate: 0, treatment: undefined, notice: regime.notice };
  }
  if (!customer.country) {
    return null;
  }
  const day = companyDocumentDay(now, offer.sellerCountry);
  const decision = decideSaleVat({
    profile: getCountryProfile(offer.sellerCountry),
    customerCountry: customer.country,
    customerVatId: customer.vatNumber,
    day,
    grossEurCents: Math.round((offer.setup.price + offer.monthly.price) * 100),
    turnover: await loadEuConsumerTurnover(reader, offer.sellerCompanyId, day),
  });
  return decision
    ? { rate: decision.rate, treatment: decision.treatment, notice: null }
    : null;
}

/** Net, tax and total of the first invoice, each line settled in cents. */
export function firstInvoiceTotals(
  offer: Pick<CloudOffer, "setup" | "monthly">,
  rate: number,
): { net: number; tax: number; total: number } {
  const lines = [offer.setup.price, offer.monthly.price];
  const netCents = lines.reduce(
    (sum, price) => sum + Math.round(price * 100),
    0,
  );
  const taxCents = lines.reduce(
    (sum, price) => sum + Math.round(price * 100 * rate),
    0,
  );
  return {
    net: netCents / 100,
    tax: taxCents / 100,
    total: (netCents + taxCents) / 100,
  };
}
