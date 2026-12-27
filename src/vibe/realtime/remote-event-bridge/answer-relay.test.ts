/**
 * Chat sync decides what is mirrored to a peer. The answer to a question that
 * peer asked is not a mirror: it always goes back, during the run and after it.
 */

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq, inArray } from "drizzle-orm";

import { chatThreads } from "../../agent/chat/db";
import { DefaultFolderId } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { success } from "../../core/route/response.schema";
import { db } from "../../database";
import { createEndpointLogger } from "../../logger/server";
import { remoteConnections } from "../../remote-connection/db";
import { resolveTestAdminUser } from "../../tooling/testing/testing-suite/resolve-test-user";
import type { ResolvedRelayContext } from "../core/relay-context";
import type { RemoteEventBridgeRepository as RemoteEventBridgeRepositoryType } from "./repository";

const sent = vi.fn();
vi.mock("../../execute-tool/repository/run-endpoint-remote", () => ({
  runEndpointRemote: async (call: {
    instanceId: string;
    input: { payload: { envelope: { eventName: string } } };
  }) => {
    sent(call.instanceId, call.input.payload.envelope.eventName);
    return success({});
  },
}));

// Imported after the mock, so the bridge binds to it.
let RemoteEventBridgeRepository: typeof RemoteEventBridgeRepositoryType;

const logger = createEndpointLogger(false, defaultLocale);
const asker = `asker-${crypto.randomUUID().slice(0, 8)}`;
const other = `other-${crypto.randomUUID().slice(0, 8)}`;
const events = ["message-created", "content-delta", "content-done", "tool-result", "stream-finished"];

describe("the answer reaches the instance that asked", () => {
  let userId = "";
  const own = crypto.randomUUID();
  const copy = crypto.randomUUID();
  const plumbing = crypto.randomUUID();

  beforeAll(async () => {
    ({ RemoteEventBridgeRepository } = await import("./repository"));
    const user = await resolveTestAdminUser();
    userId = user.id;
    await db.insert(chatThreads).values(
      [
        { id: own, originInstanceId: null, syncEligible: true },
        { id: copy, originInstanceId: asker, syncEligible: true },
        { id: plumbing, originInstanceId: asker, syncEligible: false },
      ].map((thread) => ({
        ...thread,
        userId,
        title: "answer relay",
        rootFolderId: DefaultFolderId.REMOTE,
      })),
    );
  }, 60_000);

  afterAll(async () => {
    for (const id of [own, copy, plumbing]) {
      await db.delete(chatThreads).where(eq(chatThreads.id, id));
    }
    for (const id of [asker, other]) {
      await db
        .delete(remoteConnections)
        .where(eq(remoteConnections.instanceId, id));
    }
  });

  beforeEach(() => {
    sent.mockClear();
  });

  const context = (
    threads: boolean,
    isReverseEntry: boolean,
    answersInstanceId?: string,
  ): ResolvedRelayContext => ({
    originInstanceId: "self",
    answersInstanceId,
    connections: [asker, other].map((instanceId) => ({
      instanceId,
      tokenLeadId: userId,
      remoteUserId: userId,
      isReverseEntry,
      transportMode: "direct-http",
      remoteTransportMode: "direct-http",
      syncScope: { threads },
    })),
  });

  const push = async (
    threadId: string,
    resolvedRelayContext?: ResolvedRelayContext,
  ): Promise<string[]> => {
    for (const eventName of events) {
      await RemoteEventBridgeRepository.pushRemoteEvent({
        userId,
        logger,
        syncDomain: "threads",
        envelope: {
          endpointPath: ["agent", "chat", "threads", "[threadId]", "messages"],
          endpointMethod: "GET",
          eventName,
          responseData: { messages: [{ id: threadId, content: "x" }] },
          requestData: {},
          urlPathParams: { threadId },
          payload: undefined,
        },
        resolvedRelayContext,
      });
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });
    return sent.mock.calls
      .map(([instanceId, eventName]) => `${instanceId} ${eventName}`)
      .toSorted();
  };
  const to = (...instances: string[]): string[] =>
    instances.flatMap((id) => events.map((name) => `${id} ${name}`)).toSorted();

  // Which side set the connection up decides nothing.
  for (const reverse of [false, true]) {
    const side = reverse ? "a peer that connected to us" : "a peer we connected to";

    it(`sync off, ${side}: only the asker gets the run`, async () => {
      // An inference relay stores no chat here, a folder relay does.
      expect(await push(crypto.randomUUID(), context(false, reverse, asker))).toEqual(to(asker));
      sent.mockClear();
      expect(await push(copy, context(false, reverse, asker))).toEqual(to(asker));
    });

    it(`sync on, ${side}: every synced peer gets the run once`, async () => {
      expect(await push(copy, context(true, reverse, asker))).toEqual(to(asker, other));
    });

    it(`sync off, ${side}: a chat of our own stays here`, async () => {
      expect(await push(own, context(false, reverse))).toEqual([]);
      // Asked here, in a copy that another instance owns.
      expect(await push(copy, context(false, reverse))).toEqual([]);
    });
  }

  it("a background result that lands after the run goes to the asker", async () => {
    await db.insert(remoteConnections).values(
      [asker, other].map((instanceId) => ({
        userId,
        instanceId,
        remoteUrl: "http://localhost:9",
        token: "test",
        leadId: userId,
        syncScope: {
          memories: false,
          documents: false,
          skills: false,
          favorites: false,
          threads: false,
        },
      })),
    );
    const here = (rows: string[]): string[] =>
      rows.filter((row) => row.startsWith(asker) || row.startsWith(other));
    expect(here(await push(copy))).toEqual(to(asker));
    sent.mockClear();
    expect(here(await push(own))).toEqual([]);
    // Sync on: the asker and every synced peer, once each.
    await db
      .update(remoteConnections)
      .set({
        syncScope: {
          memories: false,
          documents: false,
          skills: false,
          favorites: false,
          threads: true,
        },
      })
      .where(inArray(remoteConnections.instanceId, [asker, other]));
    sent.mockClear();
    expect(here(await push(copy))).toEqual(to(asker, other));
  });

  it("a chat kept out of sync still answers its asker, and only it", async () => {
    expect(await push(plumbing, context(true, false, asker))).toEqual(to(asker));
    sent.mockClear();
    expect(await push(plumbing, context(true, false))).toEqual([]);
  });
});
