import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { getCountryProfile } from "@/tax/compliance/profiles";

import { MAX_SOURCE_BYTES } from "./limits";
import { draftInput, matchesSourceCompany, matchSupplier } from "./mapping";
import { parsePohoda } from "./pohoda";
import { documentFingerprint, readReview, signReview } from "./review-token";

const fixture = readFileSync(
  new URL("./fixtures/received-invoice-v2.xml", import.meta.url),
  "utf8",
);
const windows = readFileSync(
  new URL("./fixtures/received-invoice-v2-cp1250.b64", import.meta.url),
  "ascii",
).replace(/\s/gu, "");
const base64 = (value: string): string => Buffer.from(value).toString("base64");
const profile = getCountryProfile("SK");
const parse = (
  xml: string,
  currency = "EUR",
  country = "SK",
): ReturnType<typeof parsePohoda> =>
  parsePohoda(base64(xml), currency, getCountryProfile(country));

describe("POHODA 2.0 received invoices", () => {
  it("preserves source bytes, identifiers and exact source totals in both encodings", () => {
    const utf8 = parse(fixture);
    const cp1250 = parsePohoda(windows, "EUR", profile);
    expect(utf8?.rows).toEqual(cp1250?.rows);
    expect(utf8?.provenance.sha256).toBe(
      createHash("sha256").update(fixture).digest("hex"),
    );
    expect(cp1250?.provenance.sha256).toBe(
      createHash("sha256").update(Buffer.from(windows, "base64")).digest("hex"),
    );
    expect(cp1250?.provenance.encoding).toBe("windows-1250");
    const row = utf8?.rows[0];
    expect(row).toMatchObject({
      sourceItemId: "received",
      issue: null,
      document: {
        sourceId: "41",
        externalId: { id: "EXT-44", system: "archive" },
        bookNumber: "PF-2026-041",
        supplierNumber: "SUP-26-41",
        variableSymbol: "000041",
        date: "2026-01-15",
        taxDate: "2026-01-12",
        currency: "EUR",
        supplier: {
          name: "Žitný & syn",
          addressBookId: "32",
          taxId: "2020765512",
          vatId: "SK2020765512",
        },
        buyer: { name: "Vzorová firma", registration: "12345678" },
        totals: { net: 102.5, tax: 23, gross: 125.5 },
        taxBreakdown: [
          { band: "none", net: 2.5, tax: 0, gross: 2.5 },
          { band: "high", net: 100, tax: 23, gross: 123 },
        ],
      },
    });
    if (row?.document) {
      expect(draftInput(row.document)).toMatchObject({
        input: {
          billNumber: "SUP-26-41",
          lineItems: [{ taxRate: 0.23 }, { taxRate: 0 }],
        },
      });
    }
  });

  it("rejects undefined Windows-1250 bytes without replacing invoice text", () => {
    const bytes = Buffer.from(windows, "base64");
    const start = bytes.indexOf(Buffer.from("Poplatok"));
    expect(start).toBeGreaterThan(0);
    bytes[start] = 0x81;
    expect(parsePohoda(bytes.toString("base64"), "EUR", profile)).toBeNull();
  });

  it("recognizes namespaces independently of prefixes and both versioned envelopes", () => {
    expect(
      parse(
        fixture
          .replaceAll("inv:", "invoice:")
          .replace("xmlns:inv=", "xmlns:invoice="),
      )?.rows,
    ).toEqual(parse(fixture)?.rows);
    const dataPack = fixture
      .replace("xmlns:rsp=", "xmlns:dat=")
      .replace("version_2/response.xsd", "version_2/data.xsd")
      .replaceAll("rsp:responsePackItem", "dat:dataPackItem")
      .replaceAll("rsp:responsePack", "dat:dataPack")
      .replaceAll(' state="ok"', "")
      .replace(' ico="12345678"', ' ico="12345678" application="POHODA"')
      .replace(/<\/?lst:listInvoice[^>]*>/gu, "");
    expect(parse(dataPack)?.rows).toEqual(parse(fixture)?.rows);
    expect(parse(dataPack)?.provenance.envelope).toBe("dataPack");
    expect(
      parse(
        fixture.replaceAll("version_2/invoice.xsd", "version_1/invoice.xsd"),
      )?.rows[0]?.issue,
    ).toBe("fields");
    expect(
      parse(
        fixture.replace(
          'version="2.0" id="received-export"',
          'version="1.0" id="received-export"',
        ),
      ),
    ).toBeNull();
  });

  it("keeps country and accounting capabilities independent from XML recognition", () => {
    const source = fixture.replace("<inv:percentVAT>23</inv:percentVAT>", "");
    expect(parse(source)?.rows[0]?.document?.lines[0]?.taxRate).toBe(0.23);
    expect(parse(source, "USD", "US")?.rows[0]?.issue).toBe("mapping");
    const generic = parse(fixture, "USD", "US");
    const czech = parse(fixture, "CZK", "CZ");
    expect(generic?.rows[0]?.document?.currency).toBe("USD");
    expect(czech?.rows[0]?.document?.currency).toBe("CZK");
    const invoice = czech?.rows[0]?.document;
    if (invoice) {
      expect(draftInput(invoice)).toEqual({ issue: "currency" });
    }
  });

  it("blocks both copies of a repeated record even when one has an invalid date", () => {
    const invoice = /<inv:invoice version="2.0">[\s\S]*?<\/inv:invoice>/u.exec(
      fixture,
    )?.[0];
    expect(invoice).toBeTruthy();
    if (!invoice) {
      return;
    }
    const repeated = fixture.replace(
      "</lst:listInvoice>",
      `${invoice.replace("2026-01-15", "2026-02-29")}</lst:listInvoice>`,
    );
    const rows = parse(repeated)?.rows;
    expect(rows?.map(({ issue }) => issue)).toEqual(["duplicate", "duplicate"]);
  });

  it.each([
    ["invalid calendar date", "2026-01-15", "2026-02-29", "date"],
    [
      "foreign currency mapping",
      "<inv:invoiceSummary>",
      "<inv:invoiceSummary><inv:foreignCurrency/>",
      "amount",
    ],
    [
      "stock mapping",
      "<inv:invoiceItem>",
      "<inv:invoiceItem><inv:stockItem/>",
      "mapping",
    ],
    [
      "invalid tax amount",
      "<typ:priceHighVAT>23.00",
      "<typ:priceHighVAT>22.00",
      "amount",
    ],
    [
      "unbalanced line",
      "<typ:priceSum>123.00",
      "<typ:priceSum>123.01",
      "amount",
    ],
    ["nonzero rounding", "<typ:priceRound>0", "<typ:priceRound>0.01", "amount"],
    [
      "duplicate field",
      "<inv:dateTax>",
      "<inv:date>2026-01-15</inv:date><inv:dateTax>",
      "mapping",
    ],
    ["duplicate line ID", "<inv:id>53", "<inv:id>52", "duplicate"],
    [
      "unsupported record type",
      "receivedInvoice",
      "receivedCreditNotice",
      "kind",
    ],
  ])("rejects %s", (_label, target, replacement, issue) => {
    expect(parse(fixture.replace(target, replacement))?.rows[0]).toMatchObject({
      issue,
      document: null,
    });
  });

  it("rejects malformed or oversized XML and disables external and custom entities", () => {
    const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
    for (const xml of [
      fixture.replace(
        declaration,
        `${declaration}<!DOCTYPE rsp:responsePack SYSTEM "https://example.test/a.dtd">`,
      ),
      fixture.replace(
        declaration,
        `${declaration}<!DOCTYPE rsp:responsePack [<!ENTITY x SYSTEM "file:///etc/hostname">]>`,
      ),
      fixture.replace("Žitný &amp; syn", "Žitný &external; syn"),
      fixture.replace("Žitný &amp; syn", "Žitný &#0; syn"),
      fixture.replace("Žitný &amp; syn", "Žitný & syn"),
      fixture.replace('id="received-export"', 'id="received-export"id="other"'),
      fixture.replace(
        'id="received-export"',
        'id="received-export"ico="12345678"',
      ),
      fixture.replace(
        'id="received-export"',
        'id="received-export" ico="12345678"',
      ),
      fixture.replace("</rsp:responsePack>", "</rsp:responsePackItem>"),
      fixture.replace("UTF-8", "UTF-16"),
      fixture + "<other/>",
      fixture + " ".repeat(MAX_SOURCE_BYTES),
    ]) {
      expect(parse(xml)).toBeNull();
    }
  });

  it("matches source company and stable supplier identities without a name-only fallback", () => {
    const parsed = parse(fixture);
    const invoice = parsed?.rows[0]?.document;
    expect(invoice).toBeTruthy();
    if (!invoice || !parsed) {
      return;
    }
    const company = {
      name: "Vzorová firma",
      registrationNumber: "12345678",
      currency: "EUR",
      country: "SK",
      taxId: null,
      vatNumber: null,
    };
    expect(
      matchesSourceCompany(company, parsed.provenance, invoice.buyer),
    ).toBe(true);
    expect(
      matchesSourceCompany(
        { ...company, registrationNumber: "87654321" },
        parsed.provenance,
        invoice.buyer,
      ),
    ).toBe(false);
    const vendor = {
      id: crypto.randomUUID(),
      name: "Updated supplier",
      vatNumber: " sk 2020765512 ",
      taxId: "2020765512",
      country: null,
    };
    expect(matchSupplier(invoice.supplier, [vendor])).toEqual(vendor);
    expect(
      matchSupplier(invoice.supplier, [
        vendor,
        { ...vendor, id: crypto.randomUUID() },
      ]),
    ).toBeUndefined();
    expect(
      matchSupplier(invoice.supplier, [{ ...vendor, vatNumber: null }]),
    ).toBeUndefined();
  });

  it("signs a time-bounded, source-preserving review and detects tampering", () => {
    const parsed = parse(fixture);
    const row = parsed?.rows[0];
    expect(row?.document).toBeTruthy();
    if (!parsed || !row?.document) {
      return;
    }
    const review = {
      userId: crypto.randomUUID(),
      companyId: crypto.randomUUID(),
      vendorId: crypto.randomUUID(),
      vendorName: "Supplier",
      document: row.document,
      provenance: { ...parsed.provenance, itemId: row.sourceItemId },
    };
    const secret = "test-key";
    const token = signReview(review, secret, 1000);
    expect(readReview(token, secret, 1001)).toMatchObject(review);
    expect(readReview(token, secret, 2_000_000)).toBeNull();
    expect(readReview(`x${token}`, secret, 1001)).toBeNull();
    expect(readReview(token, "different-key", 1001)).toBeNull();
    expect(documentFingerprint(row.document)).not.toBe(
      documentFingerprint({ ...row.document, supplierNumber: "changed" }),
    );
  });
});
