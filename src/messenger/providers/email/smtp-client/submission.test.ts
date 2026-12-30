import { describe, expect, it } from "bun:test";

import { classifySmtpSubmissionError, observeSmtpAcceptance, smtpTimeoutType } from "./submission";

describe("single-recipient SMTP evidence", () => {
  it.each([
    [451, "RCPT TO", "EENVELOPE", true],
    [450, "DATA", "EMESSAGE", true],
    [554, "DATA", "EMESSAGE", false],
  ])("retains a complete %s rejection at %s", (status, command, code, retryable) => {
    const response = `${status} Mail fixture refused`;
    const error = Object.assign(new Error(response), { responseCode: status, response, command, code });
    expect(classifySmtpSubmissionError(error)).toEqual({
      kind: "definite", phase: "smtp", retryable, command, status, response,
    });
  });

  it.each(["ECONNECTION", "ESOCKET", "ETIMEDOUT"])("holds a %s even with SMTP reply fragments", (code) => {
    const error = Object.assign(new Error("Fixture transport interrupted"), {
      response: "451 Incomplete reply", responseCode: 451, command: "DATA", code,
    });
    expect(classifySmtpSubmissionError(error).kind).toBe("unknown");
  });

  it.each(["CONNECT_TIMEOUT", "GREETING_TIMEOUT", "UPGRADE_TIMEOUT"])("allows retry after %s before submission", (timeoutType) => {
    const error = Object.assign(new Error("SMTP setup timed out"), {
      code: "ETIMEDOUT",
      command: "CONN",
      timeoutType,
    });
    expect(classifySmtpSubmissionError(error)).toEqual({
      kind: "definite",
      phase: "pre-submit",
      retryable: true,
      command: "CONN",
    });
    expect(smtpTimeoutType(error)).toBe(timeoutType);
  });

  it.each(["SOCKET_TIMEOUT", "UNRECOGNIZED_TIMEOUT", undefined])("holds ambiguous timeouts (%s)", (timeoutType) => {
    const error = Object.assign(new Error("SMTP timed out"), {
      code: "ETIMEDOUT",
      command: "CONN",
      timeoutType,
    });
    expect(
      classifySmtpSubmissionError(error),
    ).toEqual({ kind: "unknown", phase: "smtp", command: "CONN" });
    expect(smtpTimeoutType(error)).toBe(timeoutType === "SOCKET_TIMEOUT" ? timeoutType : undefined);
  });

  it("requires the terminating line of a multiline reply", () => {
    const failure = (response: string) => classifySmtpSubmissionError(Object.assign(
      new Error("SMTP fixture refused"),
      { response, responseCode: 451, command: "DATA", code: "EMESSAGE" },
    ));
    expect(failure("451-First line\n451 Try again").kind).toBe("definite");
    expect(failure("451-No final line").kind).toBe("unknown");
  });

  it("requires a positive relay response and the intended accepted recipient", () => {
    const recipient = "fixture@example.com";
    const messageId = "<fixture@example.com>";
    expect(observeSmtpAcceptance(recipient, ["FIXTURE@example.com"], "250 accepted", messageId)).toMatchObject({
      kind: "accepted", messageId: messageId,
    });
    expect(observeSmtpAcceptance(recipient, ["other@example.com"], "250 accepted", messageId).kind).toBe("unknown");
    expect(observeSmtpAcceptance(recipient, [recipient], "", messageId).kind).toBe("unknown");
  });
});
