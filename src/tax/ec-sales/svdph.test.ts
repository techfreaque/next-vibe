import { describe, expect, it } from "bun:test";

import { VatTreatment } from "../compliance/enum";
import type {
  LegalSnapshot,
  PartySnapshot,
} from "../compliance/legal-snapshot";
import { CompanyTaxRegime } from "../regime/enum";
import { VatXmlValidation } from "../vat-return/enum";
import { validateVatFilingXml } from "../vat-return/xml-validation";
import { type EcSale, isForeignRecipient, supplyTaxPoint } from "./evidence";
import { svdphExampleXml } from "./fixtures/example";
import {
  buildSlovakFilingXml,
  loadSlovakSchema,
  prepareSlovakFiling,
  slovakWholeEuro,
} from "./svdph";

const party: PartySnapshot = {
  name: "Dunaj & synovia",
  addressLine1: "Námestie 1",
  addressLine2: null,
  city: "Bratislava",
  postalCode: "81101",
  country: "SK",
  registrationNumber: null,
  taxId: null,
  vatNumber: "SK2020273893",
  email: null,
};
const legal: LegalSnapshot = {
  version: 1,
  country: "SK",
  regime: CompanyTaxRegime.STANDARD,
  treatment: VatTreatment.EU_GOODS_EXEMPT,
  issueDate: "2024-02-20",
  supplyDate: "2024-02-20",
  issuer: party,
  customer: { ...party, country: "DE", vatNumber: "DE123456789" },
  notes: [],
};
const goods: EcSale = {
  document: {
    invoiceId: "00000000-0000-4000-8000-000000000001",
    invoiceNumber: "TEST-1",
    originalInvoiceId: null,
    date: "2024-02-20",
  },
  legal,
  issuerVatId: "SK2020273893",
  recipientVatId: "DE123456789",
  date: "2024-02-20",
  currency: "EUR",
  category: "goods",
  cents: 2524,
};

describe("Official SVDPHv20", () => {
  it("uses the authority’s date basis, UK transition and signed euro rounding", () => {
    const supply = { supplyDate: "2024-01-30", issueDate: "2024-02-17" };
    expect(supplyTaxPoint("goods", supply, true)).toBe("2024-02-15");
    expect(
      supplyTaxPoint("goods", { ...supply, issueDate: "2024-02-12" }, true),
    ).toBe("2024-02-12");
    expect(supplyTaxPoint("services", supply, true)).toBe("2024-01-30");
    expect(supplyTaxPoint("triangular", supply, true)).toBe("2024-01-30");

    expect(
      isForeignRecipient("GB123456789", "SK", "services", "2020-12-31"),
    ).toBe(true);
    expect(isForeignRecipient("GB123456789", "SK", "goods", "2021-01-01")).toBe(
      false,
    );
    expect(isForeignRecipient("XI123456789", "SK", "goods", "2021-01-01")).toBe(
      true,
    );
    expect(
      isForeignRecipient("XI123456789", "SK", "services", "2021-01-01"),
    ).toBe(false);
    expect(
      isForeignRecipient("SK2021869234", "SK", "goods", "2024-01-30"),
    ).toBe(false);

    expect(
      [49, 50, 149, 150, -49, -50, -149, -150].map(slovakWholeEuro),
    ).toEqual([0, 1, 1, 2, 0, -1, -1, -2]);
  });

  it("validates the generated multi-page document and rejects an invalid or partial payload", async () => {
    const others: EcSale[] = Array.from({ length: 10 }, (_, index) => ({
      ...goods,
      recipientVatId: `FRAB12345678${index}`,
      cents: 100,
    }));
    const input = {
      sales: [
        goods,
        { ...goods, cents: 2526 },
        { ...goods, category: "services" as const, cents: -250 },
        { ...goods, category: "triangular" as const, cents: 949 },
        ...others,
      ],
      period: { year: 2024, month: 2 },
      preparedOn: "2024-03-05",
    };
    const schema = await loadSlovakSchema();
    const xml = buildSlovakFilingXml(input);
    expect(schema).not.toBeNull();
    expect(xml).not.toBeNull();
    if (!schema || !xml) {
      return;
    }
    expect(xml).toContain("<celkovaHodnota>67</celkovaHodnota>");
    expect(xml).toContain("<riadok>Dunaj &amp; synovia</riadok>");
    expect(xml).toContain(
      "<mesiac>02</mesiac><stvrtrok></stvrtrok><rok>2024</rok>",
    );
    expect(xml).toContain("<hodnota>51</hodnota><kod></kod>");
    expect(xml).toContain("<hodnota>-3</hodnota><kod>2</kod>");
    expect(xml).toContain("<hodnota>9</hodnota><kod>1</kod>");
    expect(xml.match(/<strana>/g)).toHaveLength(2);
    expect(xml.match(/<zaznam>/g)).toHaveLength(24);
    expect(xml.match(/<zaznamCast2>/g)).toHaveLength(24);
    expect(await prepareSlovakFiling(input)).toMatchObject({
      schemaVersion: "SVDPHv20",
      fileName: "SVDPHv20_2024-02.xml",
      xml,
    });
    expect(await validateVatFilingXml(xml, schema)).toBe(
      VatXmlValidation.VALID,
    );
    expect(
      await validateVatFilingXml(
        xml.replace(/<zaznam>.*?<\/zaznam>/, ""),
        schema,
      ),
    ).toBe(VatXmlValidation.INVALID);
    expect(
      await validateVatFilingXml("<dokument><telo/></dokument>", schema),
    ).toBe(VatXmlValidation.INVALID);
    expect(
      await validateVatFilingXml(
        `<!DOCTYPE dokument [<!ENTITY x "x">]>${xml}`,
        schema,
      ),
    ).toBe(VatXmlValidation.INVALID);
  });
});

