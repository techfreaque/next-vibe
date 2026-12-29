import { z } from "zod";

import {
  COMPACTION_NOTICE_EVENT,
  type CompactionChoice,
  type CompactionNotice,
} from "../../agent/ai-stream/compaction/compaction-notice";
import type { EndpointLogger } from "../../logger/types";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";

export const COMPACTION_CONTROL_CHANNEL = "internal/chat-compaction";
const controlEvent = "compaction-control";
const choiceSchema = z.object({
  channel: z.string(),
  id: z.uuid(),
  choice: z.enum(["save", "shorten"]),
});
const controlSchema = z.union([
  choiceSchema,
  z.object({ channel: z.string(), attendance: z.enum(["joined", "left"]) }),
]);
type Control = z.infer<typeof controlSchema>;

interface Pending {
  notice: CompactionNotice;
  heartbeat: () => void;
  announced: boolean;
  finish: (choice: CompactionChoice) => void;
}

export class ChatCompaction {
  private readonly pending = new Map<string, Pending>();

  constructor(
    private readonly hasAudience: (channel: string) => Promise<boolean>,
    private readonly publish: (
      channel: string,
      event: string,
      envelope: AnyEndpointEventEnvelope,
    ) => void,
    private readonly logger: EndpointLogger,
    /** A deploy waits for this node's runs, and nobody may be there to answer. */
    private readonly draining: () => boolean,
  ) {}

  async wait(
    channel: string,
    notice: CompactionNotice,
    signal: AbortSignal,
    heartbeat: () => void,
  ): Promise<CompactionChoice> {
    if (signal.aborted || this.pending.has(channel)) {
      return "shorten";
    }
    return await new Promise<CompactionChoice>((resolve) => {
      const stop = (): void => finish("shorten");
      const finish = (choice: CompactionChoice): void => {
        if (this.pending.get(channel) !== pending) {
          return;
        }
        this.pending.delete(channel);
        signal.removeEventListener("abort", stop);
        resolve(choice);
        if (pending.announced) {
          this.emit(channel, COMPACTION_NOTICE_EVENT, { id: notice.id });
        }
      };
      const pending: Pending = { notice, finish, heartbeat, announced: false };
      this.pending.set(channel, pending);
      signal.addEventListener("abort", stop, { once: true });
      void this.check(channel, pending, true);
    });
  }

  joined(channel: string): void {
    this.control({ channel, attendance: "joined" });
  }

  left(channel: string): void {
    this.control({ channel, attendance: "left" });
  }

  choose(channel: string, id: string, choice: CompactionChoice): void {
    this.control({ channel, id, choice });
  }

  receive(event: string, envelope: AnyEndpointEventEnvelope): void {
    if (event !== controlEvent) {
      return;
    }
    const result = controlSchema.safeParse(envelope.payload);
    if (!result.success) {
      this.logger.error("Invalid chat compaction control event");
      return;
    }
    const message = result.data;
    const pending = this.pending.get(message.channel);
    if (!pending) {
      return;
    }
    if ("choice" in message) {
      if (message.id === pending.notice.id) {
        pending.finish(message.choice);
      }
      return;
    }
    void this.check(message.channel, pending, message.attendance === "joined");
  }

  /** Recheck on the hub heartbeat too: a dead peer node cannot announce its departure. */
  heartbeat(): void {
    for (const [channel, pending] of this.pending) {
      pending.heartbeat();
      void this.check(channel, pending, false);
    }
  }

  close(): void {
    for (const pending of this.pending.values()) {
      pending.finish("shorten");
    }
  }

  private async check(
    channel: string,
    pending: Pending,
    announce: boolean,
  ): Promise<void> {
    const attends = await this.hasAudience(channel).catch((error: Error) => {
      this.logger.error("Could not read live chat attendance", error);
      return false;
    });
    if (this.pending.get(channel) !== pending) {
      return;
    }
    if (!attends || this.draining()) {
      pending.finish("shorten");
    } else if (announce) {
      pending.announced = true;
      this.emit(channel, COMPACTION_NOTICE_EVENT, { notice: pending.notice });
    }
  }

  private control(payload: Control): void {
    this.emit(COMPACTION_CONTROL_CHANNEL, controlEvent, payload);
  }

  private emit(
    channel: string,
    event: string,
    payload: Control | { notice: CompactionNotice } | { id: string },
  ): void {
    this.publish(channel, event, {
      endpointPath: ["vibe", "agent", "ai-stream", "compaction"],
      endpointMethod: "POST",
      eventName: event,
      responseData: {},
      requestData: {},
      urlPathParams: {},
      payload,
      channel,
    });
  }
}
