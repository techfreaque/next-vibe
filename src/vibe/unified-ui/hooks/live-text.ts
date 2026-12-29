/**
 * Text that grows by deltas, joined with server reads by position.
 *
 * A running answer reaches the page two ways: as deltas over the realtime
 * channel, and as a stored row whenever the thread is read (page load, wake
 * after a long sleep, a hub that restarted). The row lags the deltas by up to
 * one write interval, so a page that just appends shows text with a hole, or
 * text twice, until the message ends. Each delta therefore names the position
 * it starts at. This class remembers the deltas a page received and says what
 * the text is once a row and the deltas meet.
 */

import { StreamErrorType } from "../../agent/ai-stream/repository/run-state/constants";
import type { WidgetData } from "../../core/utils/json";

/**
 * How often a running answer's text is stored at least. A page that lacks text
 * between its row and its deltas finds it in the next stored version.
 */
export const LIVE_TEXT_WRITE_INTERVAL_MS = 1_000;

/** Deltas received without a gap: `text` starts at position `start`. */
interface LiveRun {
  readonly start: number;
  readonly text: string;
  /** Characters missing inside `text` after a hole was accepted. */
  readonly missing: number;
}

type DataRecord = Record<string, WidgetData>;

function isRecord(value: WidgetData): value is DataRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

/** Position a delta event says its text starts at. Older servers send none. */
export function deltaOffset(payload: WidgetData): number | undefined {
  const offset = isRecord(payload) ? payload["offset"] : undefined;
  return typeof offset === "number" ? offset : undefined;
}

/** The read found nothing being written: its text is final. */
export function snapshotIsSettled(data: WidgetData): boolean {
  return isRecord(data) && data["streamingState"] === "idle";
}

/** The read found an answer being written: its text may still lag. */
export function snapshotIsRunning(data: WidgetData): boolean {
  const state = isRecord(data) ? data["streamingState"] : undefined;
  return typeof state === "string" && state !== "idle";
}

function messageRecords(data: WidgetData): DataRecord[] {
  const messages = isRecord(data) ? data["messages"] : undefined;
  return Array.isArray(messages) ? messages.filter(isRecord) : [];
}

export class LiveTextRuns {
  private readonly runs = new Map<string, LiveRun>();

  /** Messages of `data` whose text ends before the deltas received for them. */
  gaps(data: WidgetData): string[] {
    return messageRecords(data).flatMap((message) => {
      const id = message["id"];
      return typeof id === "string" &&
        this.join(id, message["content"]) === null
        ? [id]
        : [];
    });
  }

  /** Take in one delta. `applyTo` then shows it where it belongs. */
  receive(partial: WidgetData, offset: number): void {
    const [message] = messageRecords(partial);
    const id = message?.["id"];
    const delta = message?.["content"];
    if (typeof id !== "string" || typeof delta !== "string") {
      return;
    }
    const run = this.runs.get(id);
    const end = run ? run.start + run.text.length + run.missing : 0;
    if (!run || offset > end || offset < run.start) {
      this.runs.set(id, { start: offset, text: delta, missing: 0 });
    } else if (offset + delta.length > end) {
      this.runs.set(id, { ...run, text: run.text + delta.slice(end - offset) });
    }
  }

  /** An event that sets a message's whole text replaces what deltas told. */
  settle(partial: WidgetData): void {
    for (const message of messageRecords(partial)) {
      const id = message["id"];
      if (typeof id === "string" && typeof message["content"] === "string") {
        this.runs.delete(id);
      }
    }
  }

  /** Final reads replace deltas unless the writer died before its last checkpoint. */
  settleSnapshot(data: WidgetData): void {
    if (!snapshotIsSettled(data) || this.runs.size === 0) {
      return;
    }
    const rows = messageRecords(data);
    const byId = new Map(rows.map((row) => [row["id"], row]));
    const retained = new Set<string>();
    for (const row of rows) {
      if (row["errorType"] !== StreamErrorType.STREAM_OWNER_LOST) {
        continue;
      }
      let parentId = row["parentId"];
      while (typeof parentId === "string" && !retained.has(parentId)) {
        const parent = byId.get(parentId);
        if (!parent || parent["role"] === "user") {
          break;
        }
        retained.add(parentId);
        parentId = parent["parentId"];
      }
    }
    for (const id of this.runs.keys()) {
      if (!retained.has(id)) {
        this.runs.delete(id);
      }
    }
  }

  /**
   * `data` with every message's text completed by its deltas. A message whose
   * stored text ends before its deltas keeps that text (see gaps), unless
   * `closeGaps` accepts the hole.
   */
  applyTo(data: WidgetData, closeGaps = false): WidgetData {
    if (this.runs.size === 0 || !isRecord(data)) {
      return data;
    }
    const messages = data["messages"];
    if (!Array.isArray(messages)) {
      return data;
    }
    let changed = false;
    const next = messages.map((message) => {
      const id = isRecord(message) ? message["id"] : undefined;
      if (!isRecord(message) || typeof id !== "string") {
        return message;
      }
      const run = this.runs.get(id);
      if (!run) {
        return message;
      }
      const stored = message["content"];
      const held = typeof stored === "string" ? stored : "";
      const whole = this.join(id, stored);
      if (whole === null && !closeGaps) {
        return message;
      }
      const joined = whole ?? held + run.text;
      this.runs.set(id, {
        start: 0,
        text: joined,
        missing:
          whole === null
            ? run.start - held.length
            : whole === held && held !== run.text
              ? 0
              : run.missing,
      });
      if (joined === stored) {
        return message;
      }
      changed = true;
      return { ...message, content: joined };
    });
    return changed ? { ...data, messages: next } : data;
  }

  /** The whole text, or null when some of it is in neither row nor deltas. */
  private join(id: string, stored: WidgetData): string | null {
    const held = typeof stored === "string" ? stored : "";
    const run = this.runs.get(id);
    if (!run) {
      return held;
    }
    if (held.length < run.start) {
      return null;
    }
    // The row can be ahead of the deltas: they travel separately. And it holds
    // the part a page once had to leave out.
    return held.startsWith(run.text, run.start) ||
      (run.missing > 0 && held.length >= run.text.length + run.missing)
      ? held
      : held.slice(0, run.start) + run.text;
  }
}
