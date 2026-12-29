export const EXECUTE_TOOL_ALIAS = "execute-tool" as const;

/** Calling instance hint on the authenticated inline HTTP transport. */
export const REMOTE_ORIGIN_INSTANCE_HEADER = "x-vibe-origin-instance";

/**
 * Set on the authenticated inline HTTP transport when the CALLER already
 * cleared the target's requiresConfirmation gate on its own side: a user
 * approved the AI tool call (confirmed re-execution) or an operator passed
 * `--yes` on the CLI. The peer has no confirmation UI for an HTTP call, so
 * without it every gated tool parked as waiting_for_confirmation there.
 * Grants nothing beyond the bearer's own reach: the same token can call the
 * target endpoint directly, which has no confirmation gate.
 */
export const REMOTE_TOOL_CONFIRMED_HEADER = "x-vibe-tool-confirmed";

/**
 * What the user in the caller's chat said about the files of this call, for a
 * peer that has the files but not the chat: "named", "room" or "none" (see
 * ToolExecutionContext.callerFileWord). Only ever holds a call up; without it
 * the call is a person's or an older release's and goes through.
 */
export const REMOTE_FILE_WORD_HEADER = "x-vibe-file-word";

/**
 * Controls how the stream and thread behave after a tool call.
 * All values are mutually exclusive. See ai-stream/spec.md for full details.
 */
export const CallbackMode = {
  /** (default) Execute inline, result returned to AI, loop continues. Remote: same via /report. */
  WAIT: "wait",
  /** Fire and forget. AI gets { taskId, hint } only. Result in task history, never injected into thread. Use await-task to upgrade to wakeUp. */
  DETACH: "detach",
  /** Like detach but always revives AI with result. Stream continues; resume-stream intercepts live loop or revives dead one. Args suppressed from AI context on revival. */
  WAKE_UP: "wakeUp",
  /** Execute inline, loop stops after this batch: the model gets no step to read the result or write. Remote: result backfilled, no AI continuation. */
  END_LOOP: "endLoop",
  /** Human sign-off required before this tool runs. Other parallel tools execute. Loop stops after batch. AI can opt in; tool settings can force it. */
  APPROVE: "approve",
} as const;

export type CallbackModeValue =
  (typeof CallbackMode)[keyof typeof CallbackMode];

/** DB-safe tuple for text() enum constraint */
export const CallbackModeDB = [
  CallbackMode.WAIT,
  CallbackMode.DETACH,
  CallbackMode.WAKE_UP,
  CallbackMode.END_LOOP,
  CallbackMode.APPROVE,
] as const;

const CALLBACK_MODE_TEXT: Record<CallbackModeValue, string> = {
  [CallbackMode.WAIT]: "'wait' - wait synchronously for the result.",
  [CallbackMode.DETACH]:
    "'detach' - fire-and-forget, returns {taskId}, use await-task later.",
  [CallbackMode.WAKE_UP]:
    "'wakeUp' - fire-and-forget, result auto-injected when ready, do NOT call await-task.",
  [CallbackMode.END_LOOP]:
    "'endLoop' - ends your turn with this call: you never see the result and cannot write anything after it.",
  [CallbackMode.APPROVE]:
    "'approve' - requires user confirmation before executing.",
};

/** The one text about callbackMode, for the modes a caller may use. */
export function describeCallbackModes(
  modes: readonly CallbackModeValue[],
): string {
  const hasAsyncModes =
    modes.includes(CallbackMode.DETACH) || modes.includes(CallbackMode.WAKE_UP);
  return `OMIT for normal tool calls - result is returned synchronously, loop continues. ${hasAsyncModes ? "Only set when you need async:" : "Optional control modes (async modes are unavailable in this conversation):"} ${modes.map((mode) => CALLBACK_MODE_TEXT[mode]).join(" ")}`;
}

/**
 * Dispatch hint texts — the AI-facing steering strings returned with async
 * dispatch results. ONE definition per hint: local and remote dispatches must
 * steer the model identically (same mode = same hint on every transport).
 *
 * The wakeUp hint is the dispatch's only per-turn steer against a re-call: the
 * tool stays available for the rest of the turn, and a tool-primed model
 * (notably a relay receiver whose system prompt carries the execute-tool
 * tool-catalog) will otherwise re-dispatch it in a loop. Be explicit —
 * acknowledge the taskId and STOP; the result arrives via the automatic
 * wake-up revival.
 */
export const DISPATCH_HINTS = {
  /** DETACH: fire-and-forget; result retrievable via await-task. */
  detach:
    'Task detached. To fetch the result, call await-task with taskId="<the taskId returned above>".',
  /** WAKE_UP: result injected automatically; model must acknowledge and stop. */
  wakeUp:
    "Dispatched — taskId returned. The result will be injected automatically when ready and will wake up this thread. No need to call await-task.",
  /** Remote WAIT that timed out inline and auto-upgraded to wakeUp semantics. */
  waitUpgradedToWakeUp:
    "Tool is taking longer than expected. The result will be injected automatically when ready and will wake up this thread. No need to call await-task.",
} as const;
