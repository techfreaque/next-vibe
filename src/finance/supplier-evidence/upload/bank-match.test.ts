import { describe, expect, it } from "bun:test";

import { readPdfText } from "@/messenger/system-mailbox/bills/attachments";
import { extractSupplierDocument } from "@/messenger/system-mailbox/bills/parser";

import {
  type BankLineCandidate,
  classifyBankLine,
  matchesCounterparty,
  rankBankMatches,
} from "./bank-match";
import { BankMatchKind } from "./enum";
import { confirmsPaidReceipt } from "./paid-receipt";

const invoice = { date: "2026-11-30", currency: "EUR", gross: 119 };

function line(overrides: Partial<BankLineCandidate>): BankLineCandidate {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    bookedDate: "2026-12-02",
    amount: "-119.0000",
    currency: "EUR",
    nativeAmount: null,
    nativeCurrency: null,
    counterparty: "ACME CLOUD GMBH",
    description: "Card payment",
    pendingBillId: null,
    ...overrides,
  };
}

/** A one-page PDF with the given text lines, xref offsets computed. */
function pdf(lines: readonly string[]): Buffer {
  const stream = [
    "BT /F1 11 Tf 50 750 Td 14 TL",
    ...lines.map((text) => `(${text}) Tj T*`),
    "ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

describe("supplier invoice bank match", () => {
  it("matches the supplier by any of its bank names", () => {
    expect(matchesCounterparty(line({}), ["Acme Cloud"])).toBe(true);
    expect(
      matchesCounterparty(line({ counterparty: "Other Ltd" }), ["Acme"]),
    ).toBe(false);
    expect(
      matchesCounterparty(
        line({ counterparty: null, description: "PAYPAL *ACME" }),
        ["acme"],
      ),
    ).toBe(true);
  });

  it("takes the same amount in the same currency inside the window", () => {
    expect(classifyBankLine(line({}), invoice, null)).toEqual({
      kind: BankMatchKind.EXACT,
      dayDistance: 2,
    });
    expect(
      classifyBankLine(line({ bookedDate: "2027-02-15" }), invoice, null),
    ).toBeNull();
    expect(
      classifyBankLine(line({ bookedDate: "2026-11-10" }), invoice, null),
    ).toBeNull();
    expect(
      classifyBankLine(line({ amount: "119.0000" }), invoice, null),
    ).toBeNull();
    expect(
      classifyBankLine(line({ amount: "-118.9900" }), invoice, null),
    ).toBeNull();
  });

  it("uses the native amount of a converted card payment", () => {
    expect(
      classifyBankLine(
        line({
          amount: "-110.2000",
          currency: "EUR",
          nativeAmount: "-119.0000",
          nativeCurrency: "USD",
        }),
        { ...invoice, currency: "USD" },
        null,
      )?.kind,
    ).toBe(BankMatchKind.EXACT);
  });

  it("allows earlier payments for confirmed receipts and keeps the later limit", () => {
    const paidReceipt = { ...invoice, paidReceipt: true };
    expect(
      classifyBankLine(line({ bookedDate: "2026-01-01" }), paidReceipt, null),
    ).toEqual({ kind: BankMatchKind.EXACT, dayDistance: -333 });
    expect(
      classifyBankLine(line({ bookedDate: "2027-02-15" }), paidReceipt, null),
    ).toBeNull();
    expect(
      classifyBankLine(
        line({ bookedDate: "2026-01-01", amount: "-118.99" }),
        paidReceipt,
        null,
      ),
    ).toBeNull();
  });

  it("accepts another currency within the FX tolerance only", () => {
    const usd = { ...invoice, currency: "USD" };
    expect(
      classifyBankLine(line({ amount: "-110.0000" }), usd, 0.92)?.kind,
    ).toBe(BankMatchKind.FX);
    expect(
      classifyBankLine(line({ amount: "-100.0000" }), usd, 0.92),
    ).toBeNull();
    expect(
      classifyBankLine(line({ amount: "-110.0000" }), usd, null),
    ).toBeNull();
  });

  it("accepts a PayPal conversion spread of almost 5 %", () => {
    const usd = { ...invoice, gross: 250, currency: "USD" };
    // 250 USD at the ECB rate is 223.35 EUR; PayPal charged 233.97 EUR.
    expect(
      classifyBankLine(line({ amount: "-233.9700" }), usd, 1 / 1.1193)?.kind,
    ).toBe(BankMatchKind.FX);
    expect(
      classifyBankLine(line({ amount: "-240.0000" }), usd, 1 / 1.1193),
    ).toBeNull();
  });

  it("puts a bank-booked bill waiting for its invoice first", () => {
    const pendingBillId = "00000000-0000-4000-8000-0000000000aa";
    const matches = rankBankMatches(
      [
        line({ id: "00000000-0000-4000-8000-000000000002" }),
        line({
          id: "00000000-0000-4000-8000-000000000003",
          bookedDate: "2026-12-20",
          pendingBillId,
        }),
        line({
          id: "00000000-0000-4000-8000-000000000004",
          counterparty: "Someone else",
        }),
      ],
      invoice,
      ["acme cloud"],
      new Map(),
    );
    expect(matches.map((match) => match.kind)).toEqual([
      BankMatchKind.BANK_DRAFT,
      BankMatchKind.EXACT,
    ]);
    expect(matches[0]?.billId).toBe(pendingBillId);
    expect(matches[1]?.billId).toBeNull();
  });
});

describe("supplier invoice PDF reading", () => {
  it("reads the fields of a plain text PDF", async () => {
    const text = await readPdfText(
      pdf([
        "Acme Cloud GmbH",
        "Invoice number: INV-2026-104",
        "Date: November 30, 2026",
        "Subtotal: EUR 100.00",
        "VAT: EUR 19.00",
        "Total: EUR 119.00",
      ]),
    );
    expect(text).not.toBeNull();
    const extraction = extractSupplierDocument([text?.text ?? ""]);
    expect(extraction.document).toEqual({
      reference: "INV-2026-104",
      date: "2026-11-30",
      currency: "EUR",
      grossAmount: "119.0000",
      taxAmount: "19.0000",
    });
  });

  it("rejects files that are not PDFs", async () => {
    expect(await readPdfText(Buffer.from("hello"))).toBeNull();
  });

  it("uses a full paid status only when the original agrees with the bill", async () => {
    const facts = { ...invoice, reference: "INV-2026-104" };
    const receipt = await readPdfText(
      pdf([
        "Invoice number: INV-2026-104",
        "Date: November 30, 2026",
        "Total: EUR 119.00",
        "Payment status: Paid",
        "Balance due: EUR 0.00",
      ]),
    );
    expect(confirmsPaidReceipt(receipt, facts)).toBe(true);
    expect(confirmsPaidReceipt(receipt, { ...facts, gross: 118 })).toBe(false);
    expect(
      confirmsPaidReceipt(receipt, { ...facts, reference: "INV-2026-105" }),
    ).toBe(false);
    expect(confirmsPaidReceipt(receipt, { ...facts, date: "2026-11-29" })).toBe(
      false,
    );
    expect(confirmsPaidReceipt(receipt, { ...facts, currency: "USD" })).toBe(
      false,
    );
    expect(
      confirmsPaidReceipt(
        { text: receipt?.text ?? "", incomplete: true },
        facts,
      ),
    ).toBe(false);
    expect(
      confirmsPaidReceipt(
        {
          text:
            receipt?.text.replace(
              "Balance due: EUR 0.00",
              "Balance due: EUR 20.00",
            ) ?? "",
          incomplete: false,
        },
        facts,
      ),
    ).toBe(false);
    expect(
      confirmsPaidReceipt(
        {
          text:
            receipt?.text.replace(
              "Payment status: Paid",
              "Payment status: Unpaid",
            ) ?? "",
          incomplete: false,
        },
        facts,
      ),
    ).toBe(false);
  });
});

it("requires the printed issue date before a localized paid invoice can match early", () => {
  const receipt = {
    text: [
      "Facture acquittée",
      "INV-2026-104 / Émise le 20 octobre 2026",
      "Virement reçu le 2 octobre 2026 119,00 €",
      "RESTE À PAYER 0,00 €",
      "Règlement intégral reçu.",
    ].join("\n"),
    incomplete: false,
  };
  const facts = {
    ...invoice,
    date: "2026-10-20",
    reference: "INV-2026-104",
  };
  expect(confirmsPaidReceipt(receipt, facts)).toBe(true);
  expect(
    confirmsPaidReceipt(receipt, { ...facts, date: "2026-10-02" }),
  ).toBe(false);
  expect(
    confirmsPaidReceipt({ ...receipt, text: `${receipt.text}\nUnpaid` }, facts),
  ).toBe(false);
});
