import { describe, expect, it } from "vitest";

import { VatTreatment } from "@/tax/compliance/enum";
import { DATEV_CHARTS } from "@/tax/compliance/profiles";

import { saleCodes, splitTax } from "../shared/tax-accounts";
import { DATEV_AUTOMATIC } from "./datev";
import { CHART_POSTING, TEMPLATE_NODES } from "./nodes";

describe.each(DATEV_CHARTS)("%s", (chart) => {
  const nodes = TEMPLATE_NODES[chart];
  const posting = CHART_POSTING[chart];
  const postable = new Map(
    nodes.filter((node) => node.isPostable).map((node) => [node.code, node]),
  );

  it("has four-digit accounts, each once, below a class", () => {
    expect(new Set(nodes.map(({ code }) => code)).size).toBe(nodes.length);
    for (const node of postable.values()) {
      expect(node.code).toMatch(/^\d{4}$/u);
      expect(nodes.some(({ code }) => code === node.parentCode)).toBe(true);
    }
  });

  it("posts only to accounts it has, of the right type", () => {
    for (const [subtype, code] of Object.entries(posting?.defaults ?? {})) {
      expect([code, postable.get(code)?.subtype]).toEqual([code, subtype]);
    }
    const codes = [
      posting?.smallBusinessRevenue,
      posting?.reverseChargeTax,
      posting?.discountReceived,
      posting?.yearEnd.result,
      ...(posting?.yearEnd.incomeTaxes ?? []),
      ...(posting?.purchases ?? []).map(({ tax }) => tax),
      ...[
        ...(posting?.sales ?? []),
        ...Object.values(posting?.salesByTreatment ?? {}),
      ].flatMap(({ revenue, tax }) => (tax ? [revenue, tax] : [revenue])),
    ];
    for (const code of codes) {
      expect([code, code !== undefined && postable.has(code)]).toEqual([
        code,
        true,
      ]);
    }
  });

  it("books a taxed sale on the automatic account of its rate", () => {
    for (const rate of [0.19, 0.07, 0]) {
      const { revenue = "" } = posting ? saleCodes(posting, { rate }) : {};
      expect(DATEV_AUTOMATIC[chart].get(revenue)).toEqual({
        side: "sales",
        rate,
      });
    }
  });
});

it("finds the accounts of a sale by rate, treatment and regime", () => {
  const skr03 = CHART_POSTING.DE_SKR03;
  const skr04 = CHART_POSTING.DE_SKR04;
  if (!skr03 || !skr04) {
    throw new Error("charts without posting rules");
  }
  expect(saleCodes(skr03, { rate: 0.19 })).toEqual({
    revenue: "8400",
    tax: "1776",
  });
  // Expense lines store the rate in percent.
  expect(saleCodes(skr04, { rate: 7 })).toEqual({
    revenue: "4300",
    tax: "3801",
  });
  expect(
    saleCodes(skr03, {
      rate: 0,
      treatment: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
    }),
  ).toEqual({ revenue: "8336" });
  expect(saleCodes(skr04, { rate: 0, smallBusiness: true })).toEqual({
    revenue: "4184",
  });
  expect(saleCodes(skr03, { rate: 0.16 })).toEqual({});
});

it("splits tax to the cent and leaves one account as it is", () => {
  expect(
    splitTax(
      [
        { accountNodeId: "a", weight: 1 },
        { accountNodeId: "b", weight: 1 },
        { accountNodeId: "a", weight: 1 },
      ],
      100,
    ),
  ).toEqual([
    { accountNodeId: "a", part: 67 },
    { accountNodeId: "b", part: 33 },
  ]);
  expect(splitTax([{ accountNodeId: undefined, weight: 5 }], 45_600)).toEqual([
    { accountNodeId: undefined, part: 45_600 },
  ]);
  expect(splitTax([], 0)).toEqual([]);
});
