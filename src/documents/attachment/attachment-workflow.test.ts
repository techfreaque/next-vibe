/**
 * Documents workflow on the real database, in process: a fresh company gets a
 * contact, a sales order and an invoice, a file is attached to each, the
 * Documents app lists the three grouped by record type and the order's record
 * panel shows exactly its own file.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { PartnerKind } from "@/contacts/enum";
import contactCreate from "@/contacts/partner/create/definition";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import orderCreate from "@/sales/order/create/definition";
import { createSalesFixture, deleteSalesFixture } from "@/sales/tests/fixture";

import { recordAttachments } from "../db";
import { AttachmentRecordType } from "../enum";
import deleteDefinition from "./[attachmentId]/delete/definition";
import downloadDefinition from "./[attachmentId]/download/definition";
import linkCustomer from "./[attachmentId]/link-customer/definition";
import listDefinition from "./list/definition";
import uploadDefinition from "./upload/definition";

const TIMEOUT = 90_000;

function pdf(label: string): string {
  return Buffer.from(`%PDF-1.7\n% Workflow ${label}\n%%EOF\n`).toString(
    "base64",
  );
}

describe("documents workflow", () => {
  let admin: JwtPrivatePayloadType;
  let companyId = "";
  let contactId = "";
  let orderId = "";
  let invoiceId = "";
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Documents test ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    companyId = created.companyId;
    cleanups.push(async () => {
      await db
        .delete(recordAttachments)
        .where(eq(recordAttachments.companyId, created.companyId));
      await deleteSalesFixture(created.companyId);
    });

    const contact = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: contactCreate.POST,
      data: {
        companyId,
        kind: PartnerKind.COMPANY,
        name: "Paperclip Supplies GmbH",
        email: "orders@example.com",
        country: "DE",
        isCustomer: true,
      },
      user: admin,
    });
    expect(contact.success).toBe(true);
    contactId = contact.success ? contact.data.partner.id : "";

    const order = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: orderCreate.POST,
      data: {
        companyId,
        partnerId: contactId,
        lines: [
          {
            description: "Archive boxes",
            quantity: 4,
            unitPrice: 12.5,
            discountPercent: 0,
            taxRate: 0.19,
          },
        ],
      },
      user: admin,
    });
    expect(order.success).toBe(true);
    orderId = order.success ? order.data.order.id : "";

    const [invoice] = await db
      .insert(paymentInvoices)
      .values({
        userId: admin.id,
        companyId,
        partnerId: contactId,
        providerInvoiceId: `DOC-${crypto.randomUUID().slice(0, 8)}`,
        invoiceNumber: "INV-DOC-0001",
        amount: "59.50",
        currency: "EUR",
        status: InvoiceStatus.DRAFT,
      })
      .returning({ id: paymentInvoices.id });
    invoiceId = invoice?.id ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  it("files an existing company upload under its customer without uploading again", async () => {
    const uploaded = await sendTestRequest({
      endpoint: uploadDefinition.POST,
      toolExecutionContext: undefined,
      user: admin,
      data: {
        companyId,
        recordType: AttachmentRecordType.COMPANY,
        filename: "customer-after-upload.pdf",
        mimeType: "application/pdf",
        contentBase64: pdf("customer after upload"),
      },
    });
    expect(uploaded.success).toBe(true);
    if (!uploaded.success) {
      return;
    }
    const result = await sendTestRequest({
      endpoint: linkCustomer.POST,
      toolExecutionContext: undefined,
      user: admin,
      urlPathParams: { attachmentId: uploaded.data.id },
      data: { companyId, recordId: contactId },
    });
    expect(result.success && result.data.customerName).toBe("Paperclip Supplies GmbH");
    const [row] = await db.select().from(recordAttachments)
      .where(eq(recordAttachments.id, uploaded.data.id));
    expect(row?.recordId).toBe(contactId);
    expect(row?.sha256).toBe(uploaded.data.sha256);
    await db.delete(recordAttachments).where(eq(recordAttachments.id, uploaded.data.id));
  }, TIMEOUT);

  it(
    "attaches one file to a contact, an order and an invoice and finds them in the Documents app",
    async () => {
      const targets = [
        {
          recordType: AttachmentRecordType.CONTACT,
          recordId: contactId,
          label: "contract",
        },
        {
          recordType: AttachmentRecordType.SALES_ORDER,
          recordId: orderId,
          label: "signed-order",
        },
        {
          recordType: AttachmentRecordType.INVOICE,
          recordId: invoiceId,
          label: "delivery-note",
        },
      ];
      const ids: string[] = [];
      for (const target of targets) {
        const result = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: uploadDefinition.POST,
          data: {
            companyId,
            recordType: target.recordType,
            recordId: target.recordId,
            filename: `${target.label}.pdf`,
            folder: target.recordType === AttachmentRecordType.CONTACT
              ? " Kundenunterlagen "
              : undefined,
            mimeType: "application/pdf",
            contentBase64: pdf(target.label),
          },
          user: admin,
        });
        expect(result.success).toBe(true);
        if (result.success) {
          ids.push(result.data.id);
        }
      }
      expect(ids).toHaveLength(3);

      const documents = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: { companyId, page: 1, pageSize: 25 },
        user: admin,
      });
      expect(documents.success).toBe(true);
      if (!documents.success) {
        return;
      }
      expect(documents.data.total).toBe(3);
      expect(documents.data.countsByType).toEqual({
        [AttachmentRecordType.CONTACT]: 1,
        [AttachmentRecordType.SALES_ORDER]: 1,
        [AttachmentRecordType.INVOICE]: 1,
      });
      const labels = Object.fromEntries(
        documents.data.attachments.map((file) => [
          file.recordType,
          file.recordLabel,
        ]),
      );
      expect(labels[AttachmentRecordType.CONTACT]).toBe(
        "Paperclip Supplies GmbH",
      );
      expect(labels[AttachmentRecordType.SALES_ORDER]).toMatch(/\S/);
      expect(labels[AttachmentRecordType.INVOICE]).toBe("INV-DOC-0001");

      const foundInFolder = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: {
          companyId,
          folder: "kundenunterlagen",
          search: "contract",
          page: 1,
          pageSize: 25,
        },
        user: admin,
      });
      expect(foundInFolder.success && foundInFolder.data.total).toBe(1);
      expect(
        foundInFolder.success && foundInFolder.data.attachments[0],
      ).toMatchObject({
        id: ids[0],
        folder: "Kundenunterlagen",
        recordLabel: "Paperclip Supplies GmbH",
      });
      const opened = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: downloadDefinition.GET,
        urlPathParams: { attachmentId: ids[0] ?? "" },
        user: admin,
      });
      expect(opened.success && opened.data.folder).toBe("Kundenunterlagen");

      const foundByInvoiceNumber = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: { companyId, search: "INV-DOC-0001", page: 1, pageSize: 1 },
        user: admin,
      });
      expect(
        foundByInvoiceNumber.success && foundByInvoiceNumber.data.total,
      ).toBe(1);
      expect(
        foundByInvoiceNumber.success &&
          foundByInvoiceNumber.data.attachments[0]?.id,
      ).toBe(ids[2]);

      // The record panel query on the order returns exactly its own file.
      const panel = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: {
          companyId,
          recordType: AttachmentRecordType.SALES_ORDER,
          recordId: orderId,
          page: 1,
          pageSize: 25,
        },
        user: admin,
      });
      expect(panel.success).toBe(true);
      if (panel.success) {
        expect(panel.data.total).toBe(1);
        expect(panel.data.attachments[0]?.filename).toBe("signed-order.pdf");
        expect(panel.data.attachments[0]?.isEvidence).toBe(false);
      }

      // Download returns the exact bytes that were uploaded.
      const orderFile = ids[1] ?? "";
      const file = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: downloadDefinition.GET,
        urlPathParams: { attachmentId: orderFile },
        user: admin,
      });
      expect(file.success).toBe(true);
      if (file.success) {
        expect(file.data.contentBase64).toBe(pdf("signed-order"));
      }
    },
    TIMEOUT,
  );

  it(
    "files and downloads a company handbook without selecting a record",
    async () => {
      const content = pdf("company handbook");
      const data = uploadDefinition.POST.formSchema.parse({
        companyId,
        filename: "handbook.pdf",
        mimeType: "application/pdf",
        contentBase64: content,
      });
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: uploadDefinition.POST,
        data,
        user: admin,
      });
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.savedRecordId).toBe(companyId);

      const files = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: {
          companyId,
          recordType: AttachmentRecordType.COMPANY,
          page: 1,
          pageSize: 50,
        },
        user: admin,
      });
      expect(files.success).toBe(true);
      if (files.success) {
        expect(files.data.attachments).toMatchObject([
          {
            id: result.data.id,
            filename: "handbook.pdf",
            isEvidence: false,
            canDelete: true,
          },
        ]);
      }

      const download = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: downloadDefinition.GET,
        urlPathParams: { attachmentId: result.data.id },
        user: admin,
      });
      expect(download.success).toBe(true);
      if (download.success) {
        expect(download.data.contentBase64).toBe(content);
      }

      const deleted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: deleteDefinition.POST,
        data: { reason: "Replace the test handbook" },
        urlPathParams: { attachmentId: result.data.id },
        user: admin,
      });
      expect(deleted.success).toBe(true);
      const remaining = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listDefinition.GET,
        data: {
          companyId,
          recordType: AttachmentRecordType.COMPANY,
          page: 1,
          pageSize: 50,
        },
        user: admin,
      });
      expect(remaining.success && remaining.data.total).toBe(0);
    },
    TIMEOUT,
  );
});
