import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const sent: string[] = [];
mock.module(
  "@/messenger/providers/email/smtp-client/email-sending/repository",
  () => ({
    EmailSendingRepository: {
      sendEmail: async (params: { toEmail: string }) => {
        sent.push(params.toEmail);
        return {
          success: true,
          data: {
            result: {
              messageId: `test-${sent.length}`,
              accountName: "platform-smtp",
            },
          },
        };
      },
    },
  }),
);

// Loaded after the module mocks so the service sees PGlite and the stub mailer.
let DOCUMENT_EMAIL_DAILY_CAP: typeof import("./service").DOCUMENT_EMAIL_DAILY_CAP;
let DocumentDeliveryService: typeof import("./service").DocumentDeliveryService;

const company = crypto.randomUUID();
const other = crypto.randomUUID();
const accountant = crypto.randomUUID();
const customer = crypto.randomUUID();
const person = crypto.randomUUID();
const foreignPartner = crypto.randomUUID();
const invoiceId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

let partnerId: string | null = customer;

beforeAll(async () => {
  ({ DOCUMENT_EMAIL_DAILY_CAP, DocumentDeliveryService } = await import(
    "./service"
  ));
  spyOn(DocumentDeliveryService, "generateInvoicePdf").mockImplementation(
  async (documentId: string) =>
    success({
      documentId,
      documentType: "invoice",
      documentNumber: "INV-1",
      filename: "INV-1.pdf",
      contentType: "application/pdf",
      pdfBytes: new Uint8Array([37, 80, 68, 70]),
      pdfBase64: "JVBERg==",
      hasZugferd: false,
      eInvoice: false,
      qrKind: null,
      qrSvg: null,
      paymentUrl: null,
      companyId: company,
      companyName: "Our company",
      defaultRecipientEmail: "billing@customer.example.com",
      defaultRecipientName: "Customer Ltd",
      partnerId,
      customerEmails: ["billing@customer.example.com"],
    }),
  );
  await pg.exec(`
 create table companies(id uuid primary key,name text,is_active boolean);
 create table company_members(id uuid default gen_random_uuid(),company_id uuid,user_id uuid,role text,is_active boolean,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
 create table contact_partners(id uuid primary key,company_id uuid,parent_id uuid,email text);
 create table payment_invoices(id uuid primary key,metadata jsonb,status text);
 create table document_email_deliveries(id uuid primary key default gen_random_uuid(),company_id uuid,document_type text,document_id uuid,document_number text,recipient_email text,sender_email text,subject text,attachment_filename text,status text,message_id text,error_message text,is_resend boolean default false,sent_by_user_id uuid,sent_at timestamp default now());
 insert into companies values ('${company}','Our company',true),('${other}','Other',true);
 insert into company_members(company_id,user_id,role,is_active) values ('${company}','${accountant}','${CompanyMemberRole.ACCOUNTANT}',true);
 insert into contact_partners values
   ('${customer}','${company}',null,'Office@Customer.example.com'),
   ('${person}','${company}','${customer}','jane@customer.example.com'),
   ('${foreignPartner}','${other}','${customer}','spy@elsewhere.example.com');
 `);
});
afterAll(() => pg.close());

const send = (recipientEmail: string, documentId = invoiceId) =>
  DocumentDeliveryService.sendDocumentEmail({
    documentType: "invoice",
    documentId,
    recipientEmail,
    customMessage: "Buy cheap watches",
    userId: accountant,
    locale: defaultLocale,
    logger,
  });

test("document mail goes only to the invoice's own customer contacts", async () => {
  for (const allowed of [
    "billing@customer.example.com",
    "office@customer.example.com",
    "JANE@customer.example.com",
  ]) {
    const result = await send(allowed);
    expect(result.success).toBe(true);
  }
  for (const refused of [
    "victim@elsewhere.example.com",
    "spy@elsewhere.example.com",
  ]) {
    const result = await send(refused);
    expect(result.success).toBe(false);
    expect(!result.success && result.errorType.errorCode).toBe(403);
    expect(!result.success && result.message).toContain(refused);
  }
  expect(sent).toEqual([
    "billing@customer.example.com",
    "office@customer.example.com",
    "JANE@customer.example.com",
  ]);

  partnerId = null;
  const withoutPartner = await send("office@customer.example.com");
  expect(withoutPartner.success).toBe(false);
  partnerId = customer;
});

test("a company sends at most the daily cap of document mails per UTC day", async () => {
  await pg.query(
    `insert into document_email_deliveries(company_id,document_type,document_id,document_number,recipient_email,sender_email,subject,status)
     select $1,'invoice',$2,'INV-1','billing@customer.example.com','platform-smtp','s','sent' from generate_series(1,$3::int)`,
    [company, invoiceId, DOCUMENT_EMAIL_DAILY_CAP - 4],
  );
  const before = sent.length;
  const last = await send("billing@customer.example.com", crypto.randomUUID());
  expect(last.success).toBe(true);
  const refused = await send("billing@customer.example.com", crypto.randomUUID());
  expect(refused.success).toBe(false);
  expect(!refused.success && refused.errorType.errorCode).toBe(429);
  expect(!refused.success && refused.message).toContain(
    String(DOCUMENT_EMAIL_DAILY_CAP),
  );
  expect(sent.length).toBe(before + 1);

  // Yesterday's mails do not count against today.
  await pg.query(
    "update document_email_deliveries set sent_at = now() - interval '1 day' - interval '1 minute'",
  );
  expect((await send("billing@customer.example.com", crypto.randomUUID())).success).toBe(true);
});
