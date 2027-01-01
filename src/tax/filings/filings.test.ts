import { readTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { resolve } from "node:path";
import { z } from "zod";

import { CompanyMemberRole } from "@/companies/enum";

import { buildKvDphXml } from "../vat-return/sk-kvdph";
import recordDefinition from "./[filingId]/definition";
import definition from "./definition";
import {
  FilingAction,
  FilingKind,
  FilingMode,
  FilingRelation,
  FilingStatus,
} from "./enum";
import originalDefinition from "./original/definition";

const pg = new PGlite();
const db = drizzle(pg);
let routeUser: JwtPrivatePayloadType | undefined;
mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType | undefined> =>
      Promise.resolve(routeUser),
  },
}));
let route: typeof import("./route");
let receiptRoute: typeof import("./original/route");
let recordRoute: typeof import("./[filingId]/route");
const base = `https://example.test/api/${defaultLocale}/tax/filings`;
const params = { params: Promise.resolve({ locale: defaultLocale }) };
const headers = {
  authorization: "Bearer fixture",
  "content-type": "application/json",
};
const vatId = "SK2021234567";
const attachment = Buffer.from(
  "<?xml version='1.0'?><Filing>submitted fixture</Filing>",
).toString("base64");
const evidence = Buffer.from(
  "<?xml version='1.0'?><Receipt>accepted workflow fixture</Receipt>",
).toString("base64");

beforeAll(async () => {
  route = await import("./route");
  receiptRoute = await import("./original/route");
  recordRoute = await import("./[filingId]/route");
  await pg.exec(`
    ${looseTable(installationModuleSettings)}
    CREATE TABLE users (id uuid PRIMARY KEY, public_name text, email text);
    CREATE TABLE companies (id uuid PRIMARY KEY, owner_user_id uuid NOT NULL, country text, vat_number text, is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies(id),
      user_id uuid NOT NULL REFERENCES users(id), role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp DEFAULT now(), created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE company_tax_regimes (company_id uuid NOT NULL, effective_from date NOT NULL, regime text NOT NULL);
  `);
  const createsFilings =
    /^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"public"\.)?"statutory_filings"\s*\(/imu;
  const migrations: string[] = [];
  for (const sql of readTestMigrations()) {
    if (createsFilings.test(sql)) {
      migrations.push(sql);
    }
  }
  expect(migrations).toHaveLength(1);
  const [migration] = migrations;
  if (migration) {
    await pg.exec(migration);
  }
  // The first import compiles the whole route.
}, 60_000);
afterAll(() => pg.close());

async function company(
  country: string,
  role: (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole] = CompanyMemberRole.ACCOUNTANT,
): Promise<{ id: string; user: JwtPrivatePayloadType }> {
  const id = crypto.randomUUID();
  const user = {
    id: crypto.randomUUID(),
    isPublic: false as const,
    leadId: crypto.randomUUID(),
    roles: [UserRole.CUSTOMER],
  };
  await pg.query("INSERT INTO users VALUES ($1, 'Alex Example', 'alex@example.com')", [user.id]);
  await pg.query(
    "INSERT INTO companies (id, owner_user_id, country, vat_number) VALUES ($1, $2, $3, $4)",
    [id, user.id, country, vatId],
  );
  await pg.query(
    "INSERT INTO company_members (company_id, user_id, role) VALUES ($1, $2, $3)",
    [id, user.id, role],
  );
  routeUser = user;
  return { id, user };
}

