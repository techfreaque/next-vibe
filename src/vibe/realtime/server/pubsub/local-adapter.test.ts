import { describe, expect, it } from "vitest";

import { LocalPubSubAdapter } from "./local-adapter";

describe("LocalPubSubAdapter subscriptions", () => {
  it("can stop successive runs on the same thread without removing their successors", () => {
    const adapter = new LocalPubSubAdapter();
    const channel = "user/reader/stream-control/synthetic-thread";
    const stopped: string[] = [];
    const listen = (runId: string): (() => void) => {
      const unsubscribe = adapter.subscribe(channel, (_event, data) => {
        const payload = data.payload;
        if (
          typeof payload !== "object" ||
          payload === null ||
          !("replacedRunId" in payload) ||
          payload.replacedRunId !== runId
        ) {
          return;
        }
        stopped.push(runId);
        unsubscribe();
      });
      return unsubscribe;
    };
    const replace = (replacedRunId: string): void => {
      adapter.publish(channel, "stream-control", {
        channel,
        endpointPath: ["fixture", "stream"],
        endpointMethod: "POST",
        eventName: "stream-control",
        requestData: {},
        responseData: {},
        urlPathParams: {},
        payload: { replacedRunId },
      });
    };

    const stopInitial = listen("initial");
    const stopRetry = listen("retry");
    replace("initial");
    expect(stopped).toEqual(["initial"]);

    const stopNewModel = listen("new-model");
    replace("retry");
    expect(stopped).toEqual(["initial", "retry"]);

    stopInitial();
    stopRetry();
    replace("new-model");
    expect(stopped).toEqual(["initial", "retry", "new-model"]);
    stopNewModel();
  });
});

describe("LocalPubSubAdapter replay history", () => {
  it("does not vouch for the time without a hub", async () => {
    const adapter = new LocalPubSubAdapter();
    const channel = "user/reader/ws-answer";
    const first = await adapter.prepareReplay(channel, undefined);
    expect(await adapter.prepareReplay(channel, first.cursor)).toMatchObject({
      complete: true,
    });

    // The hub stops, the answer ends unheard, the next hub starts.
    adapter.endReplayHistory();
    await new Promise((resolve) => setTimeout(resolve, 5));
    const resumed = await adapter.prepareReplay(channel, first.cursor);
    expect(resumed.complete).toBe(false);
    expect(
      await adapter.prepareReplay(channel, resumed.cursor),
    ).toMatchObject({ complete: true });
  });
});
