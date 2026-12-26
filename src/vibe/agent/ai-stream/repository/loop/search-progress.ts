/**
 * Tell the model what a long research run costs. Every search or fetch step
 * resends the whole conversation, so each one costs more than the last. After
 * many lookups in a turn the next step's prompt says so. Lookups are counted,
 * never judged, and nothing is stopped: the model decides.
 */

import type { StepResult, ToolSet } from "ai";
import { WidgetDataSchema } from "next-vibe/core/utils/json";

import { truncatedCallTarget } from "./truncated-tool-calls";

/** Lookups of a turn before the first note. */
export const LOOKUPS_BEFORE_NOTE = 8;
/** Further lookups between two notes. */
export const LOOKUPS_BETWEEN_NOTES = 4;

const LOOKUP_TOOLS: ReadonlySet<string> = new Set([
  "web-search",
  "fetch-url-content",
  "fetch-url",
  "fetch",
]);

export class SearchProgressTracker {
  private lookups = 0;
  private lookupsAtLastNote = 0;

  /** A new user turn starts: earlier research no longer counts. */
  reset(): void {
    this.lookups = 0;
    this.lookupsAtLastNote = 0;
  }

  /** Count one finished step. Returns the turn's lookups when a note is due. */
  recordStep(step: Pick<StepResult<ToolSet>, "toolCalls">): number | null {
    const lookupsThisStep = step.toolCalls.filter((call) =>
      LOOKUP_TOOLS.has(
        truncatedCallTarget(
          call.toolName,
          WidgetDataSchema.safeParse(call.input).data,
        ),
      ),
    ).length;
    this.lookups += lookupsThisStep;
    if (
      lookupsThisStep === 0 ||
      this.lookups < LOOKUPS_BEFORE_NOTE ||
      this.lookups - this.lookupsAtLastNote < LOOKUPS_BETWEEN_NOTES
    ) {
      return null;
    }
    this.lookupsAtLastNote = this.lookups;
    return this.lookups;
  }
}

/** Model-facing note for the step after many lookups. */
export function searchProgressNote(lookups: number): string {
  return `You have made ${lookups} searches or fetches this turn, and every step resends the whole conversation, so each one costs more than the last. Answer the user now if you have what you need, and say plainly what is still unknown.`;
}
