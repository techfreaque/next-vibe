import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { users } from "next-vibe/identity/user/db";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { z } from "zod";

import {
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import billDetail from "@/payment/bill/[billId]/get/definition";

import { readOriginal, sha256 } from "./bytes";
import archive from "./definition";
import { RetentionReview } from "./enum";
import annualExport from "./export/definition";
import { SandboxArchiveAdapter } from "./external";
import hold from "./hold/definition";
import { EXPORT_VOLUME_SIZE, MAX_ORIGINAL_BYTES } from "./limits";
import original from "./original/definition";
import { archiveRetention } from "./retention";

test("gives archive searches a meaningful placeholder", () => {
  expect(archive.GET.fields.children.search).toMatchObject({
    placeholder: "list.search",
  });
});

test("keeps the supplier visible on compact archive records", () => {
  expect(archive.GET.ui).toMatchObject({
    view: { presentation: { priority: ["supplier", "documentDate", "amount", "held"] } },
  });
});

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
let archiveRoute: typeof import("./route");
let recordRoute: typeof import("./[id]/route");
let originalRoute: typeof import("./original/route");
let holdRoute: typeof import("./hold/route");
let exportRoute: typeof import("./export/route");
const base = `https://example.test/api/${defaultLocale}/finance/document-archive`;
const params = { params: Promise.resolve({ locale: defaultLocale }) };
const headers = {
  authorization: "Bearer fixture",
  "content-type": "application/json",
};

beforeAll(async () => {
  archiveRoute = await import("./route");
  recordRoute = await import("./[id]/route");
  originalRoute = await import("./original/route");
  holdRoute = await import("./hold/route");
  exportRoute = await import("./export/route");
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    ${looseTable(users)}
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, country text, fiscal_year_start integer DEFAULT 1,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
      user_id uuid NOT NULL, role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_bills (
      id uuid PRIMARY KEY, company_id uuid NOT NULL REFERENCES companies(id), bill_date timestamp NOT NULL,
      bill_number text NOT NULL, supplier_name text NOT NULL, total numeric NOT NULL,
      currency text NOT NULL, journal_entry_id uuid,
      vendor_id uuid,
      purchase_order_id uuid
    );
    CREATE TABLE journal_entries (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, source_id uuid NOT NULL,
      source_type text NOT NULL, status text NOT NULL, date timestamp NOT NULL
    );
  `);
  const migrations: string[] = [];
  for (const ddl of readTestMigrations()) {
    if (/\bCREATE\s+TABLE\s+"accounting_originals"\s*\(/iu.test(ddl)) {
      migrations.push(ddl);
    }
  }
  expect(migrations).toHaveLength(1);
  const [migration] = migrations;
  if (migration) {
    expect(migration).toContain(
      "CREATE TRIGGER accounting_originals_append_only",
    );
    expect(migration).toContain(
      "CREATE TRIGGER accounting_original_hold_events_append_only",
    );
    expect(migration).toContain(
      "CREATE TRIGGER accounting_originals_bill_company",
    );
    expect(migration).toContain(
      "CREATE TRIGGER accounting_originals_protect_bill_company",
    );
    await pg.exec(migration);
  }
  // The first import compiles the whole route.
}, 60_000);
afterAll(() => pg.close());

async function addMember(
  companyId: string,
  role: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole],
  active = true,
  platformRole:
    | typeof UserRole.ADMIN
    | typeof UserRole.CUSTOMER = UserRole.ADMIN,
): Promise<JwtPrivatePayloadType> {
  const account = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false as const,
    roles: [platformRole],
  };
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role, is_active) VALUES ($1, $2, $3, $4)",
    [companyId, account.id, role, active],
  );
  return account;
}

async function newBill(
  companyId: string,
  documentDate = "2026-07-14",
): Promise<string> {
  const billId = crypto.randomUUID();
  const posting = crypto.randomUUID();
  await pg.query(
    "INSERT INTO payment_bills VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
    [
      billId,
      companyId,
      documentDate,
      "INV-2026-14",
      "Test supplier",
      "123.45",
      "EUR",
      posting,
    ],
  );
  await pg.query(
    "INSERT INTO journal_entries VALUES ($1, $2, $3, $4, $5, $6)",
    [
      posting,
      companyId,
      billId,
      JournalSourceType.AP_BILL,
      JournalEntryStatus.POSTED,
      documentDate,
    ],
  );
  return billId;
}

async function fixture(country: string | null = "SK"): Promise<{
  companyId: string;
  billId: string;
  owner: JwtPrivatePayloadType;
}> {
  const companyId = crypto.randomUUID();
  await pg.query(
    "INSERT INTO companies (id, name, country) VALUES ($1, $2, $3)",
    [companyId, "Archive test company", country],
  );
  const owner = await addMember(companyId, CompanyMemberRole.OWNER);
  user = owner;
  return { companyId, billId: await newBill(companyId), owner };
}

function post<T>(
  path: string,
  handler: typeof archiveRoute.POST,
  data: T,
): Promise<Response> {
  return handler(
    new NextRequest(`${base}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    }),
    params,
  );
}

