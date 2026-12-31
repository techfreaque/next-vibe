import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { PgDialect } from "drizzle-orm/pg-core";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { ThreadStreamingState } from "../../../chat/enum";
import { scopedTranslation } from "../i18n";
import * as session from "../session";
import { FOLLOW_END, FOLLOW_START } from "./cursor";
import { AgentFollowRepository } from "./repository";

const user = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
} satisfies Parameters<typeof AgentFollowRepository.follow>[0]["user"];

const params = {
  user,
  logger: createEndpointLogger(false, defaultLocale),
  locale: defaultLocale,
  t: scopedTranslation.scopedT(defaultLocale).t,
  toolExecutionContext: makeHeadlessContext(
    AbortSignal.abort(),
    undefined,
    "UTC",
  ),
};

function emptyEvents() {
  return spyOn(db, "execute").mockResolvedValue({
    command: "SELECT",
    rowCount: 0,
    oid: 0,
    fields: [],
    rows: [],
  });
}

afterEach(() => {
  mock.restore();
});

it("reports an unavailable target in live, forward and backward follow", async () => {
  const find = spyOn(session, "findAgentThread").mockResolvedValue(undefined);
  const events = emptyEvents();
  for (const [platform, cursor] of [
    [Platform.CLI, {}],
    [Platform.MCP, { since: FOLLOW_START }],
    [Platform.MCP, { before: FOLLOW_END }],
  ] as const) {
    const result = await AgentFollowRepository.follow({
      ...params,
      platform,
      data: { name: "missing-agent", ...cursor },
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  expect(find).toHaveBeenCalledWith(user.id, "missing-agent", undefined);
  expect(events).not.toHaveBeenCalled();
});

it("reads existing targets and keeps the unnamed feed available", async () => {
  const id = crypto.randomUUID();
  const name = crypto.randomUUID();
  const find = spyOn(session, "findAgentThread").mockResolvedValue({
    id,
    rootFolderId: DefaultFolderId.BACKGROUND,
    folderId: null,
    streamingState: ThreadStreamingState.IDLE,
    streamingRunId: null,
    defaultModel: null,
    defaultSkill: null,
    nativeOptions: null,
  });
  const events = emptyEvents();
  for (const reference of [name, id, undefined]) {
    expect(
      await AgentFollowRepository.follow({
        ...params,
        platform: Platform.MCP,
        data: { name: reference, since: FOLLOW_START },
      }),
    ).toMatchObject({
      success: true,
      data: { events: [], nextCursor: FOLLOW_START, hasMore: false },
    });
  }
  expect(find.mock.calls).toEqual([
    [user.id, name, undefined],
    [user.id, id, undefined],
  ]);
  const dialect = new PgDialect();
  const eventParams = events.mock.calls.map(([query]) =>
    typeof query === "string" ? [] : dialect.sqlToQuery(query.getSQL()).params,
  );
  expect(eventParams.map((queryParams) => queryParams.includes(id))).toEqual([
    true,
    true,
    false,
  ]);
  expect(eventParams.flat()).not.toContain(name);
});
