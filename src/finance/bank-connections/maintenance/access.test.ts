import { expect, test } from "bun:test";
import { Platform } from "next-vibe/platforms/platforms";

test("an admin can run bank feed maintenance on demand from the CLI and the remote API", async () => {
  const { permissionsRegistry } = await import(
    "next-vibe/core/permissions/registry"
  );
  const { default: definition } = await import("./definition");
  const access = (platform: Platform): boolean =>
    permissionsRegistry.checkPlatformAccess(
      definition.POST.allowedRoles,
      platform,
    ).allowed;
  expect(access(Platform.CLI)).toBe(true);
  expect(access(Platform.NEXT_API)).toBe(true);
  expect(access(Platform.CRON)).toBe(true);
  expect(access(Platform.AI)).toBe(false);
  expect(access(Platform.MCP)).toBe(false);
});
