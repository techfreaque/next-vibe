/**
 * Production refused browser-eval three times in one chat that had used it on a
 * connected instance all along (PT15fcu): the call came without the instance,
 * then with it inside input. The refusal names the call that works.
 */

import "server-only";

import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import * as accountAccess from "next-vibe/identity/auth/account-access";

import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes, fail } from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "../../logger/security-event";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation as aiTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import { CallbackMode } from "../constants";
import { RouteExecuteRepository } from "./index";
import { LocalExecution } from "./local";

const user: JwtPrivatePayloadType = {
  id: "11111111-1111-4111-8111-111111111111",
  leadId: "22222222-2222-4222-8222-222222222222",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};
const { t } = aiTranslation.scopedT(defaultLocale);

afterEach(() => {
  mock.restore();
});

async function refuse(
  denialCode: string,
  rootFolderId: DefaultFolderId = DefaultFolderId.PRIVATE,
) {
  spyOn(accountAccess, "isAgentAccessSuspended").mockResolvedValue(false);
  const offering = spyOn(
    RemoteConnectionRepository,
    "getInstancesOffering",
  ).mockResolvedValue(["peer-1"]);
  spyOn(LocalExecution, "execute").mockResolvedValue(
    withRouteFailureSource(
      fail({
        message: t("executeTool.post.errors.forbidden.description"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
      "endpoint-access",
      denialCode,
    ),
  );
  const result = await RouteExecuteRepository.execute(
    {
      toolName: "browser-eval",
      input: { instanceId: "peer-1" },
      callbackMode: CallbackMode.WAIT,
    },
    user,
    defaultLocale,
    createEndpointLogger(false, defaultLocale),
    t,
    { ...makeHeadlessContext(undefined, undefined, "UTC"), rootFolderId },
    Platform.AI,
  );
  return { result, lookups: offering.mock.calls.length };
}

it("names the connected instance that has a tool switched off here", async () => {
  const { result } = await refuse("platformDenied:productionDisabled");
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain('"toolName": "peer-1__browser-eval"');
    expect(result.errorType.errorCode).toBe(403);
    expect(httpFailureSource(result)?.denialCode).toBe(
      "platformDenied:productionDisabled",
    );
  }
});

it("points nowhere else for a tool the settings deny, or from a chat without remote tools", async () => {
  for (const [code, folder] of [
    ["denied_by_user", DefaultFolderId.PRIVATE],
    ["platformDenied:productionDisabled", DefaultFolderId.INCOGNITO],
  ] as const) {
    const { result, lookups } = await refuse(code, folder);
    expect(lookups).toBe(0);
    expect(result.success ? "" : result.message).not.toContain("peer-1");
  }
});
