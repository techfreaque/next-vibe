import { expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { CortexNodeType } from "../enum";
import * as mountResolver from "../mounts/resolver";
import { scopedTranslation } from "./i18n";

const limit = mock<() => Promise<{ nodeType: string }[]>>().mockResolvedValue([]);
const where = (): { limit: typeof limit } => ({ limit });
const select = mock(() => ({
  from: (): { where: typeof where } => ({ where }),
}));
const update = mock();
void mock.module("next-vibe/database", () => ({ db: { select, update } }));

it.each([
  {
    lookup: "native-node",
    mountPrefix: "/documents",
    denialCode: "cortex-delete-native-target-missing",
    lookupDetail: {
      tombstoneFound: false,
      pathDepth: 2,
      pathNormalized: false,
      parentFound: true,
      caseVariantFound: false,
      sameNameElsewhereCount: 0,
    },
  },
  {
    lookup: "virtual-mount",
    mountPrefix: "/skills",
    denialCode: "cortex-delete-virtual-target-missing",
    lookupDetail: {},
  },
])("describes a missing $lookup without logging its path", async ({
  lookup,
  mountPrefix,
  denialCode,
  lookupDetail,
}) => {
  const { CortexDeleteRepository } = await import("./repository");
  const resolveVirtualDelete = spyOn(
    mountResolver,
    "resolveVirtualDelete",
  ).mockResolvedValue(null);
  const resolveVirtualRead = spyOn(
    mountResolver,
    "resolveVirtualRead",
  ).mockResolvedValue(null);
  const warn = mock<EndpointLogger["warn"]>();
  const userId = crypto.randomUUID();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const request = new NextRequest("https://example.test/fixture");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const result = await CortexDeleteRepository.deleteNode({
      userId,
      user: {
        id: userId,
        isPublic: false,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      toolExecutionContext: rootlessToolExecutionContext(),
      platform: Platform.NEXT_API,
      path: `${mountPrefix}/private-path-fragment.md`,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
      recursive: true,
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (result.success) {
      expect.unreachable("expected the missing target refusal");
    }
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode,
    });
    expect(JSON.stringify(result)).not.toContain("private-path-fragment");
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith("Cortex delete target not found", {
      lookup,
      mountPrefix,
      refusalDetail: { recursive: true, relayed: false, ...lookupDetail },
    });
  } finally {
    resolveVirtualDelete.mockRestore();
    resolveVirtualRead.mockRestore();
  }
});

it.each([
  {
    path: "/documents/private%path-fragment.md",
    message: "This path is invalid. Use cortex-list to find the exact path to the item you want to delete.",
    denialCode: "cortex-delete-invalid-path",
    invalidPath: true,
  },
  {
    path: "/documents/private-path-fragment",
    message: "Deleting a folder requires also deleting its contents. Set recursive to true only if you intend to delete everything inside.",
    denialCode: "cortex-delete-recursive-required",
    invalidPath: false,
  },
])("explains $denialCode without deleting or exposing the target", async ({ path, message, denialCode, invalidPath }) => {
  const { CortexDeleteRepository } = await import("./repository");
  select.mockClear();
  update.mockClear();
  if (!invalidPath) {
    limit.mockResolvedValueOnce([{ nodeType: CortexNodeType.DIR }]);
  }
  const warn = mock<EndpointLogger["warn"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), warn };
  const userId = crypto.randomUUID();
  const result = await CortexDeleteRepository.deleteNode({
    userId,
    user: {
      id: userId,
      isPublic: false,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    locale: defaultLocale,
    toolExecutionContext: rootlessToolExecutionContext(),
    platform: Platform.NEXT_API,
    path,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });

  expect(result).toMatchObject({
    success: false,
    message,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(httpFailureSource(result)).toEqual({ stage: "handler-result", denialCode });
  expect(JSON.stringify(result)).not.toContain(path);
  expect(select).toHaveBeenCalledTimes(invalidPath ? 0 : 1);
  expect(update).not.toHaveBeenCalled();
  if (invalidPath) {
    expect(warn).toHaveBeenCalledWith("Cortex delete rejected invalid path", {
      pathError: "sql-like-wildcard",
      recursive: false,
      relayed: false,
    });
  } else {
    expect(warn).not.toHaveBeenCalled();
  }
});
