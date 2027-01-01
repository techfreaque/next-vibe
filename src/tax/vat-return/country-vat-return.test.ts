import { describe, expect, it } from "bun:test";

import { getCountryProfile } from "../compliance/profiles";
import { buildAtUva } from "./at-uva";
import {
  buildDeAnnual,
  buildDeSmallBusinessAnnual,
  buildDeUstva,
  buildSmallBusinessEurSummary,
  elsterZeitraum,
} from "./de-ustva";
import { VatXmlValidation } from "./enum";
import { buildGenericVatReturn } from "./generic-vat";
import { prepareVatXmlExport } from "./xml-validation";

describe("German UStVA and § 19 Kleinunternehmer EÜR", () => {
  it("computes UStVA Kennzahlen and exports the file for the portal and CSV", async () => {
    expect(elsterZeitraum({ year: 2026, month: 11 })).toBe("11");
    expect(elsterZeitraum({ year: 2026, quarter: 4 })).toBe("44");

    const res = buildDeUstva(
      [
        {
          direction: "sales",
          rate: 0.19,
          taxableAmount: 1000.9,
          taxAmount: 190.17,
        },
        { direction: "sales", rate: 0.07, taxableAmount: 200, taxAmount: 14 },
        {
          direction: "purchases",
          rate: 0.19,
          taxableAmount: 300,
          taxAmount: 57,
        },
        {
          direction: "reverseCharge",
          rate: 0.19,
          taxableAmount: 100,
          taxAmount: 19,
        },
      ],
      {
        euGoods: 500,
        exports: 250,
        otherExempt: 0,
        euServicesReverseCharge: 400,
        taxableAbroad: 150,
      },
      {
        companyName: "Muster GmbH",
        steuernummer: "12/345/67890",
        vatId: "DE123456789",
        street: "Hauptstrasse 1",
        postalCode: "10115",
        city: "Berlin",
        region: "Berlin",
        phone: null,
        email: "tax@muster.de",
      },
      { year: 2026, month: 11 },
      "2026-11",
    );

    const byLine = new Map(res.lines.map((l) => [l.line, l]));
    expect(byLine.get("Kz 81")?.base).toBe(1000);
    expect(byLine.get("Kz 81")?.amount).toBe(190.17);
    expect(byLine.get("Kz 86")?.base).toBe(200);
    expect(byLine.get("Kz 86")?.amount).toBe(14);
    expect(byLine.get("Kz 41")?.base).toBe(500);
    expect(byLine.get("Kz 43")?.base).toBe(250);
    // Official form 2026: line 35 = Kz 21 (§ 18b), line 36 = Kz 45 (other abroad)
    expect(byLine.get("Kz 21")?.base).toBe(400);
    expect(byLine.get("Kz 45")?.base).toBe(150);
    expect(res.elsterXml).toContain("<Kz21>400</Kz21>");
    expect(res.elsterXml).toContain("<Kz45>150</Kz45>");
    expect(byLine.get("Kz 66")?.amount).toBe(57);
    expect(byLine.get("Kz 67")?.amount).toBe(19);
    // Output: 190.17 + 14 + 19 = 223.17; Input: 57 + 19 = 76; Net: 147.17
    expect(byLine.get("Kz 83")?.amount).toBe(147.17);
    expect(res.taxNumber).toBe("usable");
    expect(res.elsterXml).toContain("<Steuernummer>1112034567890</Steuernummer>");
    expect(res.elsterXml).toContain("<Kz81>1000</Kz81>");
    expect(res.elsterXml).toContain("<Kz83>147.17</Kz83>");
    expect(res.csv).toContain("Kz 81");
    const annual = buildDeAnnual(res);
    expect(annual.lines.map(({ line }) => line)).toEqual([
      "Kz 177",
      "Kz 275",
      "Kz 741",
      "Kz 237",
      "Kz 721",
      "Kz 205",
      "Kz 286/287",
      "Kz 846/847",
      "Kz 877/878",
      "Kz 320",
      "Kz 467",
      "Kz 816",
    ]);
    expect(annual.lines.at(-1)?.amount).toBe(147.17);
    const xmlExport = await prepareVatXmlExport(
      getCountryProfile("DE"),
      "2026-11-01",
      "2026-11-30",
      () => ({ xml: res.elsterXml, fileName: res.elsterFileName }),
    );
    expect(xmlExport).toEqual({
      kvFileName: res.elsterFileName,
      kvXml: res.elsterXml,
      xmlValidation: VatXmlValidation.PORTAL_UPLOAD,
    });
  });

  it("keeps Kleinunternehmer tax payable and separates EU and third-country purchases", () => {
    const rows: Parameters<typeof buildDeUstva>[0] = [
      {
        direction: "reverseCharge",
        rate: 0.19,
        taxableAmount: 120,
        taxAmount: 22.8,
        reverseChargeScope: "eu",
        reverseChargeDeductible: false,
      },
      {
        direction: "reverseCharge",
        rate: 0.19,
        taxableAmount: 50,
        taxAmount: 9.5,
        reverseChargeScope: "thirdCountry",
        reverseChargeDeductible: false,
      },
    ];
    const result = buildDeUstva(
      rows,
      { euGoods: 0, exports: 0, otherExempt: 0, euServicesReverseCharge: 0, taxableAbroad: 0 },
      {
        companyName: "Small Business",
        steuernummer: "1121081508150",
        vatId: null,
        street: null,
        postalCode: null,
        city: null,
        region: null,
        phone: null,
        email: null,
      },
      { year: 2026, quarter: 4 },
      "2026-Q4",
    );
    expect(result.elsterXml).toContain("<Kz46>120</Kz46>");
    expect(result.elsterXml).toContain("<Kz85>9.50</Kz85>");
    expect(result.elsterXml).not.toContain("<Kz67>");
    expect(result.elsterXml).toContain("<Kz83>32.30</Kz83>");
    const annual = buildDeSmallBusinessAnnual(rows, "2026");
    expect(annual.csv).toContain('"Kz 846/847"');
    expect(annual.csv).toContain('"Kz 877/878"');
    expect(annual.lines.at(-1)?.amount).toBe(32.3);
  });

  it("builds § 19 UStG EÜR summary with revenue, expenses and net surplus", () => {
    const eur = buildSmallBusinessEurSummary(
      [
        {
          code: "8195",
          name: "Erlöse Kleinunternehmer § 19 UStG",
          kind: "revenue",
          amount: 4200,
        },
        { code: "4980", name: "Betriebsbedarf", kind: "expense", amount: 850 },
        {
          code: "4970",
          name: "Nebenkosten des Geldverkehrs",
          kind: "expense",
          amount: 50,
        },
      ],
      "2026-11",
      "DE",
    );
    expect(eur.totalRevenue).toBe(4200);
    expect(eur.totalExpenses).toBe(900);
    expect(eur.netSurplus).toBe(3300);
    expect(eur.csv).toContain("EÜR-G");
    expect(eur.csvFileName).toBe("EUR_Summary_DE_2026-11.csv");
  });
});

