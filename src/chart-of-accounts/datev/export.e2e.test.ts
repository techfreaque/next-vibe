/**
 * A month of a German company goes to its tax adviser: bookings, customers
 * and suppliers, documents. Runs on PostgreSQL through the endpoints.
 */

import { afterAll, describe, expect, it } from "bun:test";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { createPartner, issueInvoice } from "@/chart-of-accounts/tests/sales-steps";
import {
  createWorkflowCompany,
  isoDay,
  ok,
  todayUtc,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";
import billApproveDefinition from "@/payment/bill/[billId]/approve/definition";
import billCreateDefinition from "@/payment/bill/create/definition";
import { BillStatus, ManualPaymentMethod } from "@/payment/enum";
import recordPaymentDefinition from "@/payment/invoice/[invoiceId]/record-payment/definition";
import { VatTreatment } from "@/tax/compliance/enum";

import handoverDefinition from "./definition";
import exportDefinition from "./export/definition";
import { readExtf } from "./extf";
import settingsDefinition from "./settings/definition";

const TIMEOUT = 300_000;
const cleanups: (() => Promise<void>)[] = [];

afterAll(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
}, TIMEOUT);

/** Files of a ZIP with stored entries, as this export writes it. */
function unzip(zip: Buffer): Map<string, Buffer> {
  const files = new Map<string, Buffer>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const nameLength = zip.readUInt16LE(offset + 26);
    const start = offset + 30 + nameLength + zip.readUInt16LE(offset + 28);
    files.set(
      zip.toString("ascii", offset + 30, offset + 30 + nameLength),
      zip.subarray(start, start + size),
    );
    offset = start + size;
  }
  return files;
}

const charts = [
  {
    chart: "DE_SKR03",
    header: "03",
    sales19: "8400",
    sales7: "8300",
    salesEu: "8336",
    bank: "1200",
    cost: "4900",
    discount: "8730",
  },
  {
    chart: "DE_SKR04",
    header: "04",
    sales19: "4400",
    sales7: "4300",
    salesEu: "4336",
    bank: "1800",
    cost: "6300",
    discount: "4730",
  },
] as const;

