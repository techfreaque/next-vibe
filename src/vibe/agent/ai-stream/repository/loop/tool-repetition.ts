/**
 * Detect a model that repeats the same tool call and keeps getting the same
 * result: no progress, only cost. Based on repetition, never on time.
 *
 * A call counts as a repeat when tool name, arguments and outcome match an
 * earlier call of the same turn. Failures are matched by kind, so elapsed
 * time and receipts do not make a failed retry look like progress. Polling a
 * status that changes is never a repeat. The second and third identical call get a note
 * in the next step's prompt; the fourth pauses the turn like the step limit
 * does (a model that polls an unchanged status a few times is not stopped).
 */

import { InvalidToolInputError, type StepResult, type ToolSet } from "ai";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
} from "next-vibe/agent/run-code/constants";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { z } from "zod";

import { truncatedCallTarget } from "./truncated-tool-calls";

/** Identical call + identical outcome this often: the next step is told. */
export const REPEATED_TOOL_CALL_WARN_AT = 2;
/** Identical call + identical outcome this often: the turn pauses. */
export const REPEATED_TOOL_CALL_STOP_AT = 4;

export interface RepeatedToolCall {
  /** The tool the model meant (execute-tool's target when wrapped). */
  toolName: string;
  count: number;
  failure?: string;
}

const toolOutcomeSchema = z.looseObject({
  errorType: z.object({ errorCode: z.number() }).optional(),
  statusCode: z.number().optional(),
  success: z.boolean().optional(),
  ok: z.boolean().optional(),
  isErrorResponse: z.boolean().optional(),
});

function failureReason(output: Jsonish): string | undefined {
  const parsed = toolOutcomeSchema.safeParse(output);
  if (!parsed.success) {
    return undefined;
  }
  const { data } = parsed;
  const nested = toolOutcomeSchema.safeParse(data.result).data;
  const status = nested?.statusCode ?? data.statusCode;
  if (status !== undefined && status >= 400 && status < 600) {
    return `HTTP ${status}`;
  }
  const code = data.errorType?.errorCode ?? nested?.errorType?.errorCode;
  if (code !== undefined) {
    return `tool error ${code}`;
  }
  return data.success === false ||
    nested?.success === false ||
    data.ok === false ||
    nested?.ok === false ||
    data.isErrorResponse ||
    nested?.isErrorResponse
    ? "the tool reported a failure"
    : undefined;
}

const successfulRunCodeSchema = z.looseObject({
  ok: z.literal(true),
  cpuSeconds: z.number().optional(),
  wallMs: z.number().optional(),
});

/** Sandbox timings vary even when the script produces the same result. */
function successfulOutcomeValue(toolName: string, output: Jsonish): string {
  if (toolName === RUN_CODE_ALIAS || toolName === RUN_CODE_KEBAB_ALIAS) {
    const envelope = toolOutcomeSchema.safeParse(output).data;
    const run = successfulRunCodeSchema.safeParse(envelope?.result ?? output);
    if (run.success) {
      const result = run.data;
      delete result.cpuSeconds;
      delete result.wallMs;
      return stableStringify(result);
    }
  }
  return stableStringify(output);
}

type Jsonish = Parameters<typeof JSON.stringify>[0];

/** Same value with object keys sorted at every level. */
function canonical(value: Jsonish): Jsonish {
  if (Array.isArray(value)) {
    return value.map(canonical);
  }
  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(([key, nested]) => [key, canonical(nested)]),
    );
  }
  return value;
}

/** JSON with object keys sorted, so key order never hides a repeat. */
function stableStringify(value: Jsonish): string {
  return JSON.stringify(canonical(value)) ?? "undefined";
}

/**
 * Count the tool calls of one finished step into `counts` (signature -> times
 * seen this turn). Returns the most repeated call of this step, or null when
 * none of its calls was seen before.
 */
export function recordStepToolCalls(
  counts: Map<string, number>,
  step: Pick<StepResult<ToolSet>, "toolCalls" | "content">,
): RepeatedToolCall | null {
  let worst: RepeatedToolCall | null = null;
  for (const call of step.toolCalls) {
    const outcome = step.content.find(
      (part) =>
        (part.type === "tool-result" || part.type === "tool-error") &&
        part.toolCallId === call.toolCallId,
    );
    if (outcome?.type !== "tool-result" && outcome?.type !== "tool-error") {
      continue;
    }
    const validationError = InvalidToolInputError.isInstance(call.error)
      ? call.error
      : null;
    const failure =
      outcome.type === "tool-result"
        ? failureReason(outcome.output)
        : validationError
          ? "the arguments failed validation and the tool did not run"
          : "the tool returned an execution error";
    const toolName = truncatedCallTarget(
      call.toolName,
      validationError?.toolInput ?? WidgetDataSchema.safeParse(call.input).data,
    );
    // Error envelopes can include a different elapsed time or receipt on each
    // attempt. Count the failure itself so those fields cannot hide repetition.
    const outcomeValue =
      outcome.type === "tool-result"
        ? failure === undefined
          ? successfulOutcomeValue(toolName, outcome.output)
          : `failure:${failure}`
        : `error:${outcome.error instanceof Error ? outcome.error.message : stableStringify(outcome.error)}`;
    const signature = `${call.toolName}\u0000${stableStringify(call.input)}\u0000${outcomeValue}`;
    const count = (counts.get(signature) ?? 0) + 1;
    counts.set(signature, count);
    if (count > 1 && (worst === null || count > worst.count)) {
      worst = {
        toolName,
        count,
        ...(failure && { failure }),
      };
    }
  }
  return worst;
}

/** Model-facing note for the step after a repeated call. */
export function repeatedToolCallNote(repeat: RepeatedToolCall): string {
  if (repeat.failure) {
    return `"${repeat.toolName}" failed ${repeat.count} times this turn with identical arguments (${repeat.failure}). Read the latest tool result for details. Stop retrying those arguments. Use the recovery suggested by the tool, or explain what blocked the task to the user.`;
  }
  return `You have now called "${repeat.toolName}" ${repeat.count} times this turn with identical arguments and got the identical result each time. Calling it again will not change anything. Use the result you already have, change the arguments, or answer the user now. Repeating it again pauses the turn.`;
}
