import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { and, eq, getTableColumns } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { bindResourceViewRef } from "next-vibe/core/definition/resource-view-resolver";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { getDocumentAccess, getDocumentCompanies } from "@/finance/document-company-scope";
import { readCompanyOwnerBilling } from "@/subscription/company/[companyId]/owner-billing";
import { subscriptions } from "@/subscription/db";

import companyDetail from "../[companyId]/get/definition";
import { RemoveMemberRepository } from "../[companyId]/members/[memberId]/remove/repository";
import { UpdateRoleRepository } from "../[companyId]/members/[memberId]/update-role/repository";
import invite from "../[companyId]/members/invite/definition";
import { MemberInviteRepository } from "../[companyId]/members/invite/repository";
import { MembersListRepository } from "../[companyId]/members/list/repository";
import { companies, type CompanyMember, companyMembers } from "../db";
import { CompanyMemberRole, CompanyType } from "../enum";
import companyList from "../list/definition";
import { CompaniesListRepository } from "../list/repository";
import { CompaniesRepository, CompanyAuthRepository } from "../repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
let routeUser: JwtPrivatePayloadType | undefined;
mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (): Promise<JwtPrivatePayloadType | undefined> =>
      Promise.resolve(routeUser),
  },
}));
const logger = createEndpointLogger(false, defaultLocale);
const forbidden = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
const conflict = { success: false, errorType: ErrorResponseTypes.CONFLICT };
const notFound = { success: false, errorType: ErrorResponseTypes.NOT_FOUND };

