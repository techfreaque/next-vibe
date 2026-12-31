/** The memory run belongs to its task: a caller cannot pose as one. */

import "server-only";

import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { runEndpointByName } from "next-vibe/execute-tool/repository/run-endpoint-by-name";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";

import { CORTEX_DREAM_RUN_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
import { POST } from "./route";
import * as dreamRun from "./run";

const taskId = "dream-of-somebody-else";
let customer: JwtPrivatePayloadType;
const claims = {
  cronTaskId: taskId,
  taskId,
  toolExecutionContext: { cronTaskId: taskId },
};
const ran = spyOn(dreamRun, "runDream");
const auth = spyOn(AuthRepository, "getAuthMinimalUser");

beforeAll(async () => {
  const created = await createTestUser(
    `dream-route-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  customer = created.data.user;
  ran.mockImplementation(async () =>
    fail({
      message: scopedTranslation.scopedT(defaultLocale).t("post.title"),
      errorType: ErrorResponseTypes.CONFLICT,
    }),
  );
  auth.mockResolvedValue(customer);
});
afterAll(async () => {
  await deleteTestUser(customer.id);
  ran.mockRestore();
  auth.mockRestore();
});

const viaTool = (
  cronTaskId?: string,
): ReturnType<typeof runEndpointByName> =>
  runEndpointByName({
    toolName: CORTEX_DREAM_RUN_ALIAS,
    input: { favoriteId: "any", ...claims },
    user: customer,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    platform: Platform.NEXT_API,
    toolExecutionContext: {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      cronTaskId,
    },
  });

it("takes no task id from a web request: body, address or header", async () => {
  const response = await POST(
    new NextRequest(
      `https://example.test/api/${defaultLocale}/vibe/agent/cortex/dream?cronTaskId=${taskId}&taskId=${taskId}`,
      {
        method: "POST",
        headers: {
          cookie: `${CSRF_TOKEN_COOKIE_NAME}=fixture-csrf; ${LEAD_ID_COOKIE_NAME}=${customer.leadId}`,
          [CSRF_TOKEN_HEADER_NAME]: "fixture-csrf",
          "content-type": "application/json",
          "sec-fetch-site": "same-origin",
          "x-cron-task-id": taskId,
        },
        body: JSON.stringify(claims),
      },
    ),
    { params: Promise.resolve({ locale: defaultLocale }) },
  );
  expect(response.status).toBe(ErrorResponseTypes.FORBIDDEN.errorCode);
  expect(ran).not.toHaveBeenCalled();
});

it("takes none from the arguments of a tool call, only from the task runner", async () => {
  expect(await viaTool()).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(ran).not.toHaveBeenCalled();
  expect(await viaTool(taskId)).toMatchObject({
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(ran.mock.calls[0]?.[0]).toMatchObject({ taskId });
});
