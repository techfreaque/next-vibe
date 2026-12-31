"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { useState } from "react";

import { scopedTranslation } from "@/credits/account/i18n";
import {
  PriceCatalog,
  type PriceList,
  PriceNote,
} from "@/credits/price-catalog";

import { SubscriptionFrame } from "../_components/frame";

export function PricesPageClient({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [list, setList] = useState<PriceList>("text");
  return (
    <SubscriptionFrame locale={locale} active="prices" title={t("pricesTitle")}>
      <PriceNote
        locale={locale}
        list={list}
        className="mt-3 max-w-2xl text-base md:text-lg"
      />
      <Div className="mt-5 sm:mt-8 md:mt-10">
        <PriceCatalog locale={locale} search onShow={setList} />
      </Div>
    </SubscriptionFrame>
  );
}