beforeAll(async () => {
  const subscriptionColumns = Object.values(getTableColumns(subscriptions)).map(
    (column) => `"${column.name}" ${column.getSQLType()}`,
  );
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY, email text NOT NULL UNIQUE, public_name text NOT NULL
    );
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, type text NOT NULL,
      owner_user_id uuid NOT NULL REFERENCES users(id),
      vat_number text, tax_id text, registration_number text, country text,
      currency text DEFAULT 'EUR', fiscal_year_start int DEFAULT 1,
      address_line1 text, address_line2 text, city text, region text, postal_code text,
      email text, phone text, website text, logo_url text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id),
      user_id uuid NOT NULL REFERENCES users(id),
      role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid REFERENCES users(id), joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (company_id, user_id)
    );
    CREATE TABLE subscriptions (${subscriptionColumns.join(", ")});
  `);
});
afterAll(() => pg.close());

async function createUser(): Promise<{ id: string; email: string }> {
  const id = crypto.randomUUID();
  const email = `${id}@example.test`;
  await pg.query(
    "INSERT INTO users (id, email, public_name) VALUES ($1, $2, $3)",
    [id, email, "Company test user"],
  );
  return { id, email };
}

async function addMember(
  companyId: string,
  role: CompanyMember["role"],
  userId: string,
  isActive = true,
): Promise<{ id: string; userId: string }> {
  const id = crypto.randomUUID();
  await db
    .insert(companyMembers)
    .values({ id, companyId, userId, role, isActive });
  return { id, userId };
}

async function createCompany(): Promise<{
  companyId: string;
  owner: { id: string; userId: string };
}> {
  const ownerUser = await createUser();
  const companyId = crypto.randomUUID();
  await db.insert(companies).values({
    id: companyId,
    ownerUserId: ownerUser.id,
    name: "Company access test",
    type: CompanyType.B2B,
  });
  const owner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    ownerUser.id,
  );
  return { companyId, owner };
}

const minima = [
  null,
  CompanyMemberRole.VIEWER,
  CompanyMemberRole.MEMBER,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.OWNER,
];

const matrix = [
  {
    role: CompanyMemberRole.VIEWER,
    allows: [true, true, false, false, false, false],
  },
  {
    role: CompanyMemberRole.MEMBER,
    allows: [true, true, true, false, false, false],
  },
  {
    role: CompanyMemberRole.ACCOUNTANT,
    allows: [true, true, true, true, false, false],
  },
  {
    role: CompanyMemberRole.ADMIN,
    allows: [true, true, true, true, true, false],
  },
  {
    role: CompanyMemberRole.OWNER,
    allows: [true, true, true, true, true, true],
  },
];

for (const { role, allows } of matrix) {
  test(`applies each membership minimum to ${role}`, async () => {
    const { companyId } = await createCompany();
    const user = await createUser();
    await addMember(companyId, role, user.id);

    for (const [index, minimum] of minima.entries()) {
      const result = await CompanyAuthRepository.requireMember(
        user.id,
        companyId,
        minimum,
        logger,
      );
      if (allows[index]) {
        expect(result).toMatchObject({
          success: true,
          data: { companyId, userId: user.id, role, isActive: true },
        });
      } else {
        expect(result).toMatchObject(forbidden);
      }
    }
  });
}

test("grants and revokes books read access while company operations remain closed", async () => {
  const { companyId, owner } = await createCompany();
  const colleague = await createUser();
  const otherPerson = await createUser();
  const role = CompanyMemberRole.BOOKS_VIEWER;
  expect(await MemberInviteRepository.inviteMember(
    companyId,
    owner.userId,
    { email: colleague.email, role, expectedUserId: otherPerson.id },
    logger,
  )).toMatchObject({ success: true });
  expect(await MembersListRepository.listMembers(
    companyId, owner.userId, logger, defaultLocale, { userId: colleague.id },
  )).toMatchObject({ success: true, data: { members: [] } });
  expect(await MemberInviteRepository.inviteMember(
    companyId,
    owner.userId,
    { email: colleague.email, role, expectedUserId: colleague.id },
    logger,
  )).toMatchObject({ success: true });
  expect(await MembersListRepository.listMembers(
    companyId, owner.userId, logger, defaultLocale, { userId: colleague.id },
  )).toMatchObject({ success: true, data: { members: [{ userId: colleague.id, role }] } });
  const reader = await CompanyAuthRepository.requireBooksReader(colleague.id, companyId, logger);
  expect(reader).toMatchObject({ success: true, data: { role: CompanyMemberRole.BOOKS_VIEWER } });
  if (!reader.success) {
    return;
  }
  expect(await CompanyAuthRepository.openBooksCompany(colleague.id, undefined, logger)).toMatchObject({
    success: true,
    data: { companyId, role: CompanyMemberRole.BOOKS_VIEWER },
  });
  const { companyId: otherCompany } = await createCompany();
  expect(await CompanyAuthRepository.requireBooksReader(colleague.id, otherCompany, logger)).toMatchObject(forbidden);
  for (const minimum of minima) {
    expect(await CompanyAuthRepository.requireMember(colleague.id, companyId, minimum, logger))
      .toMatchObject(forbidden);
  }
  expect(await CompanyAuthRepository.openCompany(colleague.id, undefined, logger)).toMatchObject({
    success: true,
    data: null,
  });
  expect(await getDocumentCompanies(colleague.id, companyId)).toEqual([]);
  expect(await getDocumentAccess(colleague.id, { companyId })).toBeNull();
  expect(await MembersListRepository.listMembers(companyId, colleague.id, logger)).toMatchObject(forbidden);

  expect(await RemoveMemberRepository.removeMember(
    companyId, reader.data.id, owner.userId, logger, defaultLocale, CompanyMemberRole.MEMBER,
  )).toMatchObject({ success: false });
  expect(await CompanyAuthRepository.requireBooksReader(colleague.id, companyId, logger))
    .toMatchObject({ success: true });
  expect(await RemoveMemberRepository.removeMember(
    companyId, reader.data.id, owner.userId, logger, defaultLocale, role,
  )).toMatchObject({ success: true });
  expect(await CompanyAuthRepository.requireBooksReader(colleague.id, companyId, logger)).toMatchObject(forbidden);
});

test("the admin directory opens only profiles the caller can read", async () => {
  const { companyId, owner } = await createCompany();
  const outsider = await createCompany();
  const inactiveCompany = await createCompany();
  const inactiveMembership = await createCompany();
  const booksOnly = await createCompany();
  await db.update(companies).set({ isActive: false })
    .where(eq(companies.id, inactiveCompany.companyId));
  await addMember(inactiveCompany.companyId, CompanyMemberRole.ADMIN, owner.userId);
  await addMember(inactiveMembership.companyId, CompanyMemberRole.ADMIN, owner.userId, false);
  await addMember(booksOnly.companyId, CompanyMemberRole.BOOKS_VIEWER, owner.userId);

  const adminUser: JwtPrivatePayloadType = {
    id: owner.userId,
    leadId: crypto.randomUUID(),
    roles: [UserRole.ADMIN],
    isPublic: false,
  };
  const query = { search: "Company access test", pageSize: 100 };
  const own = await CompaniesListRepository.listUserCompanies(adminUser, query, logger);
  const all = await CompaniesListRepository.listUserCompanies(adminUser, { ...query, includeAll: true }, logger);
  const open = companyList.GET.ui?.kind === "collection"
    ? companyList.GET.ui.view?.open
    : undefined;

  expect(own.success).toBe(true);
  expect(all.success).toBe(true);
  expect(open).toBeDefined();
  if (!own.success || !all.success || !open) {
    return;
  }
  expect(own.data.companies.map(({ id }) => id)).not.toContain(outsider.companyId);
  const inaccessible = [outsider, inactiveCompany, inactiveMembership, booksOnly];
  const ids = [companyId, ...inaccessible.map((entry) => entry.companyId)];
  const rows = all.data.companies.filter(({ id }) => ids.includes(id));
  expect(rows).toHaveLength(ids.length);

  for (const row of rows) {
    const canRead = row.id === companyId;
    expect(row.profileCompanyId).toBe(canRead ? row.id : null);
    expect(bindResourceViewRef(open, companyDetail.GET, row, {}).ok).toBe(canRead);
    const profile = await CompaniesRepository.getCompanyById(row.id, owner.userId, logger);
    expect(profile.success).toBe(canRead);
  }
  const customer = { ...adminUser, roles: [UserRole.CUSTOMER] };
  expect(await CompaniesListRepository.listUserCompanies(customer, { ...query, includeAll: true }, logger))
    .toMatchObject(forbidden);
});

test("denies inactive, unknown-role, and missing memberships", async () => {
  const { companyId } = await createCompany();
  const inactive = await createUser();
  await addMember(companyId, CompanyMemberRole.ADMIN, inactive.id, false);
  const legacy = await createUser();
  const membership = await addMember(
    companyId,
    CompanyMemberRole.VIEWER,
    legacy.id,
  );
  await pg.query("UPDATE company_members SET role = $1 WHERE id = $2", [
    "legacy-company-role",
    membership.id,
  ]);
  const outsider = await createUser();

  for (const user of [inactive, legacy, outsider]) {
    expect(
      await CompanyAuthRepository.requireMember(
        user.id,
        companyId,
        null,
        logger,
      ),
    ).toMatchObject(forbidden);
    expect(
      await CompanyAuthRepository.requireMember(
        user.id,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
      ),
    ).toMatchObject(forbidden);
  }
});

test("rejects unknown and prototype names at the runtime role boundary", async () => {
  const { companyId, owner } = await createCompany();
  const legacy = await addMember(
    companyId,
    CompanyMemberRole.VIEWER,
    (await createUser()).id,
  );

  for (const role of ["unrecognized-role", "__proto__", "toString"]) {
    expect(
      await Reflect.apply(
        CompanyAuthRepository.requireMember,
        CompanyAuthRepository,
        [owner.userId, companyId, role, logger],
      ),
    ).toMatchObject(forbidden);
    await pg.query("UPDATE company_members SET role = $1 WHERE id = $2", [
      role,
      legacy.id,
    ]);
    expect(
      await CompanyAuthRepository.requireMember(
        legacy.userId,
        companyId,
        null,
        logger,
      ),
    ).toMatchObject(forbidden);
  }
});

test("an inactive company denies active members and membership writes", async () => {
  const { companyId, owner } = await createCompany();
  const user = await createUser();
  const viewer = await addMember(companyId, CompanyMemberRole.VIEWER, user.id);
  await db
    .update(companies)
    .set({ isActive: false })
    .where(eq(companies.id, companyId));

  expect(
    await CompanyAuthRepository.requireMember(
      owner.userId,
      companyId,
      null,
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await MembersListRepository.listMembers(companyId, viewer.userId, logger),
  ).toMatchObject(forbidden);
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      owner.userId,
      { email: user.email, role: CompanyMemberRole.VIEWER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      viewer.id,
      owner.userId,
      { role: CompanyMemberRole.MEMBER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      viewer.id,
      owner.userId,
      logger,
    ),
  ).toMatchObject(forbidden);
});

test("only admins and owners invite, and only owners can invite another owner", async () => {
  const { companyId, owner } = await createCompany();
  const target = await createUser();

  for (const role of [
    CompanyMemberRole.VIEWER,
    CompanyMemberRole.MEMBER,
    CompanyMemberRole.ACCOUNTANT,
  ]) {
    const caller = await createUser();
    await addMember(companyId, role, caller.id);
    const result = await MemberInviteRepository.inviteMember(
      companyId,
      caller.id,
      { email: target.email, role: CompanyMemberRole.VIEWER },
      logger,
    );
    expect(result).toMatchObject(forbidden);
  }
  const adminUser = await createUser();
  await addMember(companyId, CompanyMemberRole.ADMIN, adminUser.id);
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      adminUser.id,
      { email: target.email, role: CompanyMemberRole.OWNER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await CompanyAuthRepository.requireMember(
      target.id,
      companyId,
      null,
      logger,
    ),
  ).toMatchObject(forbidden);

  const inviteAdmin = { email: target.email, role: CompanyMemberRole.ADMIN };
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      adminUser.id,
      inviteAdmin,
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { result: { email: target.email, role: CompanyMemberRole.ADMIN } },
  });
  expect(
    await CompanyAuthRepository.requireMember(target.id, companyId, null, logger),
  ).toMatchObject({ success: true, data: { role: CompanyMemberRole.ADMIN } });
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      adminUser.id,
      inviteAdmin,
      logger,
    ),
  ).toMatchObject(conflict);
  const secondOwner = await createUser();
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      owner.userId,
      { email: secondOwner.email, role: CompanyMemberRole.OWNER },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      result: { email: secondOwner.email, role: CompanyMemberRole.OWNER },
    },
  });
});

test("invite answers the same for registered and unknown emails", async () => {
  const { companyId, owner } = await createCompany();
  const registered = await createUser();
  const unknownEmail = `nobody-${crypto.randomUUID()}@example.com`;
  const invite = (email: string): ReturnType<
    typeof MemberInviteRepository.inviteMember
  > =>
    MemberInviteRepository.inviteMember(
      companyId,
      owner.userId,
      { email, role: CompanyMemberRole.MEMBER },
      logger,
    );
  const known = await invite(registered.email);
  const unknown = await invite(unknownEmail);
  expect(known).toEqual({
    success: true,
    data: { result: { email: registered.email, role: CompanyMemberRole.MEMBER } },
  });
  expect(unknown).toEqual({
    success: true,
    data: { result: { email: unknownEmail, role: CompanyMemberRole.MEMBER } },
  });
});

test("the invite repository and POST route validate roles and return the persisted membership", async () => {
  const { companyId, owner } = await createCompany();
  const user = await createUser();
  const unrecognizedRole = "unrecognized-role";
  expect(
    await Reflect.apply(
      MemberInviteRepository.inviteMember,
      MemberInviteRepository,
      [
        companyId,
        owner.userId,
        { email: user.email, role: unrecognizedRole },
        logger,
      ],
    ),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });

  routeUser = {
    id: owner.userId,
    leadId: crypto.randomUUID(),
    roles: [UserRole.ADMIN],
    isPublic: false,
  };
  const { POST } = await import("../[companyId]/members/invite/route");
  const post = (input: { email: string; role?: string }): Promise<Response> =>
    POST(
      new NextRequest(
        `https://example.test/api/${defaultLocale}/companies/${companyId}/members/invite`,
        {
          method: "POST",
          headers: {
            authorization: "Bearer fixture",
            "content-type": "application/json",
          },
          body: JSON.stringify(input),
        },
      ),
      { params: Promise.resolve({ locale: defaultLocale, companyId }) },
    );

  const invalid = await post({ email: user.email, role: unrecognizedRole });
  expect(invalid.status).toBe(400);
  expect(await invalid.json()).toMatchObject({ success: false });
  expect(
    await CompanyAuthRepository.requireMember(user.id, companyId, null, logger),
  ).toMatchObject(forbidden);

  const response = await post({ email: user.email });
  expect(response.status).toBe(200);
  const responseSchema = z.object({
    success: z.literal(true),
    data: invite.POST.responseSchema,
  });
  const parsed = responseSchema.safeParse(await response.json());
  expect(parsed.success).toBe(true);
  if (!parsed.success) {
    return;
  }
  const rows = await db
    .select()
    .from(companyMembers)
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, user.id),
      ),
    );
  expect(rows).toMatchObject([
    {
      userId: user.id,
      role: CompanyMemberRole.MEMBER,
      invitedByUserId: owner.userId,
      isActive: true,
    },
  ]);
  expect(parsed.data.data.result).toEqual({
    email: user.email,
    role: CompanyMemberRole.MEMBER,
  });

  const memberId = rows[0]?.id ?? "";
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      memberId,
      owner.userId,
      logger,
    ),
  ).toMatchObject({ success: true });

  const reactivated = await post({
    email: user.email,
    role: CompanyMemberRole.VIEWER,
  });
  expect(reactivated.status).toBe(200);
  expect(responseSchema.safeParse(await reactivated.json())).toMatchObject({
    success: true,
    data: {
      data: {
        result: { email: user.email, role: CompanyMemberRole.VIEWER },
      },
    },
  });
});

