import type { WsStoredMessage, WsSubscribedFrame } from "../core/types";
import { ReplayTurn, yieldToEventLoop } from "./replay-turn";

type WriteStatus = "sent" | "queued" | "dropped" | "threw";

/** Most replay events in one batch frame. `ReplayTurn` also bounds its size. */
const REPLAY_WRITE_CHUNK = 64;

/** The text the browser gets for one message, reusing its stored wire text. */
export function wireText(message: WsStoredMessage): string {
  return message.serialized
    ? `{"channel":${JSON.stringify(message.channel)},${message.serialized.slice(1)}`
    : JSON.stringify(message);
}

function mergeBatchWriteStatus(
  current: WriteStatus | "no-events",
  next: WriteStatus,
): WriteStatus {
  if (current === "threw" || next === "threw") {
    return "threw";
  }
  if (current === "dropped" || next === "dropped") {
    return "dropped";
  }
  if (current === "queued" || next === "queued") {
    return "queued";
  }
  return "sent";
}

function writeFrame(
  send: (message: string) => number,
  frame: string,
): WriteStatus {
  try {
    const result = send(frame);
    return result === 0 ? "dropped" : result < 0 ? "queued" : "sent";
  } catch {
    return "threw";
  }
}

export interface WriteSubscriptionReplayOptions {
  chunkSize?: number;
  shouldContinue?: () => boolean;
  /** Drain live events buffered while chunked replay yielded between turns. */
  drainQueued?: () => readonly WsStoredMessage[];
  yieldTurn?: () => Promise<void>;
}

/**
 * Send replay events in bounded event-loop-friendly chunks before
 * acknowledging the cursor. Return Bun's aggregated write outcomes.
 */
export async function writeSubscriptionReplay(
  send: (message: string) => number,
  events: readonly WsStoredMessage[],
  acknowledgement: WsSubscribedFrame | (() => WsSubscribedFrame),
  options?: WriteSubscriptionReplayOptions,
): Promise<{
  batchWrite: WriteStatus | "no-events";
  acknowledgementWrite: WriteStatus | "not-attempted";
  acknowledgementComplete: boolean | null;
}> {
  const chunkSize = Math.max(1, options?.chunkSize ?? REPLAY_WRITE_CHUNK);
  const shouldContinue = options?.shouldContinue;
  const yieldTurn = options?.yieldTurn ?? yieldToEventLoop;

  // Mutated inside sendEventsInChunks: an object keeps TypeScript from
  // narrowing the aggregated status to its initial "no-events" value.
  const progress: {
    batchWrite: WriteStatus | "no-events";
    chunksSent: number;
  } = { batchWrite: "no-events", chunksSent: 0 };

  const sendEventsInChunks = async (
    batch: readonly WsStoredMessage[],
  ): Promise<boolean> => {
    const turn = new ReplayTurn(chunkSize);
    let texts: string[] = [];
    const flush = async (): Promise<boolean> => {
      if (progress.chunksSent > 0) {
        await yieldTurn();
        if (shouldContinue && !shouldContinue()) {
          return false;
        }
      }
      const status = writeFrame(
        send,
        `{"type":"batch","events":[${texts.join(",")}]}`,
      );
      texts = [];
      progress.chunksSent++;
      progress.batchWrite = mergeBatchWriteStatus(progress.batchWrite, status);
      return status !== "threw";
    };
    for (const message of batch) {
      const text = wireText(message);
      if (!turn.take(text.length)) {
        if (!(await flush())) {
          return false;
        }
        turn.restart(text.length);
      }
      texts.push(text);
    }
    return texts.length === 0 || flush();
  };

  if (events.length > 0) {
    const ok = await sendEventsInChunks(events);
    if (!ok) {
      return {
        batchWrite: progress.batchWrite,
        acknowledgementWrite: "not-attempted",
        acknowledgementComplete: null,
      };
    }
  }

  // Drain any live events that queued while chunked replay yielded so they
  // flush in order before the subscribed acknowledgement in the same turn.
  if (options?.drainQueued) {
    for (;;) {
      const queued = options.drainQueued();
      if (queued.length === 0) {
        break;
      }
      const ok = await sendEventsInChunks(queued);
      if (!ok) {
        return {
          batchWrite: progress.batchWrite,
          acknowledgementWrite: "not-attempted",
          acknowledgementComplete: null,
        };
      }
    }
  }

  if (shouldContinue && !shouldContinue()) {
    return {
      batchWrite: progress.batchWrite,
      acknowledgementWrite: "not-attempted",
      acknowledgementComplete: null,
    };
  }

  const resolvedAck =
    typeof acknowledgement === "function" ? acknowledgement() : acknowledgement;
  // Bun buffers a queued batch in order. A dropped batch leaves a gap the
  // subscriber must refetch before treating the replay as complete.
  const complete = resolvedAck.complete && progress.batchWrite !== "dropped";
  const acknowledgementWrite = writeFrame(
    send,
    JSON.stringify({ ...resolvedAck, complete }),
  );
  return {
    batchWrite: progress.batchWrite,
    acknowledgementWrite,
    acknowledgementComplete: complete,
  };
}
