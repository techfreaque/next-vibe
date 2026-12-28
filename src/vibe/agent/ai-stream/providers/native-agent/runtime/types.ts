import type { ErrorResponseType } from "next-vibe/core/route/response.schema";

import type { NativeSandboxMode } from "../options/schema";

export type Sandbox = NativeSandboxMode;
export type RunStatus = "completed" | "interrupted" | "failed";

export interface RunResult {
  name: string;
  /** The provider conversation ID. Running the same name continues it. */
  threadId: string;
  status: RunStatus;
  /** The agent's final message. */
  message: string;
  error?: string | undefined;
}

export type AgentErrorCode =
  | "invalid"
  | "conflict"
  | "not_found"
  | "unavailable";

export class AgentError extends Error {
  readonly code: AgentErrorCode;
  readonly errorType?: ErrorResponseType["errorType"];
  constructor(
    code: AgentErrorCode,
    message: string,
    errorType?: ErrorResponseType["errorType"],
  ) {
    super(message);
    this.name = "AgentError";
    this.code = code;
    this.errorType = errorType;
  }
}
