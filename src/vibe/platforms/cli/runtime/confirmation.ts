/**
 * Operator consent for confirm-gated endpoints (`requiresConfirmation`) on the
 * CLI.
 *
 * The confirmation gate in execute-tool is a chat mechanism: the AI parks the
 * call and the user approves it in the confirmation UI. A CLI operator has no
 * such UI. Locally the CLI runs headless and the gate never fires (the person
 * typing the command is the consent). On a REMOTE instance the peer cannot
 * know that: the call needs the operator's explicit consent, given with
 * `--yes` or answered at a TTY prompt, and carried across the wire as the
 * caller's confirmation (REMOTE_TOOL_CONFIRMED_HEADER). Without it the peer
 * parks the call as `waiting_for_confirmation` and nothing runs.
 *
 * In-app AI callers never come through here: their approval stays the
 * confirmation UI (tool-confirmation-handler).
 */

import { createInterface } from "node:readline/promises";

import type { WidgetData } from "../../../core/utils/json";

export type CliConfirmationDecision =
  /** Nothing to confirm: run as usual. */
  | "proceed"
  /** The operator gave consent: run and carry the confirmation along. */
  | "confirmed"
  /** Consent is needed and missing: ask at a TTY, otherwise refuse. */
  | "ask";

export function decideCliConfirmation(params: {
  requiresConfirmation: boolean;
  isRemote: boolean;
  yes: boolean;
}): CliConfirmationDecision {
  if (params.yes) {
    return "confirmed";
  }
  if (params.requiresConfirmation && params.isRemote) {
    return "ask";
  }
  return "proceed";
}

/**
 * A prompt is only possible when a person sits at both ends of the terminal
 * and the output is not machine-read JSON.
 */
export function canPromptForConfirmation(params: {
  stdinIsTty: boolean;
  stderrIsTty: boolean;
  output: "json" | "pretty" | undefined;
}): boolean {
  return params.stdinIsTty && params.stderrIsTty && params.output !== "json";
}

/** Ask "[y/N]" on stderr; anything but y/yes declines. */
export async function promptForConfirmation(
  question: string,
): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try {
    const answer = await rl.question(question);
    return /^\s*y(es)?\s*$/i.test(answer);
  } finally {
    rl.close();
  }
}

/**
 * The peer's placeholder for a parked call. Seen when the target has no local
 * definition (remote-only tool) so the pre-check could not ask first.
 */
export function isWaitingForConfirmation(data: WidgetData): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    !Array.isArray(data) &&
    !(data instanceof Date) &&
    "status" in data &&
    data.status === "waiting_for_confirmation"
  );
}
