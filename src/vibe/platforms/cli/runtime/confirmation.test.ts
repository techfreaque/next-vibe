import { describe, expect, it } from "bun:test";

import {
  canPromptForConfirmation,
  decideCliConfirmation,
  isWaitingForConfirmation,
} from "./confirmation";

describe("decideCliConfirmation", () => {
  it("asks before a confirm-gated endpoint runs on a remote instance", () => {
    expect(
      decideCliConfirmation({
        requiresConfirmation: true,
        isRemote: true,
        yes: false,
      }),
    ).toBe("ask");
  });

  it("treats --yes as the operator's consent", () => {
    expect(
      decideCliConfirmation({
        requiresConfirmation: true,
        isRemote: true,
        yes: true,
      }),
    ).toBe("confirmed");
  });

  it("runs local and ungated calls as before", () => {
    expect(
      decideCliConfirmation({
        requiresConfirmation: true,
        isRemote: false,
        yes: false,
      }),
    ).toBe("proceed");
    expect(
      decideCliConfirmation({
        requiresConfirmation: false,
        isRemote: true,
        yes: false,
      }),
    ).toBe("proceed");
  });
});

describe("canPromptForConfirmation", () => {
  it("prompts only at an interactive terminal with human-readable output", () => {
    expect(
      canPromptForConfirmation({
        stdinIsTty: true,
        stderrIsTty: true,
        output: "pretty",
      }),
    ).toBe(true);
    expect(
      canPromptForConfirmation({
        stdinIsTty: false,
        stderrIsTty: true,
        output: "pretty",
      }),
    ).toBe(false);
    expect(
      canPromptForConfirmation({
        stdinIsTty: true,
        stderrIsTty: true,
        output: "json",
      }),
    ).toBe(false);
  });
});

describe("isWaitingForConfirmation", () => {
  it("recognizes the peer's parked-call placeholder", () => {
    expect(
      isWaitingForConfirmation({
        status: "waiting_for_confirmation",
        toolName: "support-ticket-admin-reply",
      }),
    ).toBe(true);
    expect(isWaitingForConfirmation({ status: "sent" })).toBe(false);
    expect(isWaitingForConfirmation(null)).toBe(false);
  });
});
