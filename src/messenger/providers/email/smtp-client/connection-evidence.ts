import { AsyncLocalStorage } from "node:async_hooks";

import type { LogEntry, Logger } from "nodemailer/lib/shared";

import { smtpTimeoutType } from "./submission";

interface SmtpAttempt {
  startedAt: number;
  connectedAt?: number;
  localPort?: number;
}

interface GreetingTiming {
  smtpAttemptToConnectMs: number;
  smtpGreetingWaitMs: number;
  smtpLocalPort: number;
}

const attempts = new AsyncLocalStorage<SmtpAttempt>();
const greetingTimings = new WeakMap<Error, GreetingTiming>();

export function withSmtpConnectionEvidence<T>(operation: () => T): T {
  return attempts.run({ startedAt: performance.now() }, operation);
}

function recordGreetingTimeout(entry?: LogEntry | string): void {
  if (!entry || typeof entry === "string" || !(entry.err instanceof Error)) {
    return;
  }
  const error = entry.err;
  const attempt = attempts.getStore();
  if (
    smtpTimeoutType(error) !== "GREETING_TIMEOUT" ||
    attempt?.connectedAt === undefined ||
    attempt.localPort === undefined
  ) {
    return;
  }
  greetingTimings.set(error, {
    smtpAttemptToConnectMs: Math.round(attempt.connectedAt - attempt.startedAt),
    smtpGreetingWaitMs: Math.round(performance.now() - attempt.connectedAt),
    smtpLocalPort: attempt.localPort,
  });
}

function ignoreSmtpLog(): undefined {
  return undefined;
}

// Keep only the socket timing and port needed to find this session at the relay.
export const smtpConnectionLogger: Logger = {
  trace: ignoreSmtpLog,
  debug: ignoreSmtpLog,
  info(entry?: LogEntry | string): void {
    const attempt = attempts.getStore();
    if (
      attempt &&
      typeof entry !== "string" &&
      entry?.tnx === "network" &&
      typeof entry.localPort === "number"
    ) {
      attempt.connectedAt = performance.now();
      attempt.localPort = entry.localPort;
    }
  },
  warn: recordGreetingTimeout,
  error: recordGreetingTimeout,
  fatal: ignoreSmtpLog,
};

export function smtpTimeoutEvidence(error: Error | null): {
  occurrenceEvidence?: { smtpTimeoutType: string } & Partial<GreetingTiming>;
} {
  if (!error) {
    return {};
  }
  const timeoutType = smtpTimeoutType(error);
  return timeoutType
    ? {
        occurrenceEvidence: {
          smtpTimeoutType: timeoutType,
          ...greetingTimings.get(error),
        },
      }
    : {};
}
