import { describe, expect, test } from "bun:test";

import { endpointsMeta } from "@/generated/endpoints/meta/en";

import type { JwtPayloadType } from "../../identity/auth/types";
import { UserRole } from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import { permissionsRegistry } from "../permissions/registry";

import {
  enableModuleRequirements,
  endpointModuleAssignments,
  getEndpointModule,
  installationModuleIds,
  installationModules,
  type InstallationModuleId,
  isInstallationModuleId,
  planModuleChange,
  setupModuleIds,
} from "./catalog";

describe("installation modules", () => {
  test("assigns every generated definition to one module or core", () => {
    const prefixes = endpointModuleAssignments.map(([prefix]) => prefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
    expect(
      endpointsMeta
        .filter((endpoint) => getEndpointModule(endpoint.path) === undefined)
        .map(({ path, method }) => `${method} /${path.join("/")}`),
    ).toEqual([]);
  });

  test("keeps administration, help, payments and dispatch in core", () => {
    const paths = [
      ["user", "public", "login"],
      ["vibe", "core", "installation-modules"],
      ["vibe", "help-tool"],
      ["vibe", "execute-tool"],
      ["vibe", "agent", "ai-stream", "run"],
      ["payment", "providers", "stripe", "webhook"],
    ];
    expect(paths.map(getEndpointModule)).toEqual(paths.map(() => "core"));
  });

  test("assigns sibling payment and finance paths to different apps", () => {
    expect(getEndpointModule(["payment", "invoice", "list"])).toBe("invoicing");
    expect(getEndpointModule(["payment", "bill", "list"])).toBe("purchasing");
    expect(getEndpointModule(["finance", "bank", "statement"])).toBe("bank");
    expect(getEndpointModule(["finance", "budgets"])).toBe("reports");
    expect(getEndpointModule(["finance", "status"])).toBe("core");
  });

  test("sets up the requested modules without extra requirements", () => {
    expect(setupModuleIds).toEqual(["website", "creditSales", "invoicing", "purchasing", "bank", "ai"]);
    expect(enableModuleRequirements(setupModuleIds)).toEqual(setupModuleIds);
  });

  test("uses known module IDs for all requirements", () => {
    for (const id of installationModuleIds) {
      expect(installationModules[id].requires.every(isInstallationModuleId)).toBe(
        true,
      );
    }
    expect(isInstallationModuleId("core")).toBe(false);
  });

  test("reports the dependencies that change with a switch", () => {
    expect(planModuleChange(["invoicing"], "pointOfSale", true)).toEqual({
      enabled: ["invoicing", "stock", "pointOfSale"],
      affected: ["stock"],
    });
    expect(
      planModuleChange(["invoicing", "stock", "pointOfSale"], "stock", false),
    ).toEqual({
      enabled: ["invoicing"],
      affected: ["pointOfSale"],
    });
  });
});

describe("module access", () => {
  const admin: JwtPayloadType = {
    isPublic: false,
    id: "c2d5a704-b97d-4c0d-abf5-315b98a29929",
    leadId: "fca115bf-105c-456b-a0a5-39137471340c",
    roles: [UserRole.ADMIN],
  };
  const invoice = { path: ["payment", "invoice", "list"], allowedRoles: [UserRole.ADMIN] };
  const settings = { path: ["vibe", "core", "installation-modules"], allowedRoles: [UserRole.ADMIN] };
  const disabledModules = new Set<InstallationModuleId>(["invoicing"]);

  for (const platform of [
    Platform.CLI,
    Platform.MCP,
    Platform.AI,
    Platform.NEXT_PAGE,
    Platform.NEXT_API,
    Platform.REMOTE_SKILL,
    Platform.CRON,
    Platform.ELECTRON,
    Platform.FRAME,
  ]) {
    test(`hides disabled modules and denies direct calls on ${platform}`, () => {
      expect(
        permissionsRegistry.filterByInstallationModules([invoice, settings], disabledModules),
      ).toEqual([settings]);
      expect(
        permissionsRegistry.validateEndpointAccess(invoice, admin, platform, { disabledModules }),
      ).toEqual({
        allowed: false,
        denial: { cause: "installationModuleDisabled", moduleId: "invoicing" },
      });
      expect(
        permissionsRegistry.validateEndpointAccess(settings, admin, platform, { disabledModules }),
      ).toEqual({ allowed: true });
    });
  }

  test("retains scheduled invoice runs when invoice tools are disabled", () => {
    const recurring = { ...invoice, path: ["payment", "invoice", "recurring", "run"] };
    const options = { disabledModules, moduleBackgroundJob: true };
    expect(
      permissionsRegistry.validateEndpointAccess(recurring, admin, Platform.CRON, options),
    ).toEqual({ allowed: true });
    expect(
      permissionsRegistry.validateEndpointAccess(recurring, admin, Platform.NEXT_API, options).allowed,
    ).toBe(false);
  });
});
