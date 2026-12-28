import "server-only";

import { setTimeout } from "node:timers/promises";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { isCliPlatform, type Platform } from "next-vibe/platforms/platforms";

import { readJournal } from "../../ai-stream/providers/native-agent/runtime/journal";
import { stateDir } from "../../ai-stream/providers/native-agent/runtime/paths";
import type { CodingAgentT } from "../i18n";
import type { FollowRequest, FollowResponse } from "./definition";
import type { AgentEvent } from "./schema";

function writeLine(value: AgentEvent | { cursor: number }): Promise<boolean> {
  return new Promise((resolve) => {
    process.stdout.write(`${JSON.stringify(value)}\n`, (error) =>
      resolve(!error),
    );
  });
}

async function stream(
  dir: string,
  data: FollowRequest,
  signal: AbortSignal,
): Promise<ResponseType<FollowResponse>> {
  let cursor = data.since ?? readJournal(dir, undefined).nextCursor;
  const output = new AbortController();
  const disconnect = (): void => {
    output.abort();
  };
  const running = combineAbortSignals([signal, output.signal]);
  process.stdout.on("error", disconnect);
  try {
    await writeLine({ cursor });
    while (!running.aborted) {
      const page = readJournal(dir, cursor, data.name);
      for (const event of page.events) {
        if (running.aborted || !(await writeLine(event))) {
          return success({ events: [], nextCursor: cursor, hasMore: true });
        }
        cursor = event.cursor;
      }
      if (page.nextCursor > cursor) {
        if (!(await writeLine({ cursor: page.nextCursor }))) {
          break;
        }
        cursor = page.nextCursor;
      }
      if (!page.hasMore) {
        await setTimeout(250, undefined, { signal: running }).catch(
          () => undefined,
        );
      }
    }
    return success({ events: [], nextCursor: cursor, hasMore: false });
  } finally {
    process.stdout.off("error", disconnect);
  }
}

export async function followCodingAgents(
  data: FollowRequest,
  platform: Platform,
  signal: AbortSignal,
  t: CodingAgentT,
): Promise<ResponseType<FollowResponse>> {
  if (data.all && data.name) {
    return fail({
      message: t("codingAgent.follow.invalidFilter"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  try {
    const dir = stateDir();
    return isCliPlatform(platform) && !data.poll
      ? await stream(dir, data, signal)
      : success(readJournal(dir, data.since ?? 0, data.name));
  } catch {
    return fail({
      message: t("codingAgent.follow.readFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