function lookup(
  data: typeof original.POST.types.RequestInput,
): Promise<Response> {
  return post("/original", originalRoute.POST, data);
}

function changeHold(
  data: typeof hold.POST.types.RequestInput,
): Promise<Response> {
  return post("/hold", holdRoute.POST, data);
}

function yearExport(
  data: typeof annualExport.POST.types.RequestInput,
): Promise<Response> {
  return post("/export", exportRoute.POST, data);
}

function register(
  data: typeof archive.POST.types.RequestInput,
): Promise<Response> {
  return post("", archiveRoute.POST, data);
}

function list(
  companyId: string,
  billId?: string,
  search?: string,
): Promise<Response> {
  const url = new URL(base);
  url.searchParams.set("companyId", companyId);
  if (billId) url.searchParams.set("billId", billId);
  if (search) url.searchParams.set("search", search);
  return archiveRoute.GET(new NextRequest(url, { headers }), params);
}

async function read<TSchema extends z.ZodType>(
  response: Response,
  schema: TSchema,
): Promise<z.output<TSchema>> {
  expect(response.status).toBe(200);
  const body = z
    .object({ success: z.literal(true), data: z.json() })
    .parse(await response.json());
  return schema.parse(body.data);
}

function pdf(label: string): Buffer {
  return Buffer.from(`%PDF-1.7\n% Synthetic ${label}\n%%EOF\n`);
}

function upload(
  companyId: string,
  billId: string,
  label = "origin",
): typeof archive.POST.types.RequestInput {
  return {
    companyId,
    billId,
    filename: `${label}.pdf`,
    file: pdf(label).toString("base64"),
    accountingDocument: true,
  };
}

function checkZip(data: string): Map<string, Buffer> {
  const archiveBytes = Buffer.from(data, "base64");
  const entries = new Map<string, Buffer>();
  let offset = 0;
  while (archiveBytes.readUInt32LE(offset) === 0x04034b50) {
    expect(archiveBytes.readUInt16LE(offset + 8)).toBe(0);
    const length = archiveBytes.readUInt32LE(offset + 18);
    const nameSize = archiveBytes.readUInt16LE(offset + 26);
    const path = archiveBytes
      .subarray(offset + 30, offset + 30 + nameSize)
      .toString("ascii");
    offset += 30 + nameSize + archiveBytes.readUInt16LE(offset + 28);
    entries.set(path, archiveBytes.subarray(offset, offset + length));
    offset += length;
  }
  expect(archiveBytes.readUInt32LE(offset)).toBe(0x02014b50);
  expect(archiveBytes.readUInt32LE(archiveBytes.length - 22)).toBe(0x06054b50);
  expect(archiveBytes.readUInt32LE(archiveBytes.length - 6)).toBe(offset);
  expect(archiveBytes.readUInt16LE(archiveBytes.length - 12)).toBe(
    entries.size,
  );
  return entries;
}