for (const existing of ["new", "inactive"]) {
  test(`concurrent invitations to a ${existing} membership preserve one active result and conflict on retries`, async () => {
    const { companyId, owner } = await createCompany();
    const admin = await addMember(
      companyId,
      CompanyMemberRole.ADMIN,
      (await createUser()).id,
    );
    const user = await createUser();
    const scope = and(
      eq(companyMembers.companyId, companyId),
      eq(companyMembers.userId, user.id),
    );
    if (existing === "inactive") {
      await addMember(companyId, CompanyMemberRole.OWNER, user.id, false);
    }
    const [previous] = await db.select().from(companyMembers).where(scope);
    const request = { email: user.email, role: CompanyMemberRole.ACCOUNTANT };
    const results = await Promise.all([
      MemberInviteRepository.inviteMember(
        companyId,
        admin.userId,
        request,
        logger,
      ),
      MemberInviteRepository.inviteMember(
        companyId,
        admin.userId,
        request,
        logger,
      ),
    ]);

    expect(results).toContainEqual(expect.objectContaining(conflict));
    const successes = results.filter((result) => result.success);
    expect(successes).toHaveLength(1);
    const [added] = successes;
    expect(added).toMatchObject({
      success: true,
      data: { result: { email: user.email, role: request.role } },
    });

    const rows = await db.select().from(companyMembers).where(scope);
    expect(rows).toMatchObject([
      {
        userId: user.id,
        isActive: true,
        role: request.role,
        invitedByUserId: admin.userId,
      },
    ]);
    if (previous) {
      expect(rows).toMatchObject([
        {
          id: previous.id,
          createdAt: previous.createdAt,
          joinedAt: previous.joinedAt,
        },
      ]);
    }

    expect(
      await MemberInviteRepository.inviteMember(
        companyId,
        owner.userId,
        { email: user.email, role: CompanyMemberRole.OWNER },
        logger,
      ),
    ).toMatchObject(conflict);
    expect(await db.select().from(companyMembers).where(scope)).toEqual(rows);
  });
}

