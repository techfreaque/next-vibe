import { expect, it, mock } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { UserPermissionRole } from "../../identity/roles/enum";

it("has the ticket call ready before the connection fails", async () => {
  let loads = 0;
  void mock.module("../../unified-ui/hooks/mutation-executor", () => {
    loads += 1;
    return {
      executeMutation: async () => ({
        success: true,
        data: { ticket: "single-use", expiresInSeconds: 60 },
      }),
    };
  });
  const { createWsTicketProvider } = await import("./client-provider");
  const loadsBefore = loads;

  const provider = createWsTicketProvider(
    {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [UserPermissionRole.PUBLIC],
    },
    defaultLocale,
    createEndpointLogger(false, defaultLocale),
  );
  await Bun.sleep(0);
  while (loads === loadsBefore) {
    await Bun.sleep(5);
  }

  // Nothing asked for a ticket yet, and the code is here.
  expect(loads).toBe(loadsBefore + 1);
  expect(await provider()).toBe("single-use");
  expect(await provider()).toBe("single-use");
  expect(loads).toBe(loadsBefore + 1);
});