test("registers original bytes once under concurrent retries and verifies real record drilldown", async () => {
  const { companyId, billId, owner } = await fixture();
  await pg.query(
    "INSERT INTO users (id, email, public_name) VALUES ($1, 'olga@example.com', 'Olga Owner')",
    [owner.id],
  );
  const input = upload(companyId, billId);
  const [a, b] = await Promise.all([
    register(input),
    register({ ...input, filename: "renamed.pdf" }),
  ]);
  const [first, second] = await Promise.all([
    read(a, archive.POST.responseSchema),
    read(b, archive.POST.responseSchema),
  ]);
  expect(first.id).toBe(second.id);
  expect(Number(first.reused) + Number(second.reused)).toBe(1);

  const lookupResponse = await lookup({ companyId, billId, id: first.id });
  expect(lookupResponse.headers.get("cache-control")).toBe("private, no-store");
  const drilldown = await read(lookupResponse, original.POST.responseSchema);
  expect(Buffer.from(drilldown.contents, "base64").equals(pdf("origin"))).toBe(
    true,
  );
  expect(drilldown.original.sha256).toBe(
    createHash("sha256").update(pdf("origin")).digest("hex"),
  );
  expect(drilldown.original.recordedBy).toBe(owner.id);
  expect(drilldown.people).toEqual({ [owner.id]: "Olga Owner" });
  expect(drilldown.companyName).not.toBe("");
  expect(drilldown.original.minimumThrough).toBe("2036-12-31");
  expect(drilldown.original.reviewReason).toBe(RetentionReview.EXTENSIONS);

  const index = await read(
    await list(companyId, billId, "123.45"),
    archive.GET.responseSchema,
  );
  expect(index.originals.map(({ id }) => id)).toEqual([first.id]);
  expect(index.originals[0]?.filename).toBe(
    first.reused ? "renamed.pdf" : "origin.pdf",
  );
  expect(index.originals[0]).not.toHaveProperty("contents");
  expect(index.originals[0]).not.toHaveProperty("sha256");
  const openRecord = (): Promise<Response> =>
    recordRoute.GET(new NextRequest(`${base}/${first.id}`, { headers }), {
      params: Promise.resolve({ locale: defaultLocale, id: first.id }),
    });
  const result = await openRecord();
  expect(result.status).toBe(200);
  expect(result.headers.get("cache-control")).toBe("private, no-store");
  user = { ...owner, id: crypto.randomUUID() };
  expect((await openRecord()).status).toBe(404);
  user = owner;
  const otherBill = await newBill(companyId);
  expect(
    (await lookup({ companyId, billId: otherBill, id: first.id })).status,
  ).toBe(404);

  await expect(
    pg.query(
      "UPDATE accounting_originals SET filename = 'replacement.pdf' WHERE id = $1",
      [first.id],
    ),
  ).rejects.toThrow("append-only");
  await expect(
    pg.query("DELETE FROM accounting_originals WHERE id = $1", [first.id]),
  ).rejects.toThrow("append-only");
  await expect(
    pg.query(
      "UPDATE payment_bills SET company_id = gen_random_uuid() WHERE id = $1",
      [billId],
    ),
  ).rejects.toThrow("cannot change company");
});

test("enforces active company and bill authorization for every route", async () => {
  const own = await fixture();
  const { id } = await read(
    await register(upload(own.companyId, own.billId)),
    archive.POST.responseSchema,
  );
  const other = await fixture("DE");
  const ref = { companyId: own.companyId, billId: own.billId, id };
  expect((await register(upload(other.companyId, own.billId))).status).toBe(
    404,
  );
  expect((await list(other.companyId, own.billId)).status).toBe(404);
  expect((await lookup(ref)).status).toBe(403);
  expect((await lookup({ ...ref, companyId: other.companyId })).status).toBe(
    404,
  );
  expect(
    (
      await changeHold({
        ...ref,
        active: true,
        reason: "Foreign",
        previousSequence: 0,
      })
    ).status,
  ).toBe(403);
  expect(
    (await yearExport({ companyId: own.companyId, year: 2026 })).status,
  ).toBe(403);
  const customerOwner = await addMember(
    own.companyId,
    CompanyMemberRole.OWNER,
    true,
    UserRole.CUSTOMER,
  );
  user = customerOwner;
  expect((await lookup(ref)).status).toBe(200);
  expect(
    permissionsRegistry.validateEndpointAccess(
      original.POST,
      customerOwner,
      Platform.NEXT_PAGE,
    ).allowed,
  ).toBe(true);
  // Tenant users carry the CUSTOMER platform role; the bill record opens for
  // an owner of the bill's company (the repository enforces membership).
  expect(
    permissionsRegistry.validateEndpointAccess(
      billDetail.GET,
      customerOwner,
      Platform.NEXT_PAGE,
    ).allowed,
  ).toBe(true);
  expect(
    permissionsRegistry.validateEndpointAccess(
      billDetail.GET,
      own.owner,
      Platform.NEXT_PAGE,
    ).allowed,
  ).toBe(true);
  user = await addMember(own.companyId, CompanyMemberRole.VIEWER);
  expect((await lookup(ref)).status).toBe(403);
  expect((await register(upload(own.companyId, own.billId))).status).toBe(403);
  user = await addMember(own.companyId, CompanyMemberRole.OWNER, false);
  expect(
    (await yearExport({ companyId: own.companyId, year: 2026 })).status,
  ).toBe(403);
  user = undefined;
  expect([401, 403]).toContain((await lookup(ref)).status);
});

