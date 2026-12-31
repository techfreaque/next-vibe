import { afterEach, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ThreadStreamingState } from "../../../chat/enum";
import { cancelRepository } from "../../cancel/repository";
import { scopedTranslation } from "../i18n";
import * as session from "../session";
import { AgentStopRepository } from "./repository";

const params = {
  user: {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  },
  logger: createEndpointLogger(false, defaultLocale),
  locale: defaultLocale,
  t: scopedTranslation.scopedT(defaultLocale).t,
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
} satisfies Omit<Parameters<typeof AgentStopRepository.stop>[0], "data">;

afterEach(() => {
  mock.restore();
});

const thread = {
  id: crypto.randomUUID(),
  rootFolderId: DefaultFolderId.BACKGROUND,
  folderId: null,
  streamingState: ThreadStreamingState.STREAMING,
  streamingRunId: crypto.randomUUID(),
  defaultModel: null,
  defaultSkill: null,
  nativeOptions: null,
} satisfies NonNullable<Awaited<ReturnType<typeof session.findAgentThread>>>;

it("stops the selected turn and returns when its successor starts", async () => {
  const lookup = spyOn(session, "findAgentThread")
    .mockResolvedValueOnce(thread)
    .mockResolvedValueOnce({ ...thread, streamingRunId: crypto.randomUUID() })
    .mockResolvedValue(undefined);
  const cancel = spyOn(cancelRepository, "cancelStream").mockResolvedValue(
    success({ cancelled: true }),
  );
  expect(
    await AgentStopRepository.stop({ ...params, data: { name: "worker" } }),
  ).toMatchObject({ success: true, data: { interrupted: true } });
  expect(cancel.mock.calls[0]?.[0]).toEqual({
    threadId: thread.id,
    runId: thread.streamingRunId,
  });
  expect(lookup.mock.calls).toEqual([
    [params.user.id, "worker", undefined],
    [params.user.id, thread.id, undefined],
  ]);
});

it("returns without interruption when the selected turn already ended", async () => {
  const lookup = spyOn(session, "findAgentThread")
    .mockResolvedValueOnce(thread)
    .mockResolvedValue(undefined);
  spyOn(cancelRepository, "cancelStream").mockResolvedValue(
    success({ cancelled: false }),
  );
  expect(
    await AgentStopRepository.stop({ ...params, data: { name: "worker" } }),
  ).toMatchObject({ success: true, data: { interrupted: false } });
  expect(lookup).toHaveBeenCalledTimes(1);
});