describe.each(charts)("handover with $chart", (code) => {
  let company: WorkflowCompany;
  const day = isoDay(todayUtc());
  const range = { dateFrom: todayUtc(), dateTo: todayUtc() };

  const overview = () =>
    ok(
      "handover overview",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: handoverDefinition.GET,
        user: company.admin,
        data: { companyId: company.companyId, ...range },
      }),
    );
  const create = () =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: exportDefinition.POST,
      user: company.admin,
      data: { companyId: company.companyId, ...range },
    });

  it(
    "names what is missing and creates nothing until it is there",
    async () => {
      company = await createWorkflowCompany({
        name: `Handover ${code.chart} ${crypto.randomUUID().slice(0, 8)}`,
        country: "DE",
        chart: code.chart,
        cleanups,
      });
      const empty = await overview();
      expect(empty.supported).toBe(true);
      expect(empty.findings.map(({ kind }) => kind)).toEqual([
        "missingNumbers",
        "missingEntries",
      ]);
      expect((await create()).success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "writes bookings, customers and documents that belong together",
    async () => {
      const partnerId = await createPartner(company);
      // 2400 + 19 %, 30 + 7 % = 2888.10; paid less 2 % on the next invoice
      await issueInvoice(company, partnerId, [
        { unitPrice: 2400, taxRate: 0.19 },
        { unitPrice: 15, quantity: 2, taxRate: 0.07 },
      ]);
      await issueInvoice(
        company,
        partnerId,
        [{ unitPrice: 1200, taxRate: 0 }],
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
      );
      const books = await issueInvoice(company, partnerId, [
        { unitPrice: 100, taxRate: 0.07 },
      ]);
      await ok(
        "record payment",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: recordPaymentDefinition.POST,
          user: company.admin,
          urlPathParams: { invoiceId: books },
          data: {
            amount: 104.86,
            method: ManualPaymentMethod.BANK_TRANSFER,
            receiptKey: crypto.randomUUID(),
            writeOffAccountId: company.accountId(code.discount),
            writeOffReason: "2 % discount",
          },
        }),
      );
      const bill = await ok(
        "bill create",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: billCreateDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            vendorId: partnerId,
            supplierName: "Huis en Hout B.V.",
            billNumber: "HB 2027/0815",
            billDate: todayUtc(),
            currency: "EUR",
            original: {
              filename: "Rechnung Hölzer.pdf",
              file: Buffer.from("%PDF-1.4\n%%EOF\n").toString("base64"),
            },
            lineItems: [
              {
                description: "Boards",
                quantity: 1,
                unitPrice: 320.5,
                taxRate: 0.19,
              },
              {
                description: "Books",
                quantity: 1,
                unitPrice: 50,
                taxRate: 0.07,
              },
            ],
          },
        }),
      );
      await ok(
        "bill approve",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: billApproveDefinition.POST,
          user: company.admin,
          urlPathParams: { billId: bill.id },
          data: { expectedStatus: BillStatus.DRAFT, approveNow: true },
        }),
      );
      await ok(
        "settings",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: settingsDefinition.POST,
          user: company.admin,
          data: {
            companyId: company.companyId,
            consultantNumber: 29_098,
            clientNumber: 55_003,
          },
        }),
      );
      const before = await overview();
      expect(before.findings).toEqual([]);
      expect(before).toMatchObject({
        bookingCount: 8,
        partnerCount: 2,
        documentCount: 4,
      });

      const handover = await ok("export", create());
      expect(handover).toMatchObject({
        bookingCount: 8,
        partnerCount: 2,
        documentCount: 4,
      });
      const files = unzip(Buffer.from(handover.contents, "base64"));
      const bookings = readExtf(
        files.get("EXTF_Buchungsstapel.csv") ?? Buffer.alloc(0),
      );
      expect(bookings?.header[10]).toBe("29098");
      expect(bookings?.header[11]).toBe("55003");
      expect(bookings?.header[14]).toBe(day.replaceAll("-", ""));
      expect(bookings?.header[26]).toBe(code.header);
      const rows = (bookings?.rows ?? []).map(({ fields }) =>
        [fields[0], fields[1], fields[6], fields[7], fields[8]].join(" "),
      );
      expect(rows.toSorted()).toEqual(
        [
          `2856,00 H ${code.sales19} 10001 `,
          `32,10 H ${code.sales7} 10001 `,
          `1200,00 H ${code.salesEu} 10001 `,
          `107,00 H ${code.sales7} 10001 `,
          `104,86 S ${code.bank} 10001 `,
          `2,14 S ${code.discount} 10001 2`,
          `381,40 S ${code.cost} 70001 9`,
          `53,50 S ${code.cost} 70001 8`,
        ].toSorted(),
      );
      // The EU sale names the buyer's VAT number for the summary return.
      expect(
        bookings?.rows.find(({ fields }) => fields[6] === code.salesEu)
          ?.fields[39],
      ).toBe("NL123456789B01");
      const billRow = bookings?.rows.find(
        ({ fields }) => fields[6] === code.cost,
      );
      expect(billRow?.fields[10]).toBe("HB-2027/0815");
      expect(billRow?.fields[19]).toBe(`BEDI "${bill.id}"`);

      const partners = readExtf(
        files.get("EXTF_Debitoren_Kreditoren.csv") ?? Buffer.alloc(0),
      );
      expect(partners?.rows.map(({ fields }) => fields[0])).toEqual([
        "10000",
        "70000",
        "10001",
        "70001",
      ]);
      const documents = unzip(files.get("Belege.zip") ?? Buffer.alloc(0));
      const list = documents.get("document.xml")?.toString("utf8") ?? "";
      expect(list).toContain(`guid="${bill.id}"`);
      expect([...documents.keys()]).toContain("0001-Rechnung-Holzer.pdf");
      const links = (bookings?.rows ?? []).flatMap(({ fields }) => {
        const id = /BEDI "(.+)"/u.exec(fields[19] ?? "")?.[1];
        return id ? [id] : [];
      });
      expect(new Set(links).size).toBe(4);
      for (const id of links) {
        expect(list).toContain(`guid="${id}"`);
      }

      // The next handover keeps the numbers and knows the first one.
      const again = await overview();
      expect(again.handovers).toHaveLength(1);
      const second = await ok("export again", create());
      const repeated = unzip(Buffer.from(second.contents, "base64"));
      expect(
        repeated
          .get("EXTF_Buchungsstapel.csv")
          ?.toString("latin1")
          .split("\r\n")
          .slice(1),
      ).toEqual(
        files
          .get("EXTF_Buchungsstapel.csv")
          ?.toString("latin1")
          .split("\r\n")
          .slice(1),
      );
    },
    TIMEOUT,
  );
});
