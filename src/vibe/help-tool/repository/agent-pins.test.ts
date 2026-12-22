import { expect, it, mock, spyOn } from "bun:test";
import { DrizzleQueryError } from "drizzle-orm";

import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { resolveAgentPins } from "./agent-pins";

it("reports the settings query's driver failure without logging bound values", async () => {
  const failure = new DrizzleQueryError(
    "select tool_preferences from chat_settings where user_id = $1",
    ["private-fixture-user-id"],
    new Error("timeout exceeded when trying to connect"),
  );
  void mock.module("../../database", () => ({
    db: {
      select: () => ({
        from: () => ({
          where: () => ({ limit: () => Promise.reject(failure) }),
        }),
      }),
    },
  }));
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000001",
    leadId: "00000000-0000-4000-8000-000000000002",
    roles: [UserPermissionRole.CUSTOMER],
  };
  const logger = createEndpointLogger(false, "en-US");
  using warn = spyOn(logger, "warn").mockImplementation(() => undefined);

  const result = await resolveAgentPins({
    allMeta: [],
    aiMeta: [],
    webMeta: [],
    user,
    effectiveUser: user,
    viewAsRole: undefined,
    statsFilter: "chatPinned",
    isAdmin: false,
    logger,
  });

  expect(result.filteredMeta).toBeNull();
  expect(warn).toHaveBeenCalledWith(
    "Unable to load tool preferences",
    expect.objectContaining({
      stage: "read-user-settings",
      databaseFailure: expect.objectContaining({
        driverFailure: "timeout exceeded when trying to connect",
      }),
    }),
  );
  expect(JSON.stringify(warn.mock.calls)).not.toContain("private-fixture-user-id");
});
