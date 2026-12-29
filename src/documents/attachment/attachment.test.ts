import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Record attachments on an isolated PGlite database: upload, list, download,
 * duplicate and limit checks, role checks, soft delete and the evidence
 * retention rule. Runs the real route handlers with a mocked session.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { z } from "zod";

import { JournalEntryStatus } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { expenseReports } from "@/expenses/db";
import { hrEmployees } from "@/hr/db";
import { VendorCreditStatus } from "@/payment/vendor-credit/enum";

import { AttachmentRecordType } from "../enum";
import type uploadDefinition from "./upload/definition";
import { MAX_ATTACHMENT_BYTES } from "./shared/limits";

const pg = new PGlite();
const db = drizzle(pg);
let user: JwtPrivatePayloadType | undefined;
mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: { getAuthMinimalUser: () => Promise.resolve(user) },
}));
let uploadRoute: typeof import("./upload/route");
let listRoute: typeof import("./list/route");
let downloadRoute: typeof import("./[attachmentId]/download/route");
let deleteRoute: typeof import("./[attachmentId]/delete/route");
let AttachmentDownloadRepository: (typeof import("./[attachmentId]/download/repository"))["AttachmentDownloadRepository"];

const base = `https://example.test/api/${defaultLocale}/documents/attachment`;
const headers = {
  authorization: "Bearer fixture",
  "content-type": "application/json",
};

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