test("only owners change member roles and the last active owner keeps access", async () => {
  const { companyId, owner } = await createCompany();
  const admin = await addMember(
    companyId,
    CompanyMemberRole.ADMIN,
    (await createUser()).id,
  );
  const member = await addMember(
    companyId,
    CompanyMemberRole.VIEWER,
    (await createUser()).id,
  );
  await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
    false,
  );

  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      member.id,
      admin.userId,
      { role: CompanyMemberRole.MEMBER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      owner.id,
      owner.userId,
      { role: CompanyMemberRole.ADMIN },
      logger,
    ),
  ).toMatchObject(conflict);
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      owner.id,
      owner.userId,
      logger,
    ),
  ).toMatchObject(conflict);
  expect(
    await CompanyAuthRepository.requireMember(
      owner.userId,
      companyId,
      CompanyMemberRole.OWNER,
      logger,
    ),
  ).toMatchObject({ success: true });

  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      member.id,
      owner.userId,
      { role: CompanyMemberRole.OWNER },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: { result: { memberId: member.id, role: CompanyMemberRole.OWNER } },
  });
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      member.id,
      admin.userId,
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      member.id,
      owner.userId,
      { role: CompanyMemberRole.ACCOUNTANT },
      logger,
    ),
  ).toMatchObject({ success: true });
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      member.id,
      admin.userId,
      logger,
    ),
  ).toMatchObject({ success: true, data: { removedMemberId: member.id } });
  expect(
    await CompanyAuthRepository.requireMember(
      member.userId,
      companyId,
      null,
      logger,
    ),
  ).toMatchObject(forbidden);
});