describe("Austrian UVA (U30)", () => {
  it("computes Austrian U30 Kennzahlen and exports FinanzOnline XML as a draft", async () => {
    const res = buildAtUva(
      [
        { direction: "sales", rate: 0.2, taxableAmount: 1000, taxAmount: 200 },
        { direction: "sales", rate: 0.1, taxableAmount: 300, taxAmount: 30 },
        {
          direction: "purchases",
          rate: 0.2,
          taxableAmount: 400,
          taxAmount: 80,
        },
      ],
      { euGoods: 200, exports: 0, otherExempt: 0, euServicesReverseCharge: 0, taxableAbroad: 0 },
      { companyName: "Alpen GmbH", taxId: "12-345/6789", vatId: "ATU12345678" },
      { year: 2026, quarter: 4 },
      "2026-Q4",
    );
    const byLine = new Map(res.lines.map((l) => [l.line, l]));
    expect(byLine.get("Kz 000")?.base).toBe(1500);
    expect(byLine.get("Kz 022")?.amount).toBe(200);
    expect(byLine.get("Kz 029")?.amount).toBe(30);
    expect(byLine.get("Kz 060")?.amount).toBe(80);
    expect(byLine.get("Kz 095")?.amount).toBe(150);
    expect(res.missingVatId).toBe(false);
    expect(res.xml).toContain('<ERKLAERUNG art="U30">');
    expect(res.xml).toContain("<KZ095>150.00</KZ095>");
    const xmlExport = await prepareVatXmlExport(
      getCountryProfile("AT"),
      "2026-10-01",
      "2026-12-31",
      () => ({ xml: res.xml, fileName: res.xmlFileName }),
    );
    expect(xmlExport.kvFileName).toEndWith(".draft.xml");
    expect(xmlExport.kvXml).toBe(res.xml);
    expect(xmlExport.xmlValidation).toBe(VatXmlValidation.DRAFT_ONLY);
  });
});

describe("Generic country VAT return", () => {
  it("groups output VAT by rate and computes net VAT payable", () => {
    const res = buildGenericVatReturn(
      [
        { direction: "sales", rate: 0.21, taxableAmount: 500, taxAmount: 105 },
        {
          direction: "purchases",
          rate: 0.21,
          taxableAmount: 200,
          taxAmount: 42,
        },
      ],
      { euGoods: 0, exports: 100, otherExempt: 0, euServicesReverseCharge: 0, taxableAbroad: 0 },
      "NL",
      "EUR",
      "2026-11",
    );
    const byLine = new Map(res.lines.map((l) => [l.line, l]));
    expect(byLine.get("OUT-21%")?.amount).toBe(105);
    expect(byLine.get("IN-VAT")?.amount).toBe(42);
    expect(byLine.get("NET-VAT")?.amount).toBe(63);
    expect(res.csvFileName).toBe("VAT_Return_NL_2026-11.csv");
  });
});
