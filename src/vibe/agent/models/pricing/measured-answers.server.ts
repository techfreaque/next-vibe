/**
 * What this server measured last. Only the server reads it: a page gets its
 * copy in `AgentEnvAvailability.measuredAnswers` and prices everything with
 * that, so a new measurement never splits a page from its own HTML.
 */
import "server-only";

import type { MeasuredAnswers } from "./answer-price";

declare global {
  var __vibeMeasuredAnswers: { current: MeasuredAnswers | null } | undefined;
}

// Next.js evaluates this module once per bundle graph.
const measured = (globalThis.__vibeMeasuredAnswers ??= { current: null });

export function setMeasuredAnswers(answers: MeasuredAnswers | null): void {
  measured.current = answers;
}

export function getMeasuredAnswers(): MeasuredAnswers | null {
  return measured.current;
}
