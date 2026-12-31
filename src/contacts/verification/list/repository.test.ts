import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const emptyCompany = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const viewer = crypto.randomUUID();
const partner = crypto.randomUUID();
const stranger = crypto.randomUUID();

beforeAll(async () => {
  const role = CompanyMemberRole.VIEWER;
  const { VIES: vat, VAT_REGISTRATION: register } = VerificationCheckKind;
  const { WARNING, VERIFIED } = VerificationStatus;
  const { EU_VIES } = VerificationProvider;
  await pg.exec(`
    create table companies(id uuid primary key, is_active boolean);
    create table company_members(id uuid, company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    create table contact_partners(id uuid primary key, company_id uuid, name text, country text, vat_number text);
    create table contact_partner_verifications(id uuid primary key default gen_random_uuid(), company_id uuid, partner_id uuid, check_kind text, provider text, status text, subject text, source_date text, details jsonb default '{}', checked_at timestamp, checked_by_user_id uuid);
    insert into companies values ('${companyId}', true), ('${emptyCompany}', true), ('${otherCompany}', true);
    insert into company_members(company_id, user_id, role, is_active) values
      ('${companyId}', '${viewer}', '${role}', true), ('${emptyCompany}', '${viewer}', '${role}', true);
    insert into contact_partners values
      ('${partner}', '${companyId}', 'Example GmbH', 'DE', null), ('${stranger}', '${otherCompany}', 'Foreign', 'DE', null);
    insert into contact_partner_verifications(company_id, partner_id, check_kind, provider, status, checked_at) values
      ('${companyId}', '${partner}', '${vat}', '${EU_VIES}', '${VERIFIED}', now() - interval '1 day'),
      ('${companyId}', '${partner}', '${vat}', '${EU_VIES}', '${WARNING}', now()),
      ('${companyId}', '${partner}', '${register}', '${EU_VIES}', '${VERIFIED}', '2020-01-01'),
      ('${otherCompany}', '${stranger}', '${vat}', '${EU_VIES}', '${WARNING}', now());
  `);
});
afterAll(() => pg.close());

const listModule = import("./repository");

async function summary(
  company: string,
  status?: (typeof VerificationStatus)["VERIFIED"],
): Promise<[string, number, string | undefined][] | undefined> {
  const { VerificationListRepository } = await listModule;
  const result = await VerificationListRepository.open(
    { companyId: company, status, figures: ["collectionSummary"] },
    {
      id: viewer,
      leadId: crypto.randomUUID(),
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
    logger,
    defaultLocale,
  );
  return result.success
    ? result.data.collectionSummary?.rows.map(({ key, cells, tone }) => [
        key,
        Number(cells.count),
        tone,
      ])
    : undefined;
}

test("counts the latest check of each kind and colours what needs a look", async () => {
  expect(await summary(companyId)).toEqual([
    ["warnings", 1, "warning"],
    ["stale", 1, "warning"],
  ]);
  expect(await summary(companyId, VerificationStatus.VERIFIED)).toEqual([
    ["warnings", 0, "quiet"],
    ["stale", 1, "warning"],
  ]);
});

test("an empty company has zeros, another company is refused", async () => {
  expect(await summary(emptyCompany)).toEqual([
    ["warnings", 0, "quiet"],
    ["stale", 0, "quiet"],
  ]);
  expect(await summary(otherCompany)).toBeUndefined();
});