function stage(
  data: typeof definition.POST.types.RequestInput,
): Promise<Response> {
  return route.POST(
    new NextRequest(base, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    }),
    params,
  );
}
function act(
  data: typeof definition.PATCH.types.RequestInput,
): Promise<Response> {
  return route.PATCH(
    new NextRequest(base, {
      method: "PATCH",
      headers,
      body: JSON.stringify(data),
    }),
    params,
  );
}
function browse(companyId: string, filter = ""): Promise<Response> {
  return route.GET(
    new NextRequest(`${base}?companyId=${companyId}${filter}`, { headers }),
    params,
  );
}
function open(filingId: string): Promise<Response> {
  return recordRoute.GET(new NextRequest(`${base}/${filingId}`, { headers }), {
    params: Promise.resolve({ locale: defaultLocale, filingId }),
  });
}
function original(companyId: string, filingId: string): Promise<Response> {
  return receiptRoute.GET(
    new NextRequest(
      `${base}/original?companyId=${companyId}&filingId=${filingId}`,
      { headers },
    ),
    params,
  );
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

function draft(
  companyId: string,
  mode: (typeof FilingMode)[keyof typeof FilingMode] = FilingMode.MANUAL,
): typeof definition.POST.types.RequestInput {
  return {
    companyId,
    mode,
    kind: FilingKind.VAT,
    formCode: "FIXTURE-01",
    period: "2025-03",
    artifact: attachment,
  };
}

test("manual confirmation requires the exact download and a positive original; retries preserve events", async () => {
  const { id: companyId, user } = await company("PL");
  const input = draft(companyId);
  const [first, retry] = await Promise.all([stage(input), stage(input)]);
  const { filingId } = await read(first, definition.POST.responseSchema);
  expect((await read(retry, definition.POST.responseSchema)).filingId).toBe(
    filingId,
  );
  const [staged] = (
    await read(await browse(companyId), definition.GET.responseSchema)
  ).filings;
  expect(staged?.status).toBe(FilingStatus.DRAFT);
  expect(staged?.createdBy).toBe(user.id);
  const artifactSha256 = staged?.artifactSha256 ?? "";
  const confirmation = {
    companyId,
    filingId,
    artifactSha256,
    action: FilingAction.CONFIRM,
    positiveReceipt: true,
    receiptIssuer: "Fixture Authority",
    receiptReference: "ACK-01",
    submittedOn: "2025-04-04",
    acknowledgedOn: "2025-04-05",
    receipt: evidence,
  };
  expect((await act(confirmation)).status).toBe(409);
  expect((await original(companyId, filingId)).status).toBe(404);
  const exported = await read(
    await act({ companyId, filingId, action: FilingAction.EXPORT }),
    definition.PATCH.responseSchema,
  );
  expect(exported.state).toBe(FilingStatus.DOWNLOADED);
  expect(exported.original?.contents).toBe(attachment);
  expect(
    (await act({ ...confirmation, artifactSha256: "f".repeat(64) })).status,
  ).toBe(409);
  expect((await act({ ...confirmation, positiveReceipt: false })).status).toBe(
    400,
  );
  expect((await act({ ...confirmation, receipt: null })).status).toBe(400);
  expect((await act({ ...confirmation, receipt: attachment })).status).toBe(
    409,
  );
  expect(
    (await act({ ...confirmation, receiptReference: "sandbox-practice" }))
      .status,
  ).toBe(400);
  expect(
    (await read(await act(confirmation), definition.PATCH.responseSchema))
      .state,
  ).toBe(FilingStatus.CONFIRMED);
  const [confirmed] = (
    await read(await browse(companyId), definition.GET.responseSchema)
  ).filings;
  expect(confirmed?.status).toBe(FilingStatus.CONFIRMED);
  expect(confirmed?.resolvedBy).toBe(user.id);
  expect(
    (
      await read(
        await original(companyId, filingId),
        originalDefinition.GET.responseSchema,
      )
    ).contents,
  ).toBe(evidence);
  expect((await act(confirmation)).status).toBe(200);
  expect(
    (await act({ ...confirmation, receiptReference: "ACK-02" })).status,
  ).toBe(409);
  expect(
    (await read(await browse(companyId), definition.GET.responseSchema))
      .filings[0]?.resolvedAt,
  ).toBe(confirmed?.resolvedAt);

  const correction = await read(
    await stage({
      ...input,
      previousId: filingId,
      relation: FilingRelation.CORRECTION,
      artifact: Buffer.from("<Filing>corrected fixture</Filing>").toString(
        "base64",
      ),
    }),
    definition.POST.responseSchema,
  );
  expect(correction.filingId).not.toBe(filingId);
  await read(
    await act({
      companyId,
      filingId: correction.filingId,
      action: FilingAction.EXPORT,
    }),
    definition.PATCH.responseSchema,
  );
  const history = await read(
    await browse(companyId),
    definition.GET.responseSchema,
  );
  const corrected = history.filings.find(
    (filing) => filing.id === correction.filingId,
  );
  expect(
    history.filings.find((filing) => filing.id === filingId)?.successorId,
  ).toBe(corrected?.id);
  expect(
    (
      await act({
        ...confirmation,
        filingId: correction.filingId,
        artifactSha256: corrected?.artifactSha256,
      })
    ).status,
  ).toBe(409);
});

test("sandbox results stay simulated and do not expose an original receipt", async () => {
  const { id: companyId } = await company("AT");
  const { filingId } = await read(
    await stage(draft(companyId, FilingMode.SANDBOX)),
    definition.POST.responseSchema,
  );
  const request = { companyId, filingId, action: FilingAction.SIMULATE };
  const simulated = await read(
    await act(request),
    definition.PATCH.responseSchema,
  );
  expect(simulated.state).toBe(FilingStatus.SIMULATED);
  expect(simulated.sandboxReference?.startsWith("sandbox-")).toBe(true);
  expect(
    await read(await act(request), definition.PATCH.responseSchema),
  ).toEqual(simulated);
  expect((await act({ ...request, action: FilingAction.EXPORT })).status).toBe(
    409,
  );
  expect((await act({ ...request, action: FilingAction.CONFIRM })).status).toBe(
    409,
  );
  expect((await original(companyId, filingId)).status).toBe(404);
  const manual = await read(
    await stage(draft(companyId)),
    definition.POST.responseSchema,
  );
  expect(manual.filingId).not.toBe(filingId);
  expect((await act({ ...request, filingId: manual.filingId })).status).toBe(
    409,
  );
});

test("public, foreign and viewer actors cannot issue downloads or record receipts", async () => {
  const tenant = await company("SK");
  const { filingId } = await read(
    await stage(draft(tenant.id)),
    definition.POST.responseSchema,
  );
  const action = {
    companyId: tenant.id,
    filingId,
    action: FilingAction.EXPORT,
  };
  const outsider = await company("SK");
  expect((await browse(tenant.id)).status).toBe(403);
  expect((await act(action)).status).toBe(403);
  expect((await original(tenant.id, filingId)).status).toBe(403);
  expect((await act({ ...action, companyId: outsider.id })).status).toBe(404);
  expect(
    (
      await stage({
        ...draft(outsider.id),
        previousId: filingId,
        relation: FilingRelation.REPLACEMENT,
      })
    ).status,
  ).toBe(409);
  await pg.query("UPDATE company_members SET role = $1 WHERE company_id = $2", [
    CompanyMemberRole.VIEWER,
    tenant.id,
  ]);
  routeUser = tenant.user;
  expect((await browse(tenant.id)).status).toBe(200);
  expect((await stage(draft(tenant.id))).status).toBe(403);
  expect((await act(action)).status).toBe(403);
  expect((await original(tenant.id, filingId)).status).toBe(403);
  routeUser = undefined;
  expect((await browse(tenant.id)).status).toBeGreaterThanOrEqual(400);
  expect((await act(action)).status).toBeGreaterThanOrEqual(400);
  expect(
    permissionsRegistry.validateEndpointAccess(
      definition.GET,
      tenant.user,
      Platform.AI,
    ).allowed,
  ).toBe(true);
  expect(
    permissionsRegistry.validateEndpointAccess(
      definition.PATCH,
      tenant.user,
      Platform.AI,
    ).allowed,
  ).toBe(false);
  expect(
    permissionsRegistry.validateEndpointAccess(
      originalDefinition.GET,
      tenant.user,
      Platform.AI,
    ).allowed,
  ).toBe(false);
});

test("the official KVDPH form is scoped by profile, version, VAT ID and period", async () => {
  const { id: companyId } = await company("SK");
  const xml = buildKvDphXml({
    identity: {
      vatId,
      country: "SK",
      name: "Fixture",
      city: "Bratislava",
      postalCode: "81101",
      street: null,
      email: null,
    },
    period: { year: 2025, month: 3 },
    a1: [],
    a2: [],
    b1: [],
    b2: [],
    b31: null,
    c1: [],
    c2: [],
    d1: null,
    d2: null,
  });
  const request = {
    companyId,
    kind: FilingKind.CONTROL,
    period: "2025-03",
    artifact: Buffer.from(xml).toString("base64"),
  };
  expect((await stage({ ...request, period: "2024-12" })).status).toBe(400);
  expect((await stage({ ...request, period: "2025-04" })).status).toBe(400);
  expect(
    (
      await stage({
        ...request,
        artifact: Buffer.from(xml.replace(vatId, "SK1111111111")).toString(
          "base64",
        ),
      })
    ).status,
  ).toBe(400);
  expect(
    (
      await stage({
        ...request,
        artifact: Buffer.from(xml.replace("<Druh>R", "<Druh>D")).toString(
          "base64",
        ),
      })
    ).status,
  ).toBe(400);
  await read(await stage(request), definition.POST.responseSchema);
  const [staged] = (
    await read(await browse(companyId), definition.GET.responseSchema)
  ).filings;
  expect(staged?.formCode).toBe("KVDPHv25");
  expect(staged?.formValidFrom).toBe("2025-01-01");
  const foreign = await company("DE");
  expect((await stage({ ...request, companyId: foreign.id })).status).toBe(400);
});

test("the list filters by kind and state, and one filing opens for members only", async () => {
  const { id: companyId } = await company("PL", CompanyMemberRole.ACCOUNTANT);
  const { filingId } = await read(
    await stage(draft(companyId)),
    definition.POST.responseSchema,
  );
  const ids = async (filter: string): Promise<string[]> =>
    (
      await read(
        await browse(companyId, filter),
        definition.GET.responseSchema,
      )
    ).filings.map((filing) => filing.id);
  expect(await ids(`&kind=${FilingKind.VAT}`)).toEqual([filingId]);
  expect(await ids(`&kind=${FilingKind.STATEMENTS}`)).toEqual([]);
  expect(await ids(`&status=${FilingStatus.DRAFT}`)).toEqual([filingId]);
  expect(await ids(`&status=${FilingStatus.CONFIRMED}`)).toEqual([]);

  const filing = await read(
    await open(filingId),
    recordDefinition.GET.responseSchema,
  );
  expect(filing.name).toContain("March 2025");
  expect(filing.createdByName).toBe("Alex Example");
  expect(filing.canOperate).toBe(true);

  // From here on the caller belongs to another company.
  await company("PL");
  expect((await open(filingId)).status).toBe(404);
});
