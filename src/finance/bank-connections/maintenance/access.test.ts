import { expect, test } from "bun:test";
import { Platform } from "next-vibe/platforms/platforms";

test("an admin can run bank feed maintenance on demand from the CLI and the remote API, and their AI asks first", async () => {
  const { permissionsRegistry } = await import(
    "next-vibe/core/permissions/registry"
  );
  const { asksFirst } = await import(
    "next-vibe/execute-tool/approval-rules/asks-first"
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
  // The AI of an admin may ask for it, and a person has to say yes.
  expect(access(Platform.AI)).toBe(true);
  expect(asksFirst(definition.POST)).toBe(true);
  expect(access(Platform.MCP)).toBe(false);
});
