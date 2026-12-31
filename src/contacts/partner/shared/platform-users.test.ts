/**
 * Contacts list: the company that sells the platform also lists every user
 * account from the users table (no copied contact rows). Customers paid at
 * least once; users never paid; a user with a contact record shows once.
 */

import assert from "node:assert/strict";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";

import { CompanyMemberRole } from "@/companies/enum";
import { BANK_SPLIT_LEDGER_TEST_DDL } from "@/finance/bank/tests/split-ledger-ddl";
import { PaymentStatus } from "@/payment/enum";
import { SubscriptionStatus } from "@/subscription/enum";

import {
  PartnerKind,
  PartnerRole,
  PartnerRoleFilter,
  PartnerStatusFilter,
  PartnerSubscription,
} from "../../enum";
import type { PartnerListResponseOutput } from "../list/definition";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const logger = createEndpointLogger(false, defaultLocale);
const seller = crypto.randomUUID();
const shop = crypto.randomUUID();
const admin = crypto.randomUUID();
const payer = crypto.randomUUID();
const canceled = crypto.randomUUID();
const freeUser = crypto.randomUUID();
const banned = crypto.randomUUID();
const linked = crypto.randomUUID();
const linkedPartner = crypto.randomUUID();
const vendor = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    create table companies(id uuid primary key,is_active boolean,name text);
    create table company_members(
      id uuid primary key default gen_random_uuid(),
      company_id uuid not null,
      user_id uuid not null,
      role text not null,
      is_active boolean not null default true,
      invited_by_user_id uuid,
      joined_at timestamp not null default now(),
      created_at timestamp not null default now(),
      updated_at timestamp not null default now()
    );
    create table users(id uuid primary key,email text,private_name text,public_name text,is_active boolean default true,is_banned boolean default false,created_at timestamp default now());
    create table contact_partners(id uuid primary key,company_id uuid,kind text,parent_id uuid,address_type text,name text,code text,email text,phone text,city text,country text,vat_number text,is_customer boolean default false,is_vendor boolean default false,is_active boolean default true,customer_payment_terms_days integer,tags jsonb default '[]',user_id uuid,created_at timestamp default now());
    create table payment_accounting_offers(id uuid primary key default gen_random_uuid(),company_id uuid,active boolean);
    create table payment_transactions(id uuid primary key default gen_random_uuid(),user_id uuid,status text,created_at timestamp default now());
    create table payment_invoices(id uuid primary key,company_id uuid,partner_id uuid,currency text,amount numeric(10,2),status text,metadata jsonb);
    create table payment_bills(id uuid primary key,company_id uuid,vendor_id uuid,currency text,total numeric(12,4),status text,metadata jsonb);
    create table supplier_evidence_records(id uuid primary key,bill_id uuid,company_id uuid,kind text);
    create table account_nodes(id uuid primary key,company_id uuid,subtype text);
    create table journal_entries(id uuid primary key,company_id uuid,source_type text,source_id uuid,status text,reversal_of_id uuid,reversed_by_id uuid);
    create table journal_entry_lines(journal_entry_id uuid,account_id uuid,type text,amount numeric,currency text);
    create table subscriptions(id uuid primary key default gen_random_uuid(),user_id uuid unique,status text,cancel_at_period_end boolean default false,cancel_at timestamp);
    create table custom_field_definitions(id uuid primary key default gen_random_uuid(),company_id uuid,entity text,key text,label text,field_type text,options jsonb default '[]',required boolean default false,show_in_list boolean default true,position integer default 0,is_active boolean default true,created_by_user_id uuid,created_at timestamp default now(),updated_at timestamp default now());
    create table custom_field_values(company_id uuid,entity text,record_id uuid,values jsonb default '{}',updated_by_user_id uuid,updated_at timestamp default now());

    insert into companies values ('${seller}',true,'Platform'),('${shop}',true,'Shop');
    insert into company_members(company_id,user_id,role,is_active) values
      ('${seller}','${admin}','${CompanyMemberRole.OWNER}',true),
      ('${shop}','${admin}','${CompanyMemberRole.OWNER}',true);
    insert into payment_accounting_offers(company_id,active) values ('${seller}',true);
    insert into users(id,email,private_name,public_name,is_banned) values
      ('${admin}','admin@example.com','Admin','admin',false),
      ('${payer}','payer@example.com','Paula Payer','paula',false),
      ('${canceled}','gone@example.com','','churned',false),
      ('${freeUser}','free@example.com','Fred Free','fred',false),
      ('${banned}','bad@example.com','Bad Actor','bad',true),
      ('${linked}','linked@example.com','Lina Linked','lina',false);
    insert into payment_transactions(user_id,status) values
      ('${payer}','${PaymentStatus.SUCCEEDED}'),
      ('${canceled}','${PaymentStatus.REFUNDED}'),
      ('${freeUser}','${PaymentStatus.EXPIRED}'),
      ('${linked}','${PaymentStatus.SUCCEEDED}');
    insert into subscriptions(user_id,status,cancel_at_period_end) values
      ('${payer}','${SubscriptionStatus.ACTIVE}',false),
      ('${canceled}','${SubscriptionStatus.ACTIVE}',true),
      ('${linked}','${SubscriptionStatus.ACTIVE}',false);
    insert into contact_partners(id,company_id,kind,address_type,name,email,is_customer,is_vendor,user_id) values
      ('${linkedPartner}','${seller}','${PartnerKind.PERSON}','enums.partnerAddressType.contact','Lina Linked','linked@example.com',true,false,'${linked}'),
      ('${vendor}','${seller}','${PartnerKind.COMPANY}','enums.partnerAddressType.contact','Hosting AG','bills@example.com',false,true,null);
  `);
  await pg.exec(BANK_SPLIT_LEDGER_TEST_DDL);
  await applyTestMigrationStatements(
    pg,
    "20261207192151_loud_hannibal_king",
    (statement) =>
      /^\s*CREATE TABLE "sales_(orders|order_lines|order_invoices)"/u.test(
        statement,
      ),
  );
  await applyTestMigrationStatements(
    pg,
    "20261229163611_sales_returns",
    (statement) =>
      /^\s*ALTER TABLE "sales_order_lines" ADD COLUMN "quantity_returned"/u.test(
        statement,
      ),
  );
});
afterAll(() => pg.close());

const list = async (
  role: (typeof PartnerRoleFilter)[keyof typeof PartnerRoleFilter],
  platformAdmin = true,
  companyId: string = seller,
  subscription?: (typeof PartnerSubscription)[keyof typeof PartnerSubscription],
): Promise<{ name: string; partner: boolean; sub: string | null }[]> =>
  (await listResult(role, platformAdmin, companyId, subscription)).partners.map(
    (row) => ({
      name: row.name,
      partner: row.partnerId !== null,
      sub: row.subscription,
    }),
  );

const listResult = async (
  role: (typeof PartnerRoleFilter)[keyof typeof PartnerRoleFilter],
  platformAdmin = true,
  companyId: string = seller,
  subscription?: (typeof PartnerSubscription)[keyof typeof PartnerSubscription],
): Promise<PartnerListResponseOutput> => {
  const { PartnerListRepository } = await import("../list/repository");
  const result = await PartnerListRepository.listPartners(
    {
      id: admin,
      leadId: admin,
      isPublic: false,
      roles: platformAdmin ? [UserRole.ADMIN] : [UserRole.CUSTOMER],
    },
    {
      companyId,
      role,
      status: PartnerStatusFilter.ACTIVE,
      subscription,
      page: 1,
      pageSize: 50,
    },
    logger,
    defaultLocale,
  );
  if (!result.success) {
    assert.fail(result.message);
  }
  return result.data;
};

test("everyone: customers first, then users, then suppliers, each once", async () => {
  expect(await list(PartnerRoleFilter.ALL)).toEqual([
    { name: "churned", partner: false, sub: PartnerSubscription.CANCELED },
    { name: "Lina Linked", partner: true, sub: PartnerSubscription.ACTIVE },
    { name: "Paula Payer", partner: false, sub: PartnerSubscription.ACTIVE },
    { name: "Admin", partner: false, sub: PartnerSubscription.NONE },
    { name: "Fred Free", partner: false, sub: PartnerSubscription.NONE },
    { name: "Hosting AG", partner: true, sub: null },
  ]);
});

test("role counts ignore the role filter and match each role's list", async () => {
  const result = await listResult(PartnerRoleFilter.CUSTOMER);
  expect(result.roleCounts).toEqual({ customer: 3, user: 2, vendor: 1, all: 6 });
  expect(result.partners.map((row) => row.role)).toEqual([
    PartnerRole.CUSTOMER,
    PartnerRole.CUSTOMER,
    PartnerRole.CUSTOMER,
  ]);
  expect((await listResult(PartnerRoleFilter.VENDOR)).partners[0]?.role).toBe(
    PartnerRole.VENDOR,
  );
});

test("customers paid at least once, users never paid, suppliers stay vendors", async () => {
  expect((await list(PartnerRoleFilter.CUSTOMER)).map((row) => row.name)).toEqual([
    "churned",
    "Lina Linked",
    "Paula Payer",
  ]);
  expect((await list(PartnerRoleFilter.USER)).map((row) => row.name)).toEqual([
    "Admin",
    "Fred Free",
  ]);
  expect((await list(PartnerRoleFilter.VENDOR)).map((row) => row.name)).toEqual([
    "Hosting AG",
  ]);
  expect(
    (
      await list(
        PartnerRoleFilter.CUSTOMER,
        true,
        seller,
        PartnerSubscription.CANCELED,
      )
    ).map((row) => row.name),
  ).toEqual(["churned"]);
});

test("only platform admins see accounts, and only in the selling company", async () => {
  expect(await list(PartnerRoleFilter.ALL, false)).toEqual([
    { name: "Lina Linked", partner: true, sub: PartnerSubscription.ACTIVE },
    { name: "Hosting AG", partner: true, sub: null },
  ]);
  expect(await list(PartnerRoleFilter.ALL, true, shop)).toEqual([]);
});
