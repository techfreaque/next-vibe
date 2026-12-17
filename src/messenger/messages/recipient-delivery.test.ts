import { expect, test } from "bun:test";

import { isSmtpRecipientFailure } from "./recipient-delivery";

test.each([
  [550, "RCPT TO", "550 5.1.1 Mailbox unavailable", true],
  [550, "RCPT TO", "550 recipient address rejected: User unknown", true],
  [452, "DATA", "452 4.2.2 Mailbox full", true],
  [550, "RCPT TO", "550 5.7.1 sender refused: mailbox full", false],
  [550, "RCPT TO", "550 Relay access denied", false],
  [503, "RCPT TO", "503 Bad sequence of commands", false],
  [552, "RCPT TO", "552 5.2.3 Message exceeds maximum size", false],
  [550, "MAIL FROM", "550 5.1.1 Sender address rejected", false],
] satisfies [number, string, string, boolean][])(
  "SMTP status %s at %s (%s) only suppresses proven recipient failures",
  (responseCode, command, response, shouldSuppress) => {
    const error = Object.assign(new Error("SMTP command failed"), {
      responseCode,
      command,
      response,
    });
    expect(isSmtpRecipientFailure(error)).toBe(shouldSuppress);
  },
);
