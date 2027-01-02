/**
 * What ends a running page fetch, through the real route: a browser that left
 * does not, Stop does, in a normal chat and in an incognito one.
 */
import { expect, it, mock, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { scopedTranslation as sharedTranslation } from "next-vibe/core/i18n/shared";
import { createNextHandler } from "next-vibe/core/route/next-handler";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import * as serverLogger from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { controlAbort } from "../../ai-stream/repository/run-state/constants";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";

/** Starts a fetch, lets `end` happen, and tells whether a call still goes out. */
async function stillSends(
  turn: AbortSignal,
  rootFolderId: DefaultFolderId,
  end: () => void,
): Promise<boolean> {
  const sent = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(() => Promise.resolve(new Response("ok")), {
      preconnect: globalThis.fetch.preconnect,
    }),
  );
  const service = FetchUrlContentRepository.getFetchUrlService();
  let went = false;
  const scrape = spyOn(service, "fetchUrl").mockImplementation(
    async (url, fetchImpl) => {
      end();
      went = await fetchImpl(url).then(
        () => true,
        () => false,
      );
      return { ok: false, error: "Fixture ends here" };
    },
  );
  const logger = serverLogger.createEndpointLogger(false, "en-US");
  const quiet = [
    spyOn(logger, "info").mockImplementation(() => undefined),
    spyOn(logger, "warn").mockImplementation(() => undefined),
    spyOn(logger, "error").mockImplementation(() => undefined),
  ];
  try {
    await FetchUrlContentRepository.fetchUrl(
      "https://example.com/page",
      undefined,
      logger,
      scopedTranslation.scopedT("en-US").t,
      { ...rootlessToolExecutionContext(), rootFolderId, abortSignal: turn },
    );
    return went;
  } finally {
    quiet.forEach((spy) => spy.mockRestore());
    scrape.mockRestore();
    sent.mockRestore();
  }
}

it("keeps fetching when the browser that called the route left", async () => {
  const leadId = "00000000-0000-4000-8000-000000000001";
  const client = new AbortController();
  const logger = serverLogger.createEndpointLogger(false, "en-US");
  const loggerMock = spyOn(
    serverLogger,
    "createEndpointLogger",
  ).mockReturnValue({ ...logger, info: mock(), warn: mock(), error: mock() });
  const authMock = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
  );
  let left: boolean | undefined;
  let sends: boolean | undefined;
  const endpoint: CreateApiEndpointAny = definitions.GET;
  const { t } = sharedTranslation.scopedT("en-US");
  const route = createNextHandler<CreateApiEndpointAny>({
    // Nothing is charged in this test.
    endpoint: { ...endpoint, credits: 0 },
    handler: async ({ toolExecutionContext }) => {
      sends = await stillSends(
        toolExecutionContext.abortSignal,
        DefaultFolderId.PRIVATE,
        () => client.abort(),
      );
      left = toolExecutionContext.abortSignal.aborted;
      return fail({
        message: t("errorTypes.internal_error"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    },
  });
  try {
    await route(
      new NextRequest(
        "https://example.test/api/en-US/agent/fetch-url-content?url=https%3A%2F%2Fexample.com",
        {
          signal: client.signal,
          headers: {
            cookie: `${LEAD_ID_COOKIE_NAME}=${leadId}`,
            "sec-fetch-site": "same-origin",
          },
        },
      ),
      { params: Promise.resolve({ locale: "en-US" }) },
    );
    // The route did see the browser leave; the fetch did not follow it.
    expect(left).toBe(true);
    expect(sends).toBe(true);
  } finally {
    authMock.mockRestore();
    loggerMock.mockRestore();
  }
});

it.each([DefaultFolderId.PRIVATE, DefaultFolderId.INCOGNITO])(
  "Stop cuts the fetch of a %s chat",
  async (rootFolderId) => {
    const turn = new AbortController();
    // The abort the chat's Stop button puts on the turn.
    expect(
      await stillSends(turn.signal, rootFolderId, () =>
        turn.abort(controlAbort("cancel-request")),
      ),
    ).toBe(false);
  },
);