describe("Original statement zero-line review", () => {
  it("omits an exact same-period offset while preserving unrelated nonzero rows", () => {
    const input = {
      sales: [
        goods,
        { ...goods, cents: -goods.cents },
        { ...goods, recipientVatId: "CZ12345678", cents: 100 },
      ],
      period: { year: 2024, quarter: 1 },
      preparedOn: "2024-04-04",
    };
    const xml = buildSlovakFilingXml(input);
    expect(xml).toContain(
      "<mesiac></mesiac><stvrtrok>1</stvrtrok><rok>2024</rok>",
    );
    expect(xml).toContain("<idCislo>12345678</idCislo><hodnota>1</hodnota>");
    expect(xml).not.toContain("<idCislo>123456789</idCislo>");
    expect(xml).not.toContain("<hodnota>0</hodnota>");
    expect(
      buildSlovakFilingXml({ ...input, sales: input.sales.slice(0, 2) }),
    ).toBeNull();
    expect(buildSlovakFilingXml({ ...input, sales: [] })).toBeNull();
  });

  it("withholds rounded-away activity but accepts negative corrections and offsetting recipients", () => {
    const input = {
      period: { year: 2024, month: 3 },
      preparedOn: "2024-04-04",
    };
    expect(
      buildSlovakFilingXml({ ...input, sales: [{ ...goods, cents: 49 }] }),
    ).toBeNull();
    expect(
      buildSlovakFilingXml({
        ...input,
        sales: [goods, { ...goods, recipientVatId: "CZ12345678", cents: -49 }],
      }),
    ).toBeNull();
    const credit = { ...goods, date: "2024-03-01", cents: -100 };
    expect(buildSlovakFilingXml({ ...input, sales: [credit] })).toContain(
      "<celkovaHodnota>-1</celkovaHodnota>",
    );
    const opposite = {
      ...goods,
      date: "2024-03-01",
      recipientVatId: "CZ12345678",
      cents: 100,
    };
    const xml = buildSlovakFilingXml({ ...input, sales: [credit, opposite] });
    expect(xml).toContain("<celkovaHodnota>0</celkovaHodnota>");
    expect(xml).toContain("<hodnota>-1</hodnota>");
    expect(xml).toContain("<hodnota>1</hodnota>");
    expect(xml).not.toContain("<hodnota>0</hodnota>");
  });

  it("validates the complete POST response example against the packaged XSD", async () => {
    const schema = await loadSlovakSchema();
    expect(schema).not.toBeNull();
    if (schema) {
      expect(await validateVatFilingXml(svdphExampleXml, schema)).toBe(
        VatXmlValidation.VALID,
      );
    }
  });
});
