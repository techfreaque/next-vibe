import { createHash, randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { parseSearchParams } from "next-vibe/core/route/next-request-parser";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";
import { serializeGetQuery } from "next-vibe/unified-ui/hooks/call-api";

import { CompanyMemberRole } from "@/companies/enum";
import {
  companyPaymentSettings,
  paymentInvoiceLines,
  paymentInvoices,
} from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";
import type {
  LegalSnapshot,
  PartySnapshot,
} from "@/tax/compliance/legal-snapshot";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import definitions, { type InvoiceEInvoiceResponseOutput } from "./definition";
import { SandboxStatus } from "./enum";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(fn: () => Promise<T>): Promise<T> => fn(),
}));

const companyId = randomUUID();
const otherCompanyId = randomUUID();
const memberId = randomUUID();
const inactiveMemberId = randomUUID();
const viewerId = randomUUID();
const inactiveCompanyId = randomUUID();
const outsideBuyerId = randomUUID();
const companyJournalId = randomUUID();
const outsideJournalId = randomUUID();
const invoiceOwnerId = randomUUID();
const invoiceId = randomUUID();
const invalidInvoiceId = randomUUID();
const personalInvoiceId = randomUUID();
const otherInvoiceId = randomUUID();
const germanInvoiceId = randomUUID();
const savedBuyerReference = "04011000-12345ABCD-12";

const issuer: PartySnapshot = {
  name: "Rieka Studio",
  country: "SK",
  addressLine1: "Námestie 3",
  addressLine2: null,
  city: "Bratislava",
  postalCode: "81101",
  registrationNumber: "12345678",
  taxId: "2020000001",
  vatNumber: "SK2020000001",
  email: "sender@example.invalid",
};
const buyer: PartySnapshot = {
  ...issuer,
  name: "Dub Studio",
  registrationNumber: "23456789",
  taxId: "2020000002",
  vatNumber: "SK2020000002",
};
const legal: LegalSnapshot = {
  version: 1,
  country: "SK",
  regime: CompanyTaxRegime.STANDARD,
  treatment: VatTreatment.DOMESTIC,
  issueDate: "2026-11-10",
  supplyDate: "2026-11-10",
  issuer,
  customer: buyer,
  notes: [],
};
const germanIssuer: PartySnapshot = {
  ...issuer,
  country: "DE",
  city: "Berlin",
  postalCode: "10115",
  vatNumber: "DE123456789",
  phone: "+49305550100",
};
const logger = createEndpointLogger(false, defaultLocale);
let routeUser: JwtPrivatePayloadType = {
  leadId: randomUUID(),
  id: memberId,
  isPublic: false,
  roles: [UserRole.ADMIN],
};
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType> =>
      Promise.resolve(routeUser),
  },
}));

