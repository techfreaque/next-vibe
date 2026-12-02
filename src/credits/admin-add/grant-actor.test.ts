/**
 * Admin credit grants: every grant names its actor and surface, and the
 * grant tool is never callable by an AI model (incident 2026-12-01).
 */

import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CreditGrantReason, CreditGrantSurface } from "../enum";
import { scopedTranslation as creditsScopedTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import grantDefinitions from "./definition";
import {
  type CreditGrantActor,
  isCompleteGrantActor,
  maskGrantEmail,
  resolveGrantSurface,
} from "./grant-actor";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;

const ADMIN_ID = "11000000-0000-4000-8000-000000000001";
const LEAD_ID = "11000000-0000-4000-8000-000000000002";

function actor(overrides: Partial<CreditGrantActor>): CreditGrantActor {
  return {
    actorUserId: ADMIN_ID,
    actorLeadId: LEAD_ID,
    actorRoles: [UserPermissionRole.ADMIN],
    surface: CreditGrantSurface.WEB,
    platform: Platform.NEXT_API,
    remoteInstanceId: null,
    remoteUserId: null,
    threadId: null,
    toolCallId: null,
    aiMessageId: null,
    cronTaskId: null,
    requestId: null,
    ip: null,
    ...overrides,
  };
}

describe("grant-credits is never an AI tool", () => {
  const admin = {
    id: ADMIN_ID,
    leadId: LEAD_ID,
    isPublic: false as const,
    roles: [UserPermissionRole.ADMIN],
  };
  const customer = { ...admin, roles: [UserPermissionRole.CUSTOMER] };

  it("denies the AI platform even for an admin", () => {
    const access = permissionsRegistry.validateEndpointAccess(
      grantDefinitions.POST,
      admin,
      Platform.AI,
    );
    expect(access.allowed).toBe(false);
  });

  it("keeps web, CLI and MCP for admins only", () => {
    for (const platform of [Platform.NEXT_API, Platform.CLI, Platform.MCP]) {
      expect(
        permissionsRegistry.validateEndpointAccess(
          grantDefinitions.POST,
          admin,
          platform,
        ).allowed,
      ).toBe(true);
      expect(
        permissionsRegistry.validateEndpointAccess(
          grantDefinitions.POST,
          customer,
          platform,
        ).allowed,
      ).toBe(false);
    }
  });
});

describe("grant actor", () => {
  it("maps the call context to a surface", () => {
    const base = {
      remoteOriginInstanceId: undefined,
      bearerAuth: false,
      cronTaskId: undefined,
    };
    expect(resolveGrantSurface({ ...base, platform: Platform.NEXT_API })).toBe(
      CreditGrantSurface.WEB,
    );
    expect(resolveGrantSurface({ ...base, platform: Platform.CLI })).toBe(
      CreditGrantSurface.CLI,
    );
    expect(resolveGrantSurface({ ...base, platform: Platform.MCP })).toBe(
      CreditGrantSurface.MCP,
    );
    expect(resolveGrantSurface({ ...base, platform: Platform.AI })).toBe(
      CreditGrantSurface.AI_TOOL,
    );
    expect(
      resolveGrantSurface({
        ...base,
        platform: Platform.CLI,
        remoteOriginInstanceId: "hermes",
      }),
    ).toBe(CreditGrantSurface.REMOTE);
    expect(
      resolveGrantSurface({
        ...base,
        platform: Platform.NEXT_API,
        bearerAuth: true,
      }),
    ).toBe(CreditGrantSurface.REMOTE);
    expect(
      resolveGrantSurface({
        ...base,
        platform: Platform.CRON,
        cronTaskId: "task-1",
      }),
    ).toBe(CreditGrantSurface.CRON);
  });

  it("requires an account or lead and a platform", () => {
    expect(isCompleteGrantActor(actor({}))).toBe(true);
    expect(isCompleteGrantActor(actor({ actorUserId: null }))).toBe(true);
    expect(
      isCompleteGrantActor(actor({ actorUserId: null, actorLeadId: null })),
    ).toBe(false);
    expect(isCompleteGrantActor(actor({ platform: " " }))).toBe(false);
  });

  it("refuses an admin grant without an actor before touching the wallet", async () => {
    const result = await CreditRepository.addUserCredits(
      "11000000-0000-4000-8000-000000000003",
      10,
      "bonus",
      logger,
      creditsT,
      undefined,
      undefined,
      undefined,
      {
        reason: CreditGrantReason.TESTER,
        actor: actor({ actorUserId: null, actorLeadId: null }),
      },
    );
    expect(result.success).toBe(false);
  });

  it("masks emails in alerts", () => {
    expect(maskGrantEmail("jane.doe@example.com")).toBe("ja***@example.com");
    expect(maskGrantEmail("broken")).toBe("***");
  });
});
