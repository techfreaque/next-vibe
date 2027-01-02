import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";

export const AI_RUN_ALIAS = "ai-run" as const;
export const AI_RUN_ALIASES: readonly string[] = [
  AI_RUN_ALIAS,
  "run-ai",
  "agent-run",
  "subagent-run",
  "coding-agent",
];
export const AGENT_SAY_ALIAS = "agent-say" as const;
export const AGENT_STOP_ALIAS = "agent-stop" as const;
export const AGENT_LIST_ALIAS = "agent-list" as const;
export const AGENT_FOLLOW_ALIAS = "agent-follow" as const;

/** A name for a run that can be addressed and continued later. */
export function isValidAgentName(name: string): boolean {
  return (
    /^[a-z0-9][a-z0-9_-]{0,39}$/i.test(name) &&
    !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(name)
  );
}

export function hasAiRunModelSource(input: {
  model?: string;
  skill?: string;
  favoriteId?: string;
  name?: string;
  provider?: string;
}): boolean {
  return Boolean(
    input.model ||
    input.provider ||
    input.skill?.trim() ||
    input.favoriteId?.trim() ||
    input.name?.trim(),
  );
}

export function mayUseNamedAiRunSession(
  isPublic: boolean,
  context?: ToolExecutionContext,
): boolean {
  return (
    !isPublic &&
    context?.rootFolderId !== DefaultFolderId.INCOGNITO &&
    // A saved session holds private history, and others read a public chat.
    context?.rootFolderId !== DefaultFolderId.PUBLIC &&
    !context?.remoteHttpDispatch &&
    !context?.remoteOriginInstanceId &&
    !context?.relayReceiver
  );
}
