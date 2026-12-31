import { expect, it, mock } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation } from "./i18n";

const insert = mock();
void mock.module("next-vibe/database", () => ({ db: { insert } }));

it.each([
  {
    path: "/documents/sample%private%name.md",
    pathError: "sql-like-wildcard",
    message: "Replace any % characters in the file path with hyphens.",
  },
  {
    path: "/documents/ /notes.md",
    pathError: "blank-segment",
    message:
      "Use a short file path with named folders. Leave out repeated dots and control characters.",
  },
  {
    path: "/documents/",
    pathError: null,
    message: "Add a file name to the folder path, such as notes.md.",
  },
])("gives actionable feedback for $path", async ({ path, pathError, message }) => {
  const { CortexWriteRepository } = await import("./repository");
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const userId = crypto.randomUUID();
  const result = await CortexWriteRepository.writeFile({
    userId,
    user: {
      id: userId,
      isPublic: false,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    locale: defaultLocale,
    path,
    content: "Fixture content",
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
    platform: Platform.NEXT_API,
    toolExecutionContext: rootlessToolExecutionContext(),
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    message,
  });
  expect(insert).not.toHaveBeenCalled();
  if (pathError) {
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith("Cortex write rejected invalid file path", {
      endpoint: "cortex-write",
      pathError,
      relayed: false,
      refusalDetail: {
        pathLength: expect.any(Number),
        canonicalizationChangedPath: false,
        hadLeadingSlash: path.startsWith("/"),
        hasParentToolCall: false,
      },
    });
  } else {
    expect(warn).not.toHaveBeenCalled();
  }
});

it("reads URL escapes in a path as the characters they stand for (prod j7i6WoXT44Skd7Sc)", async () => {
  const { getPathValidationError, normalizePath } =
    await import("../repository");
  const decoded = normalizePath("documents/my%20notes/%C3%9Cbersicht.md");
  expect(decoded).toBe("/documents/my notes/Übersicht.md");
  expect(getPathValidationError(decoded)).toBeNull();
  expect(normalizePath("/documents/%2e%2e/memories/a.md")).toBe(
    "/memories/a.md",
  );
  expect(normalizePath("/documents/100%.md")).toBe("/documents/100%.md");
  expect(normalizePath("/ssh/box/my%20notes.md")).toBe(
    "/ssh/box/my%20notes.md",
  );
});

it("accepts underscores in Cortex paths and escapes SQL LIKE wildcards", async () => {
  const { escapeLikePattern, getPathValidationError, isValidPath } =
    await import("../repository");
  expect(getPathValidationError("/documents/sample_private_name.md")).toBeNull();
  expect(isValidPath("/memories/user_profile/notes_01.md")).toBe(true);
  expect(getPathValidationError("/documents/percent%20name.md")).toBe(
    "sql-like-wildcard",
  );
  expect(escapeLikePattern("/documents/my_dir/a%b\\c")).toBe(
    "/documents/my\\_dir/a\\%b\\\\c",
  );
});

it("gives AI callers writable roots and counts unwritable-path refusals, while keeping non-AI warnings", async () => {
  const { CortexWriteRepository } = await import("./repository");
  const { OperationalOutcome } =
    await import("next-vibe/logger/operational-outcomes");
  const { Platform } = await import("next-vibe/platforms/platforms");
  const warn = mock<EndpointLogger["warn"]>();
  const info = mock<EndpointLogger["info"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn, info };
  const userId = crypto.randomUUID();
  const user = {
    id: userId,
    isPublic: false as const,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.CUSTOMER],
  };
  const { t } = scopedTranslation.scopedT(defaultLocale);

  // Prod 2026-12-14 Tfv8-tAVBHi_MMeo: AI wrote outside mounts without a leading
  // slash, got bare "Read-Only" and retried immediately.
  const aiOutside = await CortexWriteRepository.writeFile({
    userId,
    user,
    locale: defaultLocale,
    path: "notes/work/summary.md",
    content: "Fixture content",
    logger,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
    platform: Platform.AI,
  });
  expect(aiOutside).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
    message:
      "This path is outside writable Cortex folders. Write under /documents/ or /memories/.",
  });
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CORTEX_WRITE_UNWRITABLE_PATH_REFUSED,
    expect.objectContaining({
      endpoint: "cortex-write",
      reason: "outside-mounts",
      relayed: false,
    }),
  );
  expect(warn).not.toHaveBeenCalled();

  const aiReadOnly = await CortexWriteRepository.writeFile({
    userId,
    user,
    locale: defaultLocale,
    path: "/threads/sample.md",
    content: "Fixture content",
    logger,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
    platform: Platform.AI,
  });
  expect(aiReadOnly).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
    message:
      "This Cortex folder is read-only. Write under /documents/ or /memories/ instead.",
  });
  expect(warn).not.toHaveBeenCalled();

  // Non-AI callers keep the warning log while still getting the clearer message.
  const webOutside = await CortexWriteRepository.writeFile({
    userId,
    user,
    locale: defaultLocale,
    path: "notes/work/summary.md",
    content: "Fixture content",
    logger,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
    platform: Platform.NEXT_API,
  });
  expect(webOutside).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
    message:
      "This path is outside writable Cortex folders. Write under /documents/ or /memories/.",
  });
  expect(warn).toHaveBeenCalledTimes(1);
});