test("primary owner membership and billing survive demotion and removal requests from any owner", async () => {
  const { companyId, owner } = await createCompany();
  const secondOwner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
  );
  const expectedBilling = {
    companyName: "Company access test",
    subscription: null,
  };
  expect(await readCompanyOwnerBilling(companyId, owner.userId)).toEqual(
    expectedBilling,
  );
  for (const actor of [owner, secondOwner]) {
    expect(
      await UpdateRoleRepository.updateRole(
        companyId,
        owner.id,
        actor.userId,
        { role: CompanyMemberRole.ADMIN },
        logger,
      ),
    ).toMatchObject(conflict);
    expect(
      await RemoveMemberRepository.removeMember(
        companyId,
        owner.id,
        actor.userId,
        logger,
      ),
    ).toMatchObject(forbidden);
  }
  expect(await readCompanyOwnerBilling(companyId, owner.userId)).toEqual(
    expectedBilling,
  );
  expect(
    await readCompanyOwnerBilling(companyId, secondOwner.userId),
  ).toBeUndefined();
  expect(
    await db
      .select({ ownerUserId: companies.ownerUserId })
      .from(companies)
      .where(eq(companies.id, companyId)),
  ).toEqual([{ ownerUserId: owner.userId }]);
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      secondOwner.id,
      owner.userId,
      logger,
    ),
  ).toMatchObject({ success: true, data: { removedMemberId: secondOwner.id } });
});

