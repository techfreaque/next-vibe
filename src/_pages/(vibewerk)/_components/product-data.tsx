import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import type { JSX } from "react";

import { organizationId, pageUrl } from "@/seo/page-structured-data";

import { scopedTranslation } from "../i18n";
import { prices, PRICES_PATH } from "../offer";
import { site } from "../site";

/** What we sell, with the net prices the page shows, for search engines. */
export function ProductData({
  locale,
  description,
}: {
  locale: CountryLanguage;
  description: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const price = {
    priceCurrency: prices.currency,
    valueAddedTaxIncluded: false,
  };
  return (
    <JsonLd
      id="product-structured-data"
      data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "@id": `https://${site.domain}/#app`,
        name: site.name,
        url: pageUrl(locale, ""),
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@id": organizationId(locale) },
        offers: (
          [
            ["cloud", prices.ourServerMonthly],
            ["server", prices.yourServerMonthly],
          ] as const
        ).map(([key, monthly]) => ({
          "@type": "Offer",
          name: t(`prices.${key}.name`),
          description: t(`prices.${key}.text`),
          url: pageUrl(locale, `/${PRICES_PATH}`),
          price: monthly,
          priceCurrency: prices.currency,
          seller: { "@id": organizationId(locale) },
          priceSpecification: [
            {
              "@type": "UnitPriceSpecification",
              ...price,
              price: monthly,
              unitCode: "MON",
            },
            {
              "@type": "UnitPriceSpecification",
              ...price,
              name: t("prices.setup"),
              price: prices.setup,
            },
          ],
        })),
      }}
    />
  );
}
