import { describe, expect, it } from "bun:test";

import {
  compactionNoticeChannel,
  type CompactionNotice,
} from "../../agent/ai-stream/compaction/compaction-notice";
import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import { ChatCompaction, COMPACTION_CONTROL_CHANNEL } from "./chat-compaction";

const logger = createEndpointLogger(false, defaultLocale);
const channel = compactionNoticeChannel(
  crypto.randomUUID(),
  crypto.randomUUID(),
);
const notice = (): CompactionNotice => ({
  id: crypto.randomUUID(),
  threshold: 24_000,
  favoriteId: null,
  skillId: null,
});

function setup() {
  const events: AnyEndpointEventEnvelope[] = [];
  const nodes: ChatCompaction[] = [];
  const present = new Set<string>();
  const deploy = { drains: false };
  const addNode = (): ChatCompaction => {
    const node = new ChatCompaction(
      () => Promise.resolve(present.size > 0),
      (target, event, data) => {
        if (target === COMPACTION_CONTROL_CHANNEL) {
          for (const hub of nodes) {
            hub.receive(event, data);
          }
        } else {
          events.push(data);
        }
      },
      logger,
      () => deploy.drains,
    );
    nodes.push(node);
    return node;
  };
  return { addNode, deploy, events, present };
}

describe("chat shortening decisions", () => {
  it("goes straight to shortening with no open chat", async () => {
    const { addNode, events } = setup();
    const node = addNode();
    expect(
      await node.wait(
        channel,
        notice(),
        new AbortController().signal,
        () => {},
      ),
    ).toBe("shorten");
    expect(events).toHaveLength(0);
  });

  it("uses the last departure, even if the remaining tab is on another hub", async () => {
    const { addNode, events, present } = setup();
    const node = addNode();
    const peer = addNode();
    present.add("tab one");
    present.add("tab two");
    const prompt = notice();
    const choice = node.wait(
      channel,
      prompt,
      new AbortController().signal,
      () => {},
    );
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(events.map(({ payload }) => payload)).toEqual([{ notice: prompt }]);

    present.delete("tab one");
    node.left(channel);
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(events).toHaveLength(1);

    present.delete("tab two");
    peer.left(channel);
    expect(await choice).toBe("shorten");
    expect(events.at(-1)?.payload).toEqual({ id: prompt.id });
  });

  it("reissues the current choice on reload and accepts just one matching decision", async () => {
    const { addNode, events, present } = setup();
    const node = addNode();
    const peer = addNode();
    present.add("tab still open");
    const prompt = notice();
    const choice = node.wait(
      channel,
      prompt,
      new AbortController().signal,
      () => {},
    );
    await new Promise<void>((resolve) => setImmediate(resolve));

    present.add("reloaded tab");
    peer.joined(channel);
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(events.map(({ payload }) => payload)).toEqual([
      { notice: prompt },
      { notice: prompt },
    ]);

    peer.choose(channel, crypto.randomUUID(), "shorten");
    peer.choose(channel, prompt.id, "save");
    node.choose(channel, prompt.id, "shorten");
    expect(await choice).toBe("save");
    expect(
      events.filter(({ payload }) => payload.id === prompt.id),
    ).toHaveLength(1);
  });

  it("rechecks the connection instead of timing out a person who is still there", async () => {
    const { addNode, events, present } = setup();
    const node = addNode();
    present.add("native");
    const prompt = notice();
    const choice = node.wait(
      channel,
      prompt,
      new AbortController().signal,
      () => {},
    );
    await new Promise<void>((resolve) => setImmediate(resolve));
    node.heartbeat();
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(events.map(({ payload }) => payload)).toEqual([{ notice: prompt }]);
    // The failed hub could not send a departure frame.
    present.clear();
    node.heartbeat();
    expect(await choice).toBe("shorten");
  });

  it("shortens an open question when a deploy drains the node", async () => {
    const { addNode, deploy, events, present } = setup();
    const node = addNode();
    present.add("tab");
    const prompt = notice();
    const signal = new AbortController().signal;
    const choice = node.wait(channel, prompt, signal, () => {});
    await new Promise<void>((resolve) => setImmediate(resolve));
    deploy.drains = true;
    node.heartbeat();
    expect(await choice).toBe("shorten");
    expect(events.at(-1)?.payload).toEqual({ id: prompt.id });
    // A run that asks during the drain gets no question at all.
    const shown = events.length;
    expect(await node.wait(channel, notice(), signal, () => {})).toBe(
      "shorten",
    );
    expect(events).toHaveLength(shown);
  });

  it("clears the notice when the loop's cancellation signal fires", async () => {
    const { addNode, events, present } = setup();
    const node = addNode();
    const abort = new AbortController();
    present.add("tab");
    const prompt = notice();
    const choice = node.wait(channel, prompt, abort.signal, () => {});
    await new Promise<void>((resolve) => setImmediate(resolve));
    abort.abort();
    expect(await choice).toBe("shorten");
    expect(events.at(-1)?.payload).toEqual({ id: prompt.id });
  });
});