test("inactive targets are immutable until an authorized invitation", async () => {
  const { companyId, owner } = await createCompany();
  const inactiveViewer = await addMember(
    companyId,
    CompanyMemberRole.VIEWER,
    (await createUser()).id,
    false,
  );
  const inactiveOwner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
    false,
  );
  for (const inactive of [inactiveViewer, inactiveOwner]) {
    const scope = eq(companyMembers.id, inactive.id);
    const before = await db.select().from(companyMembers).where(scope);
    expect(
      await UpdateRoleRepository.updateRole(
        companyId,
        inactive.id,
        owner.userId,
        { role: CompanyMemberRole.OWNER },
        logger,
      ),
    ).toMatchObject(notFound);
    expect(
      await UpdateRoleRepository.updateRole(
        companyId,
        inactive.id,
        owner.userId,
        { role: CompanyMemberRole.MEMBER },
        logger,
      ),
    ).toMatchObject(notFound);
    expect(
      await RemoveMemberRepository.removeMember(
        companyId,
        inactive.id,
        owner.userId,
        logger,
      ),
    ).toMatchObject(notFound);
    expect(await db.select().from(companyMembers).where(scope)).toEqual(before);
  }
});

test("reinviting a legacy inactive primary owner restores billing only as owner", async () => {
  const { companyId, owner } = await createCompany();
  const admin = await addMember(
    companyId,
    CompanyMemberRole.ADMIN,
    (await createUser()).id,
  );
  const secondOwner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
  );
  const scope = eq(companyMembers.id, owner.id);
  await db.update(companyMembers).set({ isActive: false }).where(scope);
  const email = `${owner.userId}@example.test`;
  expect(
    await readCompanyOwnerBilling(companyId, owner.userId),
  ).toBeUndefined();
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      admin.userId,
      { email, role: CompanyMemberRole.OWNER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      secondOwner.userId,
      { email, role: CompanyMemberRole.ADMIN },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(await db.select().from(companyMembers).where(scope)).toMatchObject([
    { isActive: false },
  ]);
  expect(
    await MemberInviteRepository.inviteMember(
      companyId,
      secondOwner.userId,
      { email, role: CompanyMemberRole.OWNER },
      logger,
    ),
  ).toMatchObject({
    success: true,
    data: {
      result: { email, role: CompanyMemberRole.OWNER },
    },
  });
  expect(await db.select().from(companyMembers).where(scope)).toMatchObject([
    { id: owner.id, isActive: true, role: CompanyMemberRole.OWNER },
  ]);
  expect(await readCompanyOwnerBilling(companyId, owner.userId)).toMatchObject({
    companyName: "Company access test",
  });
});