test("records and releases a legal hold with actor history without clearing retention review", async () => {
  const { companyId, billId, owner } = await fixture(null);
  const accountant = await addMember(companyId, CompanyMemberRole.ACCOUNTANT);
  user = accountant;
  const { id } = await read(
    await register(upload(companyId, billId)),
    archive.POST.responseSchema,
  );
  const ref = { companyId, billId, id };
  const place = {
    ...ref,
    active: true,
    reason: "Audit notice 174",
    previousSequence: 0,
  };
  const placed = await read(await changeHold(place), hold.POST.responseSchema);
  expect(await read(await changeHold(place), hold.POST.responseSchema)).toEqual(
    placed,
  );
  expect(
    (await changeHold({ ...place, reason: "Different reason" })).status,
  ).toBe(409);
  expect(
    (await read(await lookup(ref), original.POST.responseSchema)).original.held,
  ).toBe(true);
  const [listed] = (
    await read(await list(companyId, billId), archive.GET.responseSchema)
  ).originals;
  expect(listed?.held).toBe(true);
  const volume = await read(
    await yearExport({ companyId, year: 2026 }),
    annualExport.POST.responseSchema,
  );
  const manifest =
    checkZip(volume.contents).get("index.json")?.toString("utf8") ?? "null";
  expect(
    z
      .object({
        entries: z.array(
          z.object({
            id: z.uuid(),
            legalHold: z.object({
              active: z.boolean(),
              sequence: z.number(),
              recordedBy: z.uuid(),
            }),
          }),
        ),
      })
      .parse(JSON.parse(manifest)).entries,
  ).toEqual([
    {
      id,
      legalHold: {
        active: true,
        sequence: placed.sequence,
        recordedBy: accountant.id,
      },
    },
  ]);
  const release = {
    ...ref,
    active: false,
    reason: "Audit ended",
    previousSequence: placed.sequence,
  };
  expect((await changeHold(release)).status).toBe(403);
  user = owner;
  const released = await read(
    await changeHold(release),
    hold.POST.responseSchema,
  );
  expect(released.sequence).toBeGreaterThan(placed.sequence);
  const result = await read(await lookup(ref), original.POST.responseSchema);
  expect(result.original.held).toBe(false);
  expect(result.original.minimumThrough).toBeNull();
  expect(result.original.reviewReason).toBe(RetentionReview.JURISDICTION);
  expect(
    result.events.map(({ active, recordedBy, reason }) => [
      active,
      recordedBy,
      reason,
    ]),
  ).toEqual([
    [false, owner.id, release.reason],
    [true, accountant.id, place.reason],
  ]);
  await expect(
    pg.query(
      "DELETE FROM accounting_original_hold_events WHERE evidence_id = $1",
      [id],
    ),
  ).rejects.toThrow("append-only");
});

test("rolls back a storage failure, rejects damaged originals, and exports bounded verified ZIP volumes", async () => {
  const { companyId, billId } = await fixture();
  await pg.exec(
    "ALTER TABLE accounting_originals ADD CONSTRAINT archive_fixture_failure CHECK (filename <> 'fixture-failure.pdf')",
  );
  try {
    expect(
      (await register(upload(companyId, billId, "fixture-failure"))).status,
    ).toBe(500);
    expect(
      (await read(await list(companyId), archive.GET.responseSchema)).originals,
    ).toEqual([]);
  } finally {
    await pg.exec(
      "ALTER TABLE accounting_originals DROP CONSTRAINT archive_fixture_failure",
    );
  }
  const recovered = await read(
    await register(upload(companyId, billId, "fixture-failure")),
    archive.POST.responseSchema,
  );
  for (let index = 0; index < EXPORT_VOLUME_SIZE; index += 1) {
    expect(
      (await register(upload(companyId, billId, `document-${index}`))).status,
    ).toBe(200);
  }
  const first = await read(
    await yearExport({ companyId, year: 2026 }),
    annualExport.POST.responseSchema,
  );
  expect(first.count).toBe(EXPORT_VOLUME_SIZE);
  expect(first.next).not.toBeNull();
  expect(
    (await yearExport({ companyId, year: 2026, until: first.snapshot })).status,
  ).toBe(400);
  expect(
    (
      await yearExport({
        companyId,
        year: 2025,
        after: first.next ?? undefined,
        until: first.snapshot,
      })
    ).status,
  ).toBe(400);
  const relativePath = `originals/${recovered.id}.pdf`;
  const files = checkZip(first.contents);
  expect(files.get(relativePath)).toEqual(pdf("fixture-failure"));
  expect(files.get("SHA256SUMS")?.toString("utf8")).toContain(
    `${sha256(pdf("fixture-failure"))}  ${relativePath}\n`,
  );
  const manifest = z
    .object({
      companyId: z.uuid(),
      year: z.literal(2026),
      timestampType: z.literal("database"),
      entries: z.array(
        z.object({ id: z.uuid(), length: z.number(), path: z.string() }),
      ),
    })
    .parse(JSON.parse(files.get("index.json")?.toString("utf8") ?? "null"));
  expect(manifest.companyId).toBe(companyId);
  expect(manifest.entries).toHaveLength(EXPORT_VOLUME_SIZE);
  for (const row of manifest.entries) {
    expect(files.get(row.path)?.length).toBe(row.length);
  }

  expect(
    (await register(upload(companyId, billId, "after-snapshot"))).status,
  ).toBe(200);
  const second = await read(
    await yearExport({
      companyId,
      year: 2026,
      after: first.next ?? undefined,
      until: first.snapshot,
    }),
    annualExport.POST.responseSchema,
  );
  expect(second.count).toBe(1);
  expect(second.next).toBeNull();
  expect(
    checkZip(second.contents).get("index.json")?.toString("utf8"),
  ).not.toContain("after-snapshot");
  expect(
    (
      await read(
        await yearExport({ companyId, year: 2025 }),
        annualExport.POST.responseSchema,
      )
    ).count,
  ).toBe(0);

  await pg.exec(`
    ALTER TABLE accounting_originals DISABLE TRIGGER accounting_originals_append_only;
    ALTER TABLE accounting_originals DROP CONSTRAINT accounting_originals_digest;
  `);
  try {
    await pg.query(
      "UPDATE accounting_originals SET contents = $1 WHERE id = $2",
      [Buffer.alloc(pdf("fixture-failure").length), recovered.id],
    );
    expect((await lookup({ companyId, billId, id: recovered.id })).status).toBe(
      500,
    );
    expect((await yearExport({ companyId, year: 2026 })).status).toBe(500);
  } finally {
    await pg.query(
      "UPDATE accounting_originals SET contents = $1 WHERE id = $2",
      [pdf("fixture-failure"), recovered.id],
    );
    await pg.exec(`
      ALTER TABLE accounting_originals ADD CONSTRAINT accounting_originals_digest CHECK (sha256 = encode(sha256(contents), 'hex'));
      ALTER TABLE accounting_originals ENABLE TRIGGER accounting_originals_append_only;
    `);
  }
});

