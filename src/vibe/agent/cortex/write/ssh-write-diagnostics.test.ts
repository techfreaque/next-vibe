import { expect, it, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "./i18n";

const select = mock(() => ({
  from: () => ({
    where: () =>
      Object.assign(Promise.resolve([]), {
        limit: () => Promise.resolve([]),
      }),
  }),
}));
void mock.module("next-vibe/database", () => ({ db: { select } }));

it.each([
  {
    path: "/ssh/fixture-connection",
    reason: "invalid-file-path",
    role: UserPermissionRole.ADMIN,
    expectedLookups: 0,
  },
  {
    path: "/ssh/fixture-connection/private/file",
    reason: "admin-required",
    role: UserPermissionRole.CUSTOMER,
    expectedLookups: 0,
  },
  {
    path: "/ssh/fixture-connection/private/file",
    reason: "connection-not-found",
    role: UserPermissionRole.ADMIN,
    expectedLookups: 2,
  },
])(
  "records safe SSH write evidence for $reason",
  async ({ path, reason, role, expectedLookups }) => {
    const { CortexWriteRepository } = await import("./repository");
    const error = mock<EndpointLogger["error"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), error };
    const userId = "c8d910af-b361-4b3d-9374-e894d0a17929";
    select.mockClear();
    const result = await CortexWriteRepository.writeFile({
      userId,
      user: {
        id: userId,
        isPublic: false,
        leadId: "bc23e53d-cfb2-4023-b73e-92c384f90e2e",
        roles: [role],
      },
      locale: defaultLocale,
      path,
      content: "fixture",
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
      toolExecutionContext: rootlessToolExecutionContext(),
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
    expect(select).toHaveBeenCalledTimes(expectedLookups);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Cortex virtual write returned no result",
      {
        endpoint: "cortex-write",
        mount: "/ssh",
        pathDepth: path.split("/").length - 1,
        relayed: false,
        sshFailure: reason,
      },
    );
  },
);

it("preserves the shared path rejection for other SSH operations", async () => {
  const { deleteSshPath, mkdirSshPath, moveSshPath } =
    await import("../mounts/ssh");
  const userId = "c8d910af-b361-4b3d-9374-e894d0a17929";
  const path = "/ssh/fixture-connection";
  select.mockClear();

  expect(await mkdirSshPath(userId, path)).toBe(false);
  expect(await deleteSshPath(userId, path)).toBeNull();
  expect(await moveSshPath(userId, path, path)).toBeNull();
  expect(select).not.toHaveBeenCalled();
});