test("concurrent removal and demotion leave one active owner even when the primary owner is inactive", async () => {
  const { companyId, owner } = await createCompany();
  await db
    .update(companyMembers)
    .set({ isActive: false })
    .where(eq(companyMembers.id, owner.id));
  const firstOwner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
  );
  const secondOwner = await addMember(
    companyId,
    CompanyMemberRole.OWNER,
    (await createUser()).id,
  );
  const outcomes = await Promise.all([
    RemoveMemberRepository.removeMember(
      companyId,
      firstOwner.id,
      firstOwner.userId,
      logger,
    ),
    UpdateRoleRepository.updateRole(
      companyId,
      secondOwner.id,
      secondOwner.userId,
      { role: CompanyMemberRole.ADMIN },
      logger,
    ),
  ]);
  expect(outcomes.filter(({ success }) => success)).toHaveLength(1);
  expect(outcomes).toContainEqual(expect.objectContaining(conflict));
  const activeOwners = await db
    .select({ id: companyMembers.id })
    .from(companyMembers)
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.role, CompanyMemberRole.OWNER),
        eq(companyMembers.isActive, true),
      ),
    );
  expect(activeOwners).toHaveLength(1);
});

test("access and member IDs stay scoped to the requested company", async () => {
  const { companyId, owner } = await createCompany();
  const foreign = await createCompany();
  const viewer = await addMember(
    foreign.companyId,
    CompanyMemberRole.VIEWER,
    owner.userId,
  );
  const target = await createUser();

  expect(
    await MembersListRepository.listMembers(
      companyId,
      foreign.owner.userId,
      logger,
    ),
  ).toMatchObject(forbidden);
  const result = await MembersListRepository.listMembers(
    foreign.companyId,
    viewer.userId,
    logger,
  );
  expect(result).toMatchObject({ success: true });
  if (result.success) {
    expect(result.data.members.map(({ id }) => id)).toEqual(
      expect.arrayContaining([foreign.owner.id, viewer.id]),
    );
    expect(result.data.members).toHaveLength(2);
  }
  expect(
    await MemberInviteRepository.inviteMember(
      foreign.companyId,
      owner.userId,
      { email: target.email, role: CompanyMemberRole.VIEWER },
      logger,
    ),
  ).toMatchObject(forbidden);
  expect(
    await UpdateRoleRepository.updateRole(
      companyId,
      viewer.id,
      owner.userId,
      { role: CompanyMemberRole.ADMIN },
      logger,
    ),
  ).toMatchObject(notFound);
  expect(
    await RemoveMemberRepository.removeMember(
      companyId,
      viewer.id,
      owner.userId,
      logger,
    ),
  ).toMatchObject(notFound);
  expect(
    await db
      .select()
      .from(companyMembers)
      .where(eq(companyMembers.id, viewer.id)),
  ).toMatchObject([
    {
      companyId: foreign.companyId,
      role: CompanyMemberRole.VIEWER,
      isActive: true,
    },
  ]);
});
