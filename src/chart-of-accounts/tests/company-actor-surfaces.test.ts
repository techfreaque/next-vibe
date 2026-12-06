import { expect, test } from "bun:test";
import { pathSegmentsToToolName } from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { EndpointMeta } from "next-vibe/core/definition/endpoints-meta";
import { getEndpointUiHints } from "next-vibe/core/definition/ui-metadata";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import {
  catalogJobMeta,
  scopeToolsPageCatalog,
} from "next-vibe/help-tool/jobs";
import { filterMetaForUser } from "next-vibe/help-tool/repository/meta-filter";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";

import removeMember from "@/companies/[companyId]/members/[memberId]/remove/definition";
import updateMember from "@/companies/[companyId]/members/[memberId]/update-role/definition";
import inviteMember from "@/companies/[companyId]/members/invite/definition";
import listMembers from "@/companies/[companyId]/members/list/definition";

import journal from "../journal/[entryId]/get/definition";
import ledger from "../ledger/[accountId]/definition";
import closePeriod from "../period/[periodId]/close/definition";
import period from "../period/[periodId]/get/definition";
import reopenPeriod from "../period/[periodId]/reopen/definition";
import trialBalance from "../reports/trial-balance/definition";

const roles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
const publicUser: JwtPayloadType = {
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserRole.PUBLIC],
  isPublic: true,
};

function companyActor(role: (typeof roles)[number]): JwtPayloadType {
  return {
    id: "00000000-0000-4000-8000-000000000002",
    leadId: publicUser.leadId,
    roles: [role],
    isPublic: false,
  };
}

function catalogEntry(endpoint: CreateApiEndpointAny): EndpointMeta {
  const identity = pathSegmentsToToolName(endpoint.path, endpoint.method);
  return {
    method: endpoint.method,
    path: [...endpoint.path],
    toolName: identity,
    aliases: [...(endpoint.aliases ?? [])],
    title: identity,
    titleShort: identity,
    description: identity,
    category: "accounting",
    subCategory: "Ledger",
    icon: "file-text",
    tags: [],
    allowedRoles: [...endpoint.allowedRoles],
    ui: endpoint.ui,
    uiHints: getEndpointUiHints(endpoint),
  };
}

test("permits signed-in company actors to enter the normal routes and excludes guests", () => {
  const endpoints = [
    listMembers.GET,
    inviteMember.POST,
    updateMember.PATCH,
    removeMember.POST,
    trialBalance.GET,
    journal.GET,
    ledger.GET,
    period.GET,
    closePeriod.POST,
    reopenPeriod.POST,
  ];
  for (const endpoint of endpoints) {
    for (const platform of [Platform.NEXT_API, Platform.NEXT_PAGE]) {
      for (const role of roles) {
        expect(
          permissionsRegistry.validateEndpointAccess(
            endpoint,
            companyActor(role),
            platform,
          ).allowed,
        ).toBe(true);
      }
      expect(
        permissionsRegistry.validateEndpointAccess(
          endpoint,
          publicUser,
          platform,
        ).allowed,
      ).toBe(false);
    }
  }
});

test("private ledger tools retain the company boundary in tools navigation", () => {
  const entries = [trialBalance.GET, journal.GET, ledger.GET].map(catalogEntry);
  const adminOrPartner = [
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const;
  const accountingPlacement = {
    job: "close-month",
    space: "accounting",
  } as const;

  expect(filterMetaForUser(entries, Platform.NEXT_PAGE, publicUser)).toEqual(
    [],
  );
  expect(scopeToolsPageCatalog(entries, publicUser)).toEqual([]);

  const customer = companyActor(UserRole.CUSTOMER);
  expect(filterMetaForUser(entries, Platform.NEXT_PAGE, customer)).toEqual(
    entries,
  );
  expect(scopeToolsPageCatalog(entries, customer)).toEqual([]);

  for (const role of adminOrPartner) {
    const actor = companyActor(role);
    expect(filterMetaForUser(entries, Platform.NEXT_PAGE, actor)).toEqual(
      entries,
    );
    expect(scopeToolsPageCatalog(entries, actor)).toEqual(entries);
    for (const entry of entries) {
      expect(
        catalogJobMeta(entry, accountingPlacement, actor, false),
      ).toBeUndefined();
      expect(
        catalogJobMeta(entry, accountingPlacement, actor, true),
      ).toMatchObject({
        job: "close-month",
        space: "accounting",
        scope: "company",
      });
    }
  }
});
