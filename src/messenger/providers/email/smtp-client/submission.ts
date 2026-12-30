/** Submission evidence from one SMTP attempt to one envelope recipient. */
export type SmtpSubmission =
  | { kind: "accepted"; phase: "smtp"; response: string; messageId: string }
  | {
      kind: "definite";
      phase: "pre-submit" | "smtp";
      retryable: boolean;
      retryAfterMs?: number;
      command?: string;
      status?: number;
      response?: string;
    }
  | { kind: "unknown"; phase: "smtp"; command?: string };

function finalReplyCode(response: string): string | undefined {
  return /^(\d{3})(?: |$)/u.exec(finalReplyLine(response))?.[1];
}

function finalReplyLine(response: string): string {
  return response.trimEnd().split(/\r?\n/u).at(-1) ?? "";
}

export function relayQueueIdFromAcceptance(
  response: string,
): string | undefined {
  return /^250 (?:2\.0\.0 )?ok: queued as ([a-z0-9]{5,32})$/iu.exec(
    finalReplyLine(response),
  )?.[1];
}

export function smtpTimeoutType(error: Error): string | undefined {
  if (
    !("code" in error) ||
    error.code !== "ETIMEDOUT" ||
    !("timeoutType" in error)
  ) {
    return undefined;
  }
  switch (error.timeoutType) {
    case "CONNECT_TIMEOUT":
    case "GREETING_TIMEOUT":
    case "UPGRADE_TIMEOUT":
    case "SOCKET_TIMEOUT":
      return error.timeoutType;
    default:
      return undefined;
  }
}

export function classifySmtpSubmissionError(error: Error): SmtpSubmission {
  const command =
    "command" in error && typeof error.command === "string"
      ? error.command
      : undefined;
  const status =
    "responseCode" in error && typeof error.responseCode === "number"
      ? error.responseCode
      : undefined;
  const response =
    "response" in error && typeof error.response === "string"
      ? error.response
      : undefined;

  const timeoutType = smtpTimeoutType(error);
  // Nodemailer's connection, greeting and STARTTLS timers end before submission.
  if (
    command === "CONN" &&
    (timeoutType === "CONNECT_TIMEOUT" ||
      timeoutType === "GREETING_TIMEOUT" ||
      timeoutType === "UPGRADE_TIMEOUT")
  ) {
    return { kind: "definite", phase: "pre-submit", retryable: true, command };
  }

  // A disconnected submission can have lost the server's final reply.
  if (
    status !== undefined &&
    /^[45]\d{2}$/u.test(String(status)) &&
    response &&
    finalReplyCode(response) === String(status) &&
    "code" in error &&
    error.code !== "ECONNECTION" &&
    error.code !== "ESOCKET" &&
    error.code !== "ETIMEDOUT" &&
    command &&
    /^(?:EHLO|HELO|STARTTLS|AUTH(?: [\w-]+)?|MAIL FROM|RCPT TO|DATA)$/u.test(
      command,
    )
  ) {
    return {
      kind: "definite",
      phase: "smtp",
      retryable: status < 500,
      command,
      status,
      response: response.slice(0, 1000),
    };
  }
  return { kind: "unknown", phase: "smtp", ...(command && { command }) };
}

export function observeSmtpAcceptance(
  recipient: string,
  accepted: readonly string[],
  response: string,
  messageId: string,
): SmtpSubmission {
  return /^2\d{2}$/u.test(finalReplyCode(response) ?? "") &&
    accepted.some((address) => address.trim().toLowerCase() === recipient)
    ? {
        kind: "accepted",
        phase: "smtp",
        response: response.slice(0, 1000),
        messageId,
      }
    : { kind: "unknown", phase: "smtp" };
}