beforeAll(async () => {
  await pg.exec(`
    create table companies(
      id uuid primary key, name text not null, is_active boolean not null,
      country text, address_line1 text, address_line2 text, city text, postal_code text,
      registration_number text, tax_id text, vat_number text, email text, phone text
    );
    create table company_tax_regimes(company_id uuid, effective_from date, regime text);
    create table journal_entries(id uuid primary key, company_id uuid, date timestamp);
    create table users(id uuid primary key, public_name text, private_name text, email text);
    create table user_addresses(
      id uuid primary key default gen_random_uuid(), user_id uuid, label text,
      full_name text, company text, phone text, vat_number text, tax_id text,
      address_line1 text, address_line2 text, city text, region text, postal_code text,
      country text, is_default_billing boolean, is_default_delivery boolean,
      created_at timestamp default now(), updated_at timestamp default now()
    );
    create table company_members(company_id uuid, user_id uuid, role text, is_active boolean);
    create table payment_invoices(id uuid primary key, user_id uuid, company_id uuid, provider_invoice_id text, invoice_number text, invoice_sequence_number int, amount numeric, currency text, status text, invoice_url text, invoice_pdf text, invoice_date date not null default current_date, due_date timestamp, paid_at timestamp, callback_token text, notes text, journal_entry_id uuid, partner_id uuid, payment_terms_id uuid, metadata jsonb, created_at timestamp default now(), updated_at timestamp default now());
    create table payment_invoice_lines(id uuid primary key default gen_random_uuid(), invoice_id uuid, description text, product_id uuid, revenue_account_id uuid, dimension_id uuid, quantity numeric, unit_price numeric, tax_rate numeric, tax_amount numeric, line_total numeric, sort_order integer default 0, created_at timestamp default now(), updated_at timestamp default now());
    create table company_payment_settings(company_id uuid primary key, bank_account_holder text, bank_iban text, bank_bic text, stripe_enabled boolean default false, stripe_account_label text, stripe_clearing_account_id uuid, auto_book_stripe_payments boolean default true, recurring_invoices_enabled boolean default false, updated_by_user_id uuid, updated_at timestamp default now());
  `);
  await pg.query(
    "insert into companies (id, name, is_active, country) values ($1, 'Rieka Studio', true, 'SK'), ($2, 'Other', true, 'SK'), ($3, 'Inactive', false, 'SK')",
    [companyId, otherCompanyId, inactiveCompanyId],
  );
  await pg.query(
    "insert into company_members values ($1, $2, $3, true), ($1, $4, $3, false), ($2, $5, $3, true), ($1, $6, $7, true), ($8, $2, $3, true)",
    [
      companyId,
      memberId,
      CompanyMemberRole.ACCOUNTANT,
      inactiveMemberId,
      invoiceOwnerId,
      viewerId,
      CompanyMemberRole.VIEWER,
      inactiveCompanyId,
    ],
  );
  await pg.query(
    "insert into journal_entries values ($1, $2, '2026-10-10'), ($3, $4, '1999-11-30')",
    [companyJournalId, companyId, outsideJournalId, otherCompanyId],
  );
  await pg.query(
    "insert into users values ($1, 'Outside buyer', 'Outside buyer private name', 'private@example.invalid')",
    [outsideBuyerId],
  );
  await pg.query(
    "insert into user_addresses (user_id, full_name, address_line1, city, postal_code, country, is_default_billing) values ($1, 'Outside buyer private name', 'Private Street 321', 'Foreign City', '45678', 'DE', true)",
    [outsideBuyerId],
  );
  await db.insert(companyPaymentSettings).values({ companyId });

  const invoice = {
    userId: invoiceOwnerId,
    companyId,
    status: InvoiceStatus.OPEN,
    amount: "123.00",
    currency: "EUR",
    invoiceDate: legal.issueDate,
    dueDate: new Date("2026-12-10"),
    metadata: { legal },
  } satisfies Partial<typeof paymentInvoices.$inferInsert>;
  await db.insert(paymentInvoices).values([
    {
      ...invoice,
      id: invoiceId,
      providerInvoiceId: "fixture-1",
      invoiceNumber: "INV-1",
    },
    {
      ...invoice,
      id: invalidInvoiceId,
      providerInvoiceId: "fixture-2",
      invoiceNumber: "INV-2",
      metadata: {
        legal: {
          ...legal,
          customer: {
            ...buyer,
            taxId: null,
            vatNumber: null,
            registrationNumber: null,
          },
        },
      },
    },
    {
      ...invoice,
      id: personalInvoiceId,
      companyId: null,
      providerInvoiceId: "fixture-3",
      invoiceNumber: "INV-3",
    },
    {
      ...invoice,
      id: otherInvoiceId,
      companyId: otherCompanyId,
      providerInvoiceId: "fixture-4",
      invoiceNumber: "INV-4",
    },
    {
      ...invoice,
      id: germanInvoiceId,
      providerInvoiceId: "fixture-5",
      invoiceNumber: "INV-5",
      metadata: {
        buyerReference: savedBuyerReference,
        legal: {
          ...legal,
          country: "DE",
          issuer: germanIssuer,
          customer: {
            ...germanIssuer,
            name: "Maple Studio",
            vatNumber: "DE987654321",
          },
        },
      },
    },
  ]);
  await db.insert(paymentInvoiceLines).values(
    [
      invoiceId,
      invalidInvoiceId,
      personalInvoiceId,
      otherInvoiceId,
      germanInvoiceId,
    ].map((id) => ({
      invoiceId: id,
      description: "Účtovné služby",
      quantity: 1,
      unitPrice: 100,
      taxRate: 0.23,
      taxAmount: 23,
      lineTotal: 123,
    })),
  );
}, 30_000);

afterAll(() => pg.close());

async function getEInvoice(
  actor: string,
  id: string,
  sandbox?: boolean,
  buyerReference?: string,
): Promise<ResponseType<InvoiceEInvoiceResponseOutput>> {
  const { InvoiceEInvoiceRepository } = await import("./repository");
  return InvoiceEInvoiceRepository.getEInvoice(
    actor,
    { invoiceId: id },
    definitions.GET.requestSchema.parse(
      parseSearchParams(
        new URLSearchParams(serializeGetQuery({ sandbox, buyerReference })),
      ),
    ),
    logger,
  );
}

