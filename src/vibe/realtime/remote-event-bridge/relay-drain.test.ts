/**
 * A one-shot CLI run drains the cross-instance relay before it closes the
 * database pool. Untracked, `vibe favorite-create` exited while the relay's
 * connection lookup was queued and the lookup failed on the closed pool
 * ("[RemoteEventBridge] pushRemoteEvent: DB lookup failed").
 */
import { afterEach, describe, expect, it, spyOn } from "bun:test";

import { drainBackgroundWork } from "../../core/utils/background-work";
import { createEndpointLogger } from "../../logger/server";
import { pushRemote } from "../core/relay-hook";
import { RemoteEventBridgeRepository } from "./repository";

describe("remote event relay and CLI exit", () => {
  afterEach(() => {
    spyOn(RemoteEventBridgeRepository, "pushRemoteEvent").mockRestore();
  });

  it("a pending relay finishes before the drain returns", async () => {
    let finished = false;
    const release = Promise.withResolvers<void>();
    spyOn(RemoteEventBridgeRepository, "pushRemoteEvent").mockImplementation(
      async (): Promise<void> => {
        await release.promise;
        finished = true;
      },
    );
    pushRemote({
      userId: crypto.randomUUID(),
      logger: createEndpointLogger(false, "en-US"),
      envelope: {
        endpointPath: ["agent", "favorites", "create"],
        endpointMethod: "POST",
        eventName: "favorite-created",
        urlPathParams: {},
        responseData: {},
        requestData: {},
        payload: {},
      },
    });
    expect(finished).toBe(false);
    let drained = false;
    const drain = drainBackgroundWork(5_000).then((result) => {
      drained = true;
      return result;
    });
    try {
      await Promise.resolve();
      expect(drained).toBe(false);
    } finally {
      release.resolve();
    }
    expect(await drain).toBe(true);
    expect(finished).toBe(true);
  });
});