test("checks upload limits and holds dates and categories outside the verified profile", () => {
  expect(
    readOriginal(pdf("a").toString("base64"), "../foreign.pdf"),
  ).toBeNull();
  expect(readOriginal(pdf("a").toString("base64"), "wrong.png")).toBeNull();
  expect(
    readOriginal(
      Buffer.alloc(MAX_ORIGINAL_BYTES + 1).toString("base64"),
      "large.pdf",
    ),
  ).toBeNull();
  expect(
    readOriginal(
      Buffer.from("<!DOCTYPE a><a/>").toString("base64"),
      "doctype.xml",
    ),
  ).toBeNull();
  expect(
    readOriginal(
      Buffer.from("<Receipt>OK</Receipt>").toString("base64"),
      "original.xml",
    )?.mimeType,
  ).toBe("application/xml");
  const caseData = {
    country: "SK",
    accountingYear: 2026,
    accountingDocument: true,
  };
  expect(
    archiveRetention({ ...caseData, documentDate: "2026-05-31" })
      .minimumThrough,
  ).toBeNull();
  expect(
    archiveRetention({
      ...caseData,
      documentDate: "2026-06-01",
      accountingDocument: false,
    }).reviewReason,
  ).toBe(RetentionReview.CATEGORY);
  expect(
    archiveRetention({ ...caseData, documentDate: "2026-12-31" })
      .minimumThrough,
  ).toBe("2036-12-31");
  expect(
    archiveRetention({ ...caseData, documentDate: "2027-01-01" }).reviewReason,
  ).toBe(RetentionReview.DATE);
});

test("isolated WORM and timestamp adapter returns only synthetic receipts", async () => {
  const adapter = new SandboxArchiveAdapter();
  const bytes = pdf("sandbox");
  const upload = {
    key: "archive-sandbox/fixture",
    contents: bytes,
    sha256: sha256(bytes),
    retainThrough: null,
    legalHold: true,
  };
  const stored = await adapter.preserve(upload);
  expect(stored?.mode).toBe("sandbox");
  expect(await adapter.preserve(upload)).toEqual(stored);
  expect(await adapter.preserve({ ...upload, legalHold: false })).toBeNull();
  expect(
    await adapter.preserve({ ...upload, key: "production/fixture" }),
  ).toBeNull();
  expect(
    await adapter.preserve({ ...upload, contents: pdf("changed") }),
  ).toBeNull();
  expect((await adapter.attest(upload.sha256))?.mode).toBe("sandbox");
});