test("the company training request round-trips the actual country-profile export without dispatch", async () => {
  const blockedFetch = Object.assign(
    () => Promise.resolve(new Response(null, { status: 500 })),
    { preconnect: globalThis.fetch.preconnect },
  );
  const network = spyOn(globalThis, "fetch").mockImplementation(blockedFetch);
  try {
    const [normal, training, replay] = await Promise.all([
      getEInvoice(memberId, invoiceId),
      getEInvoice(memberId, invoiceId, true),
      getEInvoice(memberId, invoiceId, true),
    ]);
    expect(normal.success && normal.data.training).toBeUndefined();
    expect(normal.success && normal.data.canRunSandbox).toBe(true);
    expect(training.success).toBe(true);
    expect(replay).toEqual(training);
    if (normal.success && training.success) {
      expect(training.data.xml).toBe(normal.data.xml);
      expect(training.data.xml).toContain("<cbc:ID>INV-1</cbc:ID>");
      expect(training.data.xml).toContain('schemeID="0245">2020000002');
      const parsed = definitions.GET.responseSchema.safeParse(training.data);
      expect(parsed.success ? [] : parsed.error.issues).toEqual([]);
      const { training: receipt } = training.data;
      expect(receipt?.status).toBe(SandboxStatus.RECEIVED);
      if (receipt?.status === SandboxStatus.RECEIVED) {
        expect(receipt.receiptId).toMatch(/^sandbox-[0-9a-f]{64}$/);
        expect(receipt.recipient).toBe("0245:2020000002");
        expect(receipt.sha256).toBe(
          createHash("sha256").update(normal.data.xml).digest("hex"),
        );
      }
    }
    expect(network).not.toHaveBeenCalled();
  } finally {
    network.mockRestore();
  }
});

test("clearing the optional Peppol reference still simulates and XRechnung identifies BT-10", async () => {
  expect(
    definitions.GET.formSchema.safeParse({
      invoiceId: germanInvoiceId,
      buyerReference: "",
    }).success,
  ).toBe(true);
  const saved = await getEInvoice(memberId, germanInvoiceId, true);
  expect(saved.success && saved.data.xrechnung?.missingFields).toEqual([]);
  expect(saved.success && saved.data.xml).toContain(savedBuyerReference);

  for (const reference of ["", "  "]) {
    const cleared = await getEInvoice(
      memberId,
      germanInvoiceId,
      true,
      reference,
    );
    expect(cleared.success && cleared.data.training?.status).toBe(
      SandboxStatus.RECEIVED,
    );
    if (cleared.success) {
      expect(cleared.data.xml).not.toContain(savedBuyerReference);
      expect(cleared.data.xml).toContain(
        "<cbc:BuyerReference>INV-5</cbc:BuyerReference>",
      );
      expect(
        cleared.data.xrechnung?.missingFields.map(({ field }) => field),
      ).toEqual(["BT-10"]);
    }
  }
});

test("failed preflight returns the existing field errors and no sandbox receipt", async () => {
  const result = await getEInvoice(memberId, invalidInvoiceId, true);
  expect(result.success && result.data).toMatchObject({
    ready: false,
    missingFields: [expect.objectContaining({ field: "BT-49" })],
    training: { status: SandboxStatus.VALIDATION_FAILED },
  });
  expect(result.success && result.data.training).toEqual({
    status: SandboxStatus.VALIDATION_FAILED,
  });
});

