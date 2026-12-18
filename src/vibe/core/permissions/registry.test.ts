import { describe, expect, it } from "bun:test";

import summaryDefinitions from "@/users/summary/definition";

import { Environment, VibeMode } from "../../env/env-util";
import type { JwtPayloadType } from "../../identity/auth/types";
import {
  filterUserPermissionRoles,
  UserRole,
  type UserRoleValue,
} from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import { coreClientEnv } from "../env-client";
import { type EndpointAccessOptions, permissionsRegistry } from "./registry";

describe("Cron access for web-disabled endpoints", () => {
  it("requires the endpoint to opt in", () => {
    expect(
      permissionsRegistry.checkPlatformAccess(
        [UserRole.ADMIN, UserRole.WEB_OFF],
        Platform.CRON,
      ).allowed,
    ).toBe(false);
  });

  it("admits a cron opt-in and preserves the web restriction", () => {
    const roles = [UserRole.ADMIN, UserRole.WEB_OFF, UserRole.CRON_ALLOWED];
    expect(
      permissionsRegistry.checkPlatformAccess(roles, Platform.CRON).allowed,
    ).toBe(true);
    expect(
      permissionsRegistry.checkPlatformAccess(roles, Platform.NEXT_API).allowed,
    ).toBe(false);
  });
});

/**
 * 2026-11-29 hardening: a malformed or inherited `roles` must never grant a
 * role. A string turns `includes` into a substring match.
 */
describe("role checks require an own roles array", () => {
  const id = "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a11";
  const leadId = "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21";

  it("grants a real admin", () => {
    expect(
      permissionsRegistry.checkRolePermission(
        [UserRole.ADMIN],
        undefined,
        { isPublic: false, id, leadId, roles: [UserRole.ADMIN] },
        Platform.CLI,
      ),
    ).toBe(true);
  });

  it("denies string roles", () => {
    const stringRoles = JSON.parse(
      JSON.stringify({ isPublic: false, id, leadId, roles: UserRole.ADMIN }),
    ) as JwtPayloadType;
    expect(
      permissionsRegistry.checkRolePermission(
        [UserRole.ADMIN],
        undefined,
        stringRoles,
        Platform.CLI,
      ),
    ).toBe(false);
  });

  it("denies inherited roles and isPublic", () => {
    const inheriting = Object.create({
      isPublic: false,
      roles: [UserRole.ADMIN],
    }) as JwtPayloadType;
    Object.assign(inheriting, { id, leadId });
    expect(
      permissionsRegistry.checkRolePermission(
        [UserRole.ADMIN],
        undefined,
        inheriting,
        Platform.CLI,
      ),
    ).toBe(false);
  });

  it("ignores an inherited clientRoute option", () => {
    const customer: JwtPayloadType = {
      isPublic: false,
      id,
      leadId,
      roles: [UserRole.CUSTOMER],
    };
    const endpoint = summaryDefinitions.GET;
    const withClientRoles = {
      ...endpoint,
      allowedClientRoles: [UserRole.CUSTOMER],
    };
    const inheritedOption = Object.create({
      clientRoute: true,
    }) as EndpointAccessOptions;
    expect(
      permissionsRegistry.validateEndpointAccess(
        withClientRoles,
        customer,
        Platform.CLI,
        inheritedOption,
      ).allowed,
    ).toBe(false);
    expect(
      permissionsRegistry.validateEndpointAccess(
        withClientRoles,
        customer,
        Platform.CLI,
        { clientRoute: true },
      ).allowed,
    ).toBe(true);
  });

  it("filterUserPermissionRoles yields nothing for a string", () => {
    const roles = JSON.parse(JSON.stringify(UserRole.ADMIN)) as UserRoleValue[];
    expect(filterUserPermissionRoles(roles)).toEqual([]);
  });
});

/**
 * 2026-12-18 hardening: an instance running a production build outside cloud
 * mode still kept dev-only tools (database sql, cluster init, setup) reachable
 * by a connected peer's CLI/MCP call. Inbound peer calls reach them only as AI
 * tool calls on production builds.
 */
describe("dev-only endpoints for inbound peer calls", () => {
  const admin: JwtPayloadType = {
    isPublic: false,
    id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a11",
    leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21",
    roles: [UserRole.ADMIN],
  };
  const devOnly = {
    allowedRoles: [
      UserRole.ADMIN,
      UserRole.CLI_AUTH_BYPASS,
      UserRole.WEB_OFF,
      UserRole.AI_TOOL_OFF,
      UserRole.PRODUCTION_OFF,
    ],
    allowedClientRoles: undefined,
  };
  const browserTool = {
    allowedRoles: [UserRole.ADMIN, UserRole.PRODUCTION_OFF],
    allowedClientRoles: undefined,
  };
  const originalNodeEnv = coreClientEnv.NODE_ENV;
  const inbound: EndpointAccessOptions = { remoteInbound: true };

  it("refuses CLI, CLI package and MCP inbound calls on production builds", () => {
    Object.assign(coreClientEnv, { NODE_ENV: Environment.PRODUCTION });
    try {
      for (const platform of [
        Platform.CLI,
        Platform.CLI_PACKAGE,
        Platform.MCP,
      ]) {
        expect(
          permissionsRegistry.validateEndpointAccess(
            devOnly,
            admin,
            platform,
            inbound,
          ),
        ).toEqual({
          allowed: false,
          denial: {
            cause: "platformDenied",
            platform,
            reason: "productionDisabled",
          },
        });
      }
      expect(
        permissionsRegistry.validateEndpointAccess(
          browserTool,
          admin,
          Platform.AI,
          inbound,
        ).allowed,
      ).toBe(true);
      expect(
        permissionsRegistry.validateEndpointAccess(
          devOnly,
          admin,
          Platform.CLI,
        ).allowed,
      ).toBe(coreClientEnv.NEXT_PUBLIC_VIBE_MODE !== VibeMode.CLOUD);
    } finally {
      Object.assign(coreClientEnv, { NODE_ENV: originalNodeEnv });
    }
  });

  it("keeps inbound dev-only calls on development builds", () => {
    Object.assign(coreClientEnv, { NODE_ENV: Environment.DEVELOPMENT });
    try {
      expect(
        permissionsRegistry.validateEndpointAccess(
          devOnly,
          admin,
          Platform.CLI,
          inbound,
        ).allowed,
      ).toBe(true);
    } finally {
      Object.assign(coreClientEnv, { NODE_ENV: originalNodeEnv });
    }
  });
});
