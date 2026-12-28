import { describe, expect, it } from "vitest";

import { LocalPubSubAdapter } from "./local-adapter";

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
