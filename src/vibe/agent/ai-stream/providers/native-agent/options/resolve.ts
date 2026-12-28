import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";

import { chatThreads } from "../../../../chat/db";
import { isUuid } from "../../../../chat/slugify";
import { agentEnv } from "../../../../env";
import { ApiProvider } from "../../../../models/models";
import { chatFavorites } from "../../../../skills/favorites/db";
import {
  resolveTurnSlot,
  type TurnSlotParams,
} from "../../../../skills/turn-slot";
import { type ChatModelId, getChatModelById } from "../../../models";
import { nativeWorkspaceRoot } from "../workspace";
import { getSupportedEffortsForModel } from "./capabilities";
import { type ResolvedNativeRunPolicy, resolveNativeRunPolicy } from "./policy";
import {
  mergeNativeRunOptions,
  nativeOptionCliSchema,
  type NativeRunOptions,
} from "./schema";

/**
 * Folder, access and effort of one turn on the owner's own subscription. The
 * favorite gives the defaults, the chat remembers what it was started with, and
 * the run itself has the last word. Null: nobody chose anything, so the turn
 * keeps the scratch folder and its safe defaults.
 */
export async function resolveTurnNativePolicy(params: {
  model: ChatModelId;
  /** The turn, as the shared rule needs it to find its favorite. */
  slot: TurnSlotParams;
  isRelayed: boolean;
  runOptions: NativeRunOptions | undefined;
  locale: CountryLanguage;
}): Promise<
  ResponseType<{
    policy: ResolvedNativeRunPolicy;
    /** What the chat has to remember, when this run chose something. */
    threadOptions: NativeRunOptions | null;
  } | null>
> {
  const { user, threadId, isIncognito } = params.slot;
  const option = getChatModelById(params.model);
  const separator = option.providerModel.indexOf(":");
  const cli = nativeOptionCliSchema.safeParse(
    option.providerModel.slice(0, separator),
  ).data;
  if (
    option.apiProvider !== ApiProvider.NATIVE_AGENT ||
    !cli ||
    user.isPublic
  ) {
    return success(null);
  }
  const favorite = await resolveTurnSlot(params.slot);
  const [favorites, threads] = await Promise.all([
    favorite && isUuid(favorite.id)
      ? db
          .select({ options: chatFavorites.nativeOptions })
          .from(chatFavorites)
          .where(
            and(
              eq(chatFavorites.id, favorite.id),
              eq(chatFavorites.userId, user.id),
            ),
          )
      : [],
    threadId && !isIncognito
      ? db
          .select({ options: chatThreads.nativeOptions })
          .from(chatThreads)
          .where(
            and(eq(chatThreads.id, threadId), eq(chatThreads.userId, user.id)),
          )
      : [],
  ]);
  const threadOptions = mergeNativeRunOptions(
    threads[0]?.options ?? undefined,
    params.runOptions,
  );
  const { effort, ...options } = mergeNativeRunOptions(
    favorites[0]?.options ?? undefined,
    threadOptions,
  );
  if (!effort && Object.keys(options).length === 0) {
    return success(null);
  }
  const baseModel = option.providerModel.slice(separator + 1);
  // An effort chosen for another model does not stop this one.
  const usesEffort =
    effort &&
    (params.runOptions?.effort !== undefined ||
      getSupportedEffortsForModel(cli, baseModel).includes(effort));
  const policy = resolveNativeRunPolicy({
    cli,
    baseModel,
    modelDisplayName: option.name,
    auth: {
      user,
      isIncognito,
      relayReceiver: params.isRelayed,
    },
    workspaceRoot: nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
    // The admin names the folder. Credential and system folders stay refused.
    allowedRepoRoots: options.cwd ? [options.cwd] : undefined,
    requireGitRepo: false,
    runOptions: {
      ...options,
      ...(usesEffort && { effort }),
      ...(options.sandbox === "danger-full-access" && { network: "on" }),
    },
    locale: params.locale,
  });
  return policy.success
    ? success({
        policy: policy.data,
        threadOptions: params.runOptions ? threadOptions : null,
      })
    : policy;
}
