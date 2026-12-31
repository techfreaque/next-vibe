/**
 * Server loader for the key-fact block. Every value comes from the same
 * sources the comparison pages and the price list use (model registry + env
 * availability, products, free-credit constants, API rule, checkout
 * providers), so the facts cannot drift from what people pay.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";

import { getApiAccessPrices } from "@/api-keys/access";
import { buildPublicApiBaseUrl } from "@/api-keys/coding-tools";
import { FOUNDED_YEAR } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { ProductIds, productsRepository } from "@/products/platform-products";

import {
  loadUsFacts,
  type UsFacts,
  usParams,
} from "../../compare/_shared/us-facts";
import { scopedTranslation } from "./i18n";
import { KEY_FACT_IDS, type KeyFact } from "./key-facts";

export async function loadKeyFacts(
  locale: CountryLanguage,
): Promise<KeyFact[]> {
  return buildKeyFacts(locale, await loadUsFacts(locale));
}

export function buildKeyFacts(
  locale: CountryLanguage,
  facts: UsFacts,
): KeyFact[] {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const pack = productsRepository.getProducts(locale)[ProductIds.CREDIT_PACK];
  const vars = {
    ...usParams(facts),
    // Whole prices read cleaner in a one-line fact ("$5", not "$5.00").
    packPrice: getApiAccessPrices(locale).packPrice,
    modelCount: facts.catalogChatCount,
    labCount: facts.catalogChatLabCount,
    currentCount: facts.modelCount,
    creditValue: formatCurrency(
      pack.price / pack.credits,
      pack.currency,
      locale,
    ),
    apiBaseUrl: buildPublicApiBaseUrl(
      configT("websiteUrl").replace(/\/+$/, ""),
      locale,
    ),
    foundedYear: FOUNDED_YEAR,
  };
  // Without UncensoredLM live, the two-kinds fact would name a missing model.
  const hasOwnModel = facts.ownModelName !== "";
  return KEY_FACT_IDS.map((id) => ({
    id,
    text:
      id === "kinds" && !hasOwnModel
        ? t("facts.kindsRefusalsOnly", vars)
        : t(`facts.${id}`, vars),
  }));
}
