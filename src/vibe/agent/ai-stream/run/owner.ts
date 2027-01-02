import "server-only";

import {
  isReadInPublic,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { confinedFolder } from "next-vibe/core/project-scope";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { closestNames } from "next-vibe/execute-tool/repository/closest-names";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { CLI_BYPASS_USER_ID } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import { getCliUser } from "next-vibe/platforms/cli/auth/cli-user";

import { mayUseNamedAiRunSession } from "./constants";
import type { AiStreamRunT } from "./i18n";
import { readAgentNames } from "./names/repository";
import type { AgentReach } from "./session";

export interface AgentOwner {
  user: JwtPrivatePayloadType;
  toolExecutionContext: ToolExecutionContext;
}

/**
 * The account whose agents a call means. A local MCP server calls with the
 * synthetic CLI identity, which owns no chats: it acts for the account the CLI
 * itself would use. An admin who calls from a connected instance works with the
 * agents of this one: chat, usage and quota are local, only the result goes back.
 */
export async function agentOwner(params: {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
}): Promise<AgentOwner | undefined> {
  const { user, logger, locale, toolExecutionContext: context } = params;
  if (user.isPublic) {
    return undefined;
  }
  const isRemote = Boolean(
    context.remoteHttpDispatch || context.remoteOriginInstanceId,
  );
  const toolExecutionContext: ToolExecutionContext =
    isRemote && user.roles.includes(UserPermissionRole.ADMIN)
      ? {
          ...context,
          remoteHttpDispatch: undefined,
          remoteOriginInstanceId: undefined,
          remoteConnectionId: undefined,
        }
      : context;
  if (!mayUseNamedAiRunSession(false, toolExecutionContext)) {
    return undefined;
  }
  if (user.id !== CLI_BYPASS_USER_ID || isRemote) {
    return { user, toolExecutionContext };
  }
  const owner = await getCliUser(logger, locale, true);
  if (!owner.success) {
    logger.warn("The account of a local agent call could not be resolved", {
      reason: owner.message,
    });
    return undefined;
  }
  return owner.data.isPublic
    ? undefined
    : { user: owner.data, toolExecutionContext };
}

export interface AgentVerbParams<Data> {
  data: Data;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  t: AiStreamRunT;
  toolExecutionContext: ToolExecutionContext;
}

/** What a call may address. Undefined: every agent of the account. */
export function agentReach(
  context: ToolExecutionContext,
): AgentReach | undefined {
  const folder = confinedFolder();
  return folder || isReadInPublic(context)
    ? { threadId: context.threadId, folder }
    : undefined;
}

/** Message, stop, list and follow act on the agents of one account. */
export async function asAgentOwner<T>(
  params: Omit<AgentVerbParams<never>, "data">,
  work: (
    owner: AgentOwner,
    reach: AgentReach | undefined,
  ) => Promise<ResponseType<T>>,
): Promise<ResponseType<T>> {
  const owner = await agentOwner(params);
  return owner
    ? work(owner, agentReach(params.toolExecutionContext))
    : fail({
        message: params.t("agent.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
}

/** A confined or public run asked for an agent it did not start. */
export function agentOutOfReach(
  t: AiStreamRunT,
  name: string,
  reach: AgentReach,
): ErrorResponseType {
  return fail({
    message: reach.folder
      ? t("agent.errors.outOfReach", { name, folder: reach.folder.path })
      : t("agent.errors.outOfPublicReach", { name }),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

/** A name counts only where its agent was started, so the answer says so. */
export async function noSuchAgent(
  t: AiStreamRunT,
  ownerId: string,
  name: string,
  reach: AgentReach | undefined,
): Promise<ErrorResponseType> {
  if (reach) {
    return agentOutOfReach(t, name, reach);
  }
  const similar = closestNames(name, await readAgentNames(ownerId));
  return fail({
    message:
      similar.length > 0
        ? t("agent.errors.missingSimilar", { name, names: similar.join(", ") })
        : t("agent.errors.missing", { name }),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}
