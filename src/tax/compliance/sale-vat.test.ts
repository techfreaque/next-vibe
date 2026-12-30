import { describe, expect, it } from "bun:test";

import { aggregateOss, parseOssPeriod } from "../international/shared/calculator";
import { VatTreatment } from "./enum";
import { getCountryProfile } from "./profiles";
import { decideSaleVat, vatInsideGross } from "./sale-vat";

const none = { previousYearCents: 0, currentYearCents: 0 };
const decide = (
  customerCountry: string | null,
  extra: Partial<Parameters<typeof decideSaleVat>[0]> = {},
): ReturnType<typeof decideSaleVat> =>
  decideSaleVat({
    profile: getCountryProfile("DE"),
    customerCountry,
    customerVatId: null,
    day: "2026-11-05",
    grossEurCents: 2_000,
    turnover: none,
    ...extra,
  });

describe("VAT of a sale by customer", () => {
  it("taxes Germany and small EU consumer sales at 19 % at home", () => {
    expect(decide("DE")).toEqual({
      treatment: VatTreatment.DOMESTIC,
      rate: 0.19,
      taxCountry: "DE",
      basis: "home",
    });
    expect(decide("fr")?.basis).toBe("euConsumerBelowThreshold");
    expect(decide("FR")?.rate).toBe(0.19);
    expect(vatInsideGross(2_000, 0.19)).toBe(319);
  });

  it("switches to the customer's rate with the sale that crosses EUR 10,000", () => {
    const at = (currentYearCents: number): string | undefined =>
      decide("FR", { turnover: { previousYearCents: 0, currentYearCents } })
        ?.basis;
    // EUR 20.00 gross is EUR 16.81 net.
    expect(at(1_000_000 - 1_681)).toBe("euConsumerBelowThreshold");
    expect(at(1_000_000 - 1_680)).toBe("euConsumerOss");
    const lastYear = decide("FR", {
      turnover: { previousYearCents: 1_000_001, currentYearCents: 0 },
    });
    expect(lastYear).toEqual({
      treatment: VatTreatment.EU_OSS,
      rate: 0.2,
      taxCountry: "FR",
      basis: "euConsumerOss",
    });
    // Home sales never move abroad.
    expect(
      decide("DE", {
        turnover: { previousYearCents: 2_000_000, currentYearCents: 0 },
      })?.basis,
    ).toBe("home");
  });

  it("separates EU businesses, customers outside the EU and unknown countries", () => {
    expect(decide(null, { customerVatId: "ATU12345678" })).toEqual({
      treatment: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
      rate: 0,
      taxCountry: "AT",
      basis: "euBusiness",
    });
    expect(decide("DE", { customerVatId: "DE123456789" })?.basis).toBe("home");
    expect(decide("AT", { customerVatId: "??" })?.basis).toBe(
      "euConsumerBelowThreshold",
    );
    for (const country of ["US", "GB", "CH"]) {
      expect(decide(country)).toMatchObject({
        treatment: VatTreatment.SERVICES_OUTSIDE_EU,
        rate: 0,
      });
    }
    expect(decide("MC")?.taxCountry).toBe("DE");
    expect(decide(null)).toMatchObject({ rate: 0.19, basis: "countryUnknown" });
  });

  it("works for other EU sellers and leaves sellers without rules alone", () => {
    expect(decide("DE", { profile: getCountryProfile("AT") })?.rate).toBe(0.2);
    expect(decide("DE", { profile: getCountryProfile("US") })).toBeNull();
  });

  it("keeps sales with the seller's own VAT out of the OSS return", () => {
    const period = parseOssPeriod("2026-Q4", false);
    expect(period).not.toBeNull();
    if (!period) {
      return;
    }
    const sale = {
      currency: "EUR",
      customerCountry: "CY",
      customerVatId: null,
      vatCharged: true,
      supplyDate: "2026-11-05",
      correctsSupplyDate: null,
      importedGoods: false,
      lines: [{ taxRate: 0.19, taxAmount: 3.19, lineTotal: 20 }],
    };
    const result = aggregateOss(
      [
        { ...sale, id: "below", homeVat: true },
        { ...sale, id: "oss", homeVat: false },
      ],
      "UNION",
      "DE",
      period,
    );
    expect(result.rows.map((row) => row.documentCount)).toEqual([1]);
    expect(result.excluded.NOT_TAXED).toBe(1);
  });
});