beforeAll(async () => {
  uploadRoute = await import("./upload/route");
  listRoute = await import("./list/route");
  downloadRoute = await import("./[attachmentId]/download/route");
  deleteRoute = await import("./[attachmentId]/delete/route");
  ({ AttachmentDownloadRepository } =
    await import("./[attachmentId]/download/repository"));
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    ${looseTable(expenseReports)}
    ${looseTable(hrEmployees)}
    CREATE TABLE users (id uuid PRIMARY KEY, public_name text NOT NULL);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_invoices (id uuid PRIMARY KEY, company_id uuid, invoice_number text, status text NOT NULL, payment_terms_id uuid);
    CREATE TABLE payment_estimates (id uuid PRIMARY KEY, company_id uuid NOT NULL, estimate_number text NOT NULL, pricelist_id uuid);
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, bill_number text, supplier_name text NOT NULL, status text NOT NULL
    );
    CREATE TABLE sales_orders (id uuid PRIMARY KEY, company_id uuid NOT NULL, order_number text NOT NULL, pricelist_id uuid, payment_terms_id uuid);
    CREATE TABLE purchase_orders (id uuid PRIMARY KEY, company_id uuid NOT NULL, po_number text NOT NULL);
    CREATE TABLE journal_entries (id uuid PRIMARY KEY, company_id uuid NOT NULL, entry_number text NOT NULL, status text NOT NULL DEFAULT '${JournalEntryStatus.POSTED}');
    CREATE TABLE vendor_credit_notes (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, credit_note_number text NOT NULL,
      supplier_name text NOT NULL, status text NOT NULL
    );
    CREATE TABLE catalog_products (id uuid PRIMARY KEY, company_id uuid, sku text, name text NOT NULL);
    CREATE TABLE contact_partners (id uuid PRIMARY KEY, company_id uuid NOT NULL, name text NOT NULL, customer_payment_terms_id uuid, vendor_payment_terms_id uuid, pricelist_id uuid);
    CREATE TABLE bank_statement_lines (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, booked_date date NOT NULL, counterparty text, description text
    );
  `);
  const migrations: string[] = [];
  for (const ddl of readTestMigrations()) {
    if (/\bCREATE\s+TABLE\s+"record_attachments"\s*\(/iu.test(ddl)) {
      migrations.unshift(ddl);
    } else if (
      /record_attachments_live_sha_uq|ALTER TABLE "record_attachments" ADD COLUMN "folder"/u.test(ddl)
    ) {
      migrations.push(ddl);
    }
  }
  expect(migrations).toHaveLength(3);
  for (const migration of migrations) {
    for (const statement of migration.split("--> statement-breakpoint")) {
      await pg.exec(statement);
    }
  }
});
afterAll(() => pg.close());

async function addMember(
  companyId: string,
  role: MemberRole,
): Promise<JwtPrivatePayloadType> {
  const account = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false as const,
    roles: [UserRole.CUSTOMER],
  };
  await pg.query("INSERT INTO users (id, public_name) VALUES ($1, $2)", [
    account.id,
    `${role} person`,
  ]);
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3)",
    [companyId, account.id, role],
  );
  return account;
}

interface Fixture {
  companyId: string;
  owner: JwtPrivatePayloadType;
  draftInvoice: string;
  openInvoice: string;
  estimate: string;
  entry: string;
}

async function fixture(): Promise<Fixture> {
  const companyId = crypto.randomUUID();
  await pg.query("INSERT INTO companies (id, name) VALUES ($1, $2)", [
    companyId,
    "Attachment test company",
  ]);
  const owner = await addMember(companyId, CompanyMemberRole.OWNER);
  user = owner;
  const draftInvoice = crypto.randomUUID();
  const openInvoice = crypto.randomUUID();
  const estimate = crypto.randomUUID();
  const entry = crypto.randomUUID();
  await pg.query(
    "INSERT INTO payment_invoices VALUES ($1, $2, NULL, 'enums.invoiceStatus.draft'), ($3, $2, 'INV-2026-0007', 'enums.invoiceStatus.open')",
    [draftInvoice, companyId, openInvoice],
  );
  await pg.query("INSERT INTO payment_estimates VALUES ($1, $2, 'EST-0003')", [
    estimate,
    companyId,
  ]);
  await pg.query(
    "INSERT INTO journal_entries VALUES ($1, $2, 'JE-2026-0042')",
    [entry, companyId],
  );
  return { companyId, owner, draftInvoice, openInvoice, estimate, entry };
}

function pdf(label: string): string {
  return Buffer.from(`%PDF-1.7\n% Synthetic ${label}\n%%EOF\n`).toString(
    "base64",
  );
}

function uploadInput(
  companyId: string,
  recordType: (typeof uploadDefinition.POST.types.RequestOutput)["recordType"],
  recordId: string,
  label = "origin",
): typeof uploadDefinition.POST.types.RequestInput {
  return {
    companyId,
    recordType,
    recordId,
    filename: `${label}.pdf`,
    mimeType: "application/pdf",
    contentBase64: pdf(label),
    note: `Note ${label}`,
    tags: ["signed"],
  };
}

function upload(
  data: typeof uploadDefinition.POST.types.RequestInput,
): Promise<Response> {
  return uploadRoute.POST(
    new NextRequest(`${base}/upload`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    }),
    { params: Promise.resolve({ locale: defaultLocale }) },
  );
}

function list(query: Record<string, string>): Promise<Response> {
  const url = new URL(`${base}/list`);
  for (const [key, value] of Object.entries(query)) {
    url.searchParams.set(key, value);
  }
  return listRoute.GET(new NextRequest(url, { headers }), {
    params: Promise.resolve({ locale: defaultLocale }),
  });
}

function download(attachmentId: string): Promise<Response> {
  return downloadRoute.GET(
    new NextRequest(`${base}/${attachmentId}/download`, { headers }),
    { params: Promise.resolve({ locale: defaultLocale, attachmentId }) },
  );
}

function remove(
  attachmentId: string,
  reason = "Wrong record",
): Promise<Response> {
  return deleteRoute.POST(
    new NextRequest(`${base}/${attachmentId}/delete`, {
      method: "POST",
      headers,
      body: JSON.stringify({ reason }),
    }),
    { params: Promise.resolve({ locale: defaultLocale, attachmentId }) },
  );
}

async function read<TSchema extends z.ZodType>(
  response: Response,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  const body: unknown = await response.json();
  expect({ status: response.status, body }).toMatchObject({ status: 200 });
  return schema.parse(
    z.object({ success: z.literal(true), data: z.json() }).parse(body).data,
  );
}

const uploaded = z.object({
  id: z.uuid(),
  sha256: z.string(),
  length: z.number(),
});
const listed = z.object({
  total: z.number(),
  canManage: z.boolean(),
  countsByType: z.record(z.string(), z.number()),
  attachments: z.array(
    z
      .object({
        id: z.uuid(),
        filename: z.string(),
        recordLabel: z.string(),
        uploadedBy: z.string().nullable(),
        isEvidence: z.boolean(),
        deletedAt: z.string().nullable(),
      })
      .loose(),
  ),
});

test("uploads a pdf to an invoice, lists it without bytes and downloads the same bytes", async () => {
  const f = await fixture();
  const input = uploadInput(
    f.companyId,
    AttachmentRecordType.INVOICE,
    f.openInvoice,
  );
  const saved = await read(await upload(input), uploaded);
  const bytes = Buffer.from(pdf("origin"), "base64");
  expect(saved.sha256).toBe(createHash("sha256").update(bytes).digest("hex"));
  expect(saved.length).toBe(bytes.length);

  const response = await list({
    companyId: f.companyId,
    recordType: AttachmentRecordType.INVOICE,
    recordId: f.openInvoice,
  });
  const raw = await response.clone().text();
  expect(raw).not.toContain(pdf("origin"));
  expect(raw).not.toContain("contents");
  const page = await read(response, listed);
  expect(page.total).toBe(1);
  expect(page.attachments[0]).toMatchObject({
    id: saved.id,
    filename: "origin.pdf",
    recordLabel: "INV-2026-0007",
    uploadedBy: "enums.companyMemberRole.owner person",
    isEvidence: true,
  });

  const file = await read(
    await download(saved.id),
    z
      .object({
        contentBase64: z.string(),
        sha256: z.string(),
        bytesNote: z.null(),
      })
      .loose(),
  );
  const downloaded = Buffer.from(file.contentBase64, "base64");
  expect(createHash("sha256").update(downloaded).digest("hex")).toBe(
    saved.sha256,
  );
  expect(file.sha256).toBe(saved.sha256);
});

test("AI and MCP callers get metadata and a note, never the bytes", async () => {
  const f = await fixture();
  const saved = await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.ESTIMATE, f.estimate),
    ),
    uploaded,
  );
  for (const platform of [Platform.AI, Platform.MCP]) {
    const result = await AttachmentDownloadRepository.download(
      f.owner.id,
      saved.id,
      platform,
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentBase64).toBeNull();
      expect(result.data.bytesNote).toBeTruthy();
      expect(JSON.stringify(result.data)).not.toContain("data:");
    }
  }
});

test("refuses the same file twice on one record with the existing name", async () => {
  const f = await fixture();
  const input = uploadInput(
    f.companyId,
    AttachmentRecordType.ESTIMATE,
    f.estimate,
  );
  const first = await read(await upload(input), uploaded);
  const again = await upload({ ...input, filename: "renamed.pdf" });
  expect(again.status).toBe(409);
  const conflict = JSON.stringify(await again.json());
  expect(conflict).toContain(input.filename);
  expect(conflict).not.toContain(first.id);
  // The same bytes on another record are fine.
  await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.INVOICE, f.draftInvoice),
    ),
    uploaded,
  );
});

test("refuses a record of another company", async () => {
  const mine = await fixture();
  const other = await fixture();
  user = mine.owner;
  const response = await upload(
    uploadInput(
      mine.companyId,
      AttachmentRecordType.INVOICE,
      other.openInvoice,
    ),
  );
  expect(response.status).toBe(404);
  const missing = await upload(
    uploadInput(
      mine.companyId,
      AttachmentRecordType.JOURNAL_ENTRY,
      crypto.randomUUID(),
    ),
  );
  expect(missing.status).toBe(404);
  // And no access to the other company's list at all.
  expect((await list({ companyId: other.companyId })).status).toBe(403);
});

test("viewers read but cannot upload", async () => {
  const f = await fixture();
  await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.ESTIMATE, f.estimate),
    ),
    uploaded,
  );
  user = await addMember(f.companyId, CompanyMemberRole.VIEWER);
  const refused = await upload(
    uploadInput(
      f.companyId,
      AttachmentRecordType.ESTIMATE,
      f.estimate,
      "viewer",
    ),
  );
  expect(refused.status).toBe(403);
  const page = await read(await list({ companyId: f.companyId }), listed);
  expect(page.total).toBe(1);
});

test("refuses oversize files, wrong types and content that does not match the extension", async () => {
  const f = await fixture();
  const valid = uploadInput(
    f.companyId,
    AttachmentRecordType.ESTIMATE,
    f.estimate,
  );
  const big = Buffer.alloc(MAX_ATTACHMENT_BYTES + 1, 32);
  big.write("%PDF-1.7\n");
  const cases: (typeof uploadDefinition.POST.types.RequestInput)[] = [
    { ...valid, contentBase64: big.toString("base64") },
    { ...valid, filename: "tool.exe", mimeType: "application/octet-stream" },
    { ...valid, mimeType: "image/png" },
    { ...valid, filename: "scan.png", mimeType: "image/png" },
    { ...valid, filename: "page.html", mimeType: "text/html" },
  ];
  for (const input of cases) {
    const response = await upload(input);
    expect(response.status).toBe(400);
  }
  const png = Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    Buffer.from("synthetic image"),
  ]);
  await read(
    await upload({
      ...valid,
      filename: "scan.png",
      mimeType: "image/png",
      contentBase64: png.toString("base64"),
    }),
    uploaded,
  );
  await read(
    await upload({
      ...valid,
      filename: "lines.csv",
      mimeType: "text/csv",
      contentBase64: Buffer.from("sku;qty\nA-1;3\n").toString("base64"),
    }),
    uploaded,
  );
});

test("deletes a file on a draft quote and hides it; evidence on a journal entry stays", async () => {
  const f = await fixture();
  const quoteFile = await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.ESTIMATE, f.estimate),
    ),
    uploaded,
  );
  const entryFile = await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.JOURNAL_ENTRY, f.entry),
    ),
    uploaded,
  );

  // A member who did not upload it may not delete it.
  const member = await addMember(f.companyId, CompanyMemberRole.MEMBER);
  user = member;
  expect((await remove(quoteFile.id)).status).toBe(403);

  user = f.owner;
  await read(await remove(quoteFile.id), z.object({ id: z.uuid() }).loose());
  expect((await remove(quoteFile.id)).status).toBe(404);
  const page = await read(await list({ companyId: f.companyId }), listed);
  expect(page.attachments.map((file) => file.id)).toEqual([entryFile.id]);

  const evidence = await remove(entryFile.id);
  expect(evidence.status).toBe(403);
  expect(JSON.stringify(await evidence.json())).toContain("evidence");
  const still = await read(
    await list({
      companyId: f.companyId,
      recordType: AttachmentRecordType.JOURNAL_ENTRY,
    }),
    listed,
  );
  expect(still.total).toBe(1);
  expect(still.attachments[0]?.isEvidence).toBe(true);

  // The uploader may delete their own file on a draft invoice.
  user = member;
  const own = await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.INVOICE, f.draftInvoice),
    ),
    uploaded,
  );
  await read(await remove(own.id), z.object({ id: z.uuid() }).loose());
});

test("refuses access to financial and private company attachments for ordinary members", async () => {
  const f = await fixture();
  const bankLine = crypto.randomUUID();
  await pg.query(
    "INSERT INTO bank_statement_lines VALUES ($1, $2, '2026-04-04', 'Example', 'Transfer')",
    [bankLine, f.companyId],
  );
  for (const [type, recordId] of [
    [AttachmentRecordType.JOURNAL_ENTRY, f.entry],
    [AttachmentRecordType.BANK_STATEMENT_LINE, bankLine],
    [AttachmentRecordType.PRIVATE_COMPANY, f.companyId],
  ] as const) {
    user = f.owner;
    const input = uploadInput(f.companyId, type, recordId);
    const file = await read(await upload(input), uploaded);

    user = await addMember(f.companyId, CompanyMemberRole.MEMBER);
    const page = await read(await list({ companyId: f.companyId }), listed);
    expect(page.attachments).toEqual([]);
    expect(page.countsByType).toEqual({});
    expect((await list({ companyId: f.companyId, recordType: type, recordId })).status).toBe(404);
    expect((await download(file.id)).status).toBe(404);
    expect((await upload(input)).status).toBe(403);
    expect((await remove(file.id)).status).toBe(404);

    user = await addMember(f.companyId, CompanyMemberRole.ACCOUNTANT);
    expect((await download(file.id)).status).toBe(
      type === AttachmentRecordType.PRIVATE_COMPANY ? 404 : 200,
    );
  }
});

test("deleted files are visible to owners only", async () => {
  const f = await fixture();
  const file = await read(
    await upload(
      uploadInput(f.companyId, AttachmentRecordType.ESTIMATE, f.estimate),
    ),
    uploaded,
  );
  await read(await remove(file.id), z.object({ id: z.uuid() }).loose());

  const withDeleted = await read(
    await list({ companyId: f.companyId, includeDeleted: "true" }),
    listed,
  );
  expect(withDeleted.canManage).toBe(true);
  expect(withDeleted.attachments[0]?.deletedAt).not.toBeNull();
  expect((await download(file.id)).status).toBe(200);

  user = await addMember(f.companyId, CompanyMemberRole.ACCOUNTANT);
  expect(
    (await list({ companyId: f.companyId, includeDeleted: "true" })).status,
  ).toBe(403);
  const plain = await read(await list({ companyId: f.companyId }), listed);
  expect(plain.total).toBe(0);
  expect((await download(file.id)).status).toBe(404);
});

test("groups the Documents list by record type with search and tag filters", async () => {
  const f = await fixture();
  await read(
    await upload(
      uploadInput(
        f.companyId,
        AttachmentRecordType.ESTIMATE,
        f.estimate,
        "quote",
      ),
    ),
    uploaded,
  );
  await read(
    await upload({
      ...uploadInput(
        f.companyId,
        AttachmentRecordType.JOURNAL_ENTRY,
        f.entry,
        "accrual",
      ),
      tags: ["audit"],
    }),
    uploaded,
  );
  const all = await read(await list({ companyId: f.companyId }), listed);
  expect(all.total).toBe(2);
  expect(all.countsByType).toEqual({
    [AttachmentRecordType.ESTIMATE]: 1,
    [AttachmentRecordType.JOURNAL_ENTRY]: 1,
  });
  const searched = await read(
    await list({ companyId: f.companyId, search: "accr" }),
    listed,
  );
  expect(searched.attachments.map((file) => file.filename)).toEqual([
    "accrual.pdf",
  ]);
  const tagged = await read(
    await list({ companyId: f.companyId, tag: "audit" }),
    listed,
  );
  expect(tagged.total).toBe(1);
  const filtered = await read(
    await list({
      companyId: f.companyId,
      recordType: AttachmentRecordType.ESTIMATE,
    }),
    listed,
  );
  expect(filtered.total).toBe(1);
  // Group counts stay over every type when one type is filtered.
  expect(Object.keys(filtered.countsByType)).toHaveLength(2);
});

test("hardens xml and office uploads, keeps one copy under concurrent uploads, treats draft entries as editable and takes supplier credit notes (M23)", async () => {
  const f = await fixture();
  const valid = uploadInput(
    f.companyId,
    AttachmentRecordType.ESTIMATE,
    f.estimate,
  );
  const xml = (body: string): typeof valid => ({
    ...valid,
    filename: "invoice.xml",
    mimeType: "application/xml",
    contentBase64: Buffer.from(body).toString("base64"),
  });
  const zipWith = (names: string[]): string =>
    Buffer.concat([
      Buffer.from("504b0304", "hex"),
      Buffer.alloc(26),
      ...names.map((name) => Buffer.from(name, "latin1")),
    ]).toString("base64");
  const refused: (typeof uploadDefinition.POST.types.RequestInput)[] = [
    xml('<?xml version="1.0"?><!DOCTYPE x [<!ENTITY a "b">]><x>&a;</x>'),
    xml('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'),
    xml("<!DOCTYPE html><script>alert(1)</script>"),
    xml('<x:script xmlns:x="http://www.w3.org/1999/xhtml">alert(1)</x:script>'),
    xml("plain text, not markup"),
    {
      ...valid,
      filename: "report.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      contentBase64: zipWith(["META-INF/MANIFEST.MF", "Main.class"]),
    },
  ];
  for (const input of refused) {
    expect((await upload(input)).status).toBe(400);
  }
  await read(
    await upload(
      xml(
        '<?xml version="1.0"?><Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"><ID>1</ID></Invoice>',
      ),
    ),
    uploaded,
  );
  await read(
    await upload({
      ...valid,
      filename: "report.docx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      contentBase64: zipWith(["[Content_Types].xml", "word/document.xml"]),
    }),
    uploaded,
  );

  // Two uploads of the same bytes at once: one row, the other gets 409.
  const same = uploadInput(
    f.companyId,
    AttachmentRecordType.INVOICE,
    f.openInvoice,
    "race",
  );
  const statuses = (await Promise.all([upload(same), upload(same)])).map(
    (response) => response.status,
  );
  expect(statuses.toSorted()).toEqual([200, 409]);

  // A draft journal entry is no evidence yet: its file may go.
  const draftEntry = crypto.randomUUID();
  await pg.query(
    "INSERT INTO journal_entries (id, company_id, entry_number, status) VALUES ($1, $2, 'JE-DRAFT', $3)",
    [draftEntry, f.companyId, JournalEntryStatus.DRAFT],
  );
  const draftFile = await read(
    await upload(
      uploadInput(
        f.companyId,
        AttachmentRecordType.JOURNAL_ENTRY,
        draftEntry,
        "draft",
      ),
    ),
    uploaded,
  );
  await read(await remove(draftFile.id), z.object({ id: z.uuid() }).loose());

  // Supplier credit notes take files; posted ones keep them.
  const creditNote = crypto.randomUUID();
  await pg.query(
    "INSERT INTO vendor_credit_notes VALUES ($1, $2, 'GS-17', 'Box Supplier', $3)",
    [creditNote, f.companyId, VendorCreditStatus.POSTED],
  );
  const creditFile = await read(
    await upload(
      uploadInput(
        f.companyId,
        AttachmentRecordType.VENDOR_CREDIT,
        creditNote,
        "credit",
      ),
    ),
    uploaded,
  );
  expect((await remove(creditFile.id)).status).toBe(403);
});