test("only active company members may train; invoice ownership and other memberships grant no access", async () => {
  const outcomes = await Promise.all([
    getEInvoice(invoiceOwnerId, invoiceId, true),
    getEInvoice(inactiveMemberId, invoiceId, true),
    getEInvoice(memberId, otherInvoiceId, true),
    getEInvoice(invoiceOwnerId, personalInvoiceId, true),
  ]);
  for (const result of outcomes) {
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  const personal = await getEInvoice(invoiceOwnerId, personalInvoiceId);
  expect(personal.success && personal.data.canRunSandbox).toBe(false);
  expect(outcomes[3]).toMatchObject({
    message: definitions.GET.scopedTranslation
      .scopedT(defaultLocale)
      .t("sandbox.unavailable"),
  });
});

async function addExportFixture(
  override: Partial<typeof paymentInvoices.$inferInsert>,
): Promise<string> {
  const id = randomUUID();
  await db.insert(paymentInvoices).values({
    id,
    userId: invoiceOwnerId,
    companyId,
    invoiceNumber: id,
    providerInvoiceId: id,
    status: InvoiceStatus.OPEN,
    amount: "123.00",
    currency: "EUR",
    dueDate: new Date("2026-12-10"),
    createdAt: new Date("2026-11-01"),
    invoiceDate: "2026-11-01",
    metadata: { legal },
    ...override,
  });
  return id;
}

test("legacy export uses a saved buyer name, the stored invoice date and no foreign party data", async () => {
  const fixture = {
    metadata: {
      customerId: outsideBuyerId,
      customerName: "Historic buyer on invoice",
    },
  };
  const foreignLink = await addExportFixture({
    ...fixture,
    journalEntryId: outsideJournalId,
  });
  const ownLink = await addExportFixture({
    ...fixture,
    journalEntryId: companyJournalId,
    invoiceDate: "2026-10-10",
  });
  const original = await getEInvoice(memberId, foreignLink);
  const own = await getEInvoice(memberId, ownLink);

  expect(original.success && original.data.xml).toContain(
    "<cbc:IssueDate>2026-11-01</cbc:IssueDate>",
  );
  expect(original.success && original.data.xml).toContain(
    "Historic buyer on invoice",
  );
  if (original.success) {
    expect(original.data.xml).not.toContain("1999-11-30");
    expect(original.data.xml).not.toContain("Outside buyer private name");
    expect(original.data.xml).not.toContain("Private Street 321");
    expect(original.data.xml).not.toContain("private@example.invalid");
  }
  expect(own.success && own.data.xml).toContain(
    "<cbc:IssueDate>2026-10-10</cbc:IssueDate>",
  );
});

test("credit-note references require the same company or the same personal invoice owner", async () => {
  const anotherPersonal = await addExportFixture({
    companyId: null,
    userId: memberId,
    invoiceNumber: "OTHER-PERSONAL-NUMBER",
  });
  const cases = [
    {
      companyId: null,
      original: anotherPersonal,
      number: "OTHER-PERSONAL-NUMBER",
      actor: invoiceOwnerId,
      allowed: false,
    },
    {
      companyId: null,
      original: invoiceId,
      number: "INV-1",
      actor: invoiceOwnerId,
      allowed: false,
    },
    {
      companyId: null,
      original: personalInvoiceId,
      number: "INV-3",
      actor: invoiceOwnerId,
      allowed: true,
    },
    {
      companyId,
      original: otherInvoiceId,
      number: "INV-4",
      actor: memberId,
      allowed: false,
    },
    {
      companyId,
      original: invoiceId,
      number: "INV-1",
      actor: memberId,
      allowed: true,
    },
  ];
  for (const { companyId: scope, original, number, actor, allowed } of cases) {
    const creditNote = await addExportFixture({
      companyId: scope,
      providerInvoiceId: `CN-${randomUUID()}`,
      metadata: { legal, originalInvoiceId: original },
    });
    const result = await getEInvoice(actor, creditNote);
    expect(
      result.success && result.data.xml.includes(`<cbc:ID>${number}</cbc:ID>`),
    ).toBe(allowed);
    expect(result.success).toBe(true);
  }
});

test("viewers can export company invoices but only finance managers can run the sandbox", async () => {
  const viewer = await getEInvoice(viewerId, invoiceId);
  expect(viewer).toMatchObject({
    success: true,
    data: { canRunSandbox: false },
  });
  expect(await getEInvoice(viewerId, invoiceId, true)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  const inactiveInvoice = await addExportFixture({
    companyId: inactiveCompanyId,
  });
  expect(await getEInvoice(memberId, inactiveInvoice)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
});

test("the route separates access from platform roles for company and personal exports", async () => {
  const { GET } = await import("./route");
  const originalActor = routeUser;
  const request = (id: string): Promise<Response> =>
    GET(
      new NextRequest(
        `https://example.test/api/${defaultLocale}/payment/invoice/${id}/e-invoice`,
      ),
      { params: Promise.resolve({ locale: defaultLocale, invoiceId: id }) },
    );
  try {
    for (const role of [
      UserRole.ADMIN,
      UserRole.CUSTOMER,
      UserRole.PARTNER_ADMIN,
      UserRole.PARTNER_EMPLOYEE,
    ]) {
      routeUser = { ...originalActor, roles: [role] };
      expect(
        permissionsRegistry.validateEndpointAccess(
          definitions.GET,
          routeUser,
          Platform.NEXT_API,
        ).allowed,
      ).toBe(true);
      expect((await request(invoiceId)).status).toBe(200);
      expect((await request(otherInvoiceId)).status).toBe(403);
      expect((await request(personalInvoiceId)).status).toBe(403);
      routeUser = { ...routeUser, id: invoiceOwnerId };
      expect((await request(personalInvoiceId)).status).toBe(200);
      expect((await request(invoiceId)).status).toBe(403);
    }
    expect(
      permissionsRegistry.validateEndpointAccess(
        definitions.GET,
        {
          isPublic: true,
          leadId: routeUser.leadId,
          roles: [UserRole.PUBLIC],
        },
        Platform.NEXT_API,
      ).allowed,
    ).toBe(false);
  } finally {
    routeUser = originalActor;
  }
});
