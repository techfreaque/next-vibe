import { expect, it, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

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
      platform: Platform.NEXT_API,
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

it("answers a skill file write for a missing skill with a counted not-found", async () => {
  const { CortexWriteRepository } = await import("./repository");
  const { OperationalOutcome } =
    await import("next-vibe/logger/operational-outcomes");
  const { httpFailureSource } = await import("next-vibe/logger/security-event");
  const error = mock<EndpointLogger["error"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), error, info };
  const userId = "c8d910af-b361-4b3d-9374-e894d0a17929";
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const result = await CortexWriteRepository.writeFile({
    userId,
    user: {
      id: userId,
      isPublic: false,
      leadId: "bc23e53d-cfb2-4023-b73e-92c384f90e2e",
      roles: [UserPermissionRole.CUSTOMER],
    },
    locale: defaultLocale,
    path: "/skills/fixture-skill.md",
    content: "fixture",
    logger,
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: rootlessToolExecutionContext(),
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: t("post.errors.skillNotFound"),
  });
  expect(httpFailureSource(result)).toMatchObject({
    denialCode: "cortex-write-skill-not-found",
    evidence: { pathDepth: 2 },
  });
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CORTEX_SKILL_FILE_WITHOUT_SKILL,
    { endpoint: "cortex-write", pathDepth: 2, relayed: false },
  );
});

it("tags outside-mounts refusals with a typed denial code and marks the HTTP refusal reported", async () => {
  const { CortexWriteRepository } = await import("./repository");
  const { hasReportedHttpRefusal, httpFailureSource } =
    await import("next-vibe/logger/security-event");
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const userId = "c8d910af-b361-4b3d-9374-e894d0a17929";
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const result = await CortexWriteRepository.writeFile({
    userId,
    user: {
      id: userId,
      isPublic: false,
      leadId: "bc23e53d-cfb2-4023-b73e-92c384f90e2e",
      roles: [UserPermissionRole.CUSTOMER],
    },
    locale: defaultLocale,
    path: "bare-note.md",
    content: "fixture",
    logger,
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: rootlessToolExecutionContext(),
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(httpFailureSource(result)).toMatchObject({
    denialCode: "cortex-write-outside-mounts",
    evidence: { pathDepth: 1 },
  });
  if (!result.success) {
    expect(hasReportedHttpRefusal(result)).toBe(true);
  }
  expect(warn).toHaveBeenCalledWith(
    "Cortex write denied",
    expect.objectContaining({
      endpoint: "cortex-write",
      reason: "outside-mounts",
      pathDepth: 1,
    }),
  );
});
