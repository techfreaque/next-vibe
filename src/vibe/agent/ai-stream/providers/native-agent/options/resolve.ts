import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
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
} from "../../../../skills/resolve/turn-slot";
import {
  type ChatModelId,
  type ChatModelOption,
  getChatModelById,
} from "../../../models";
import {
  effortsOf,
  type ReasoningEffort,
} from "../../../repository/reasoning-effort";
import { scopedTranslation as streamTranslation } from "../../../stream/i18n";
import { nativeWorkspaceRoot } from "../workspace";
import { getSupportedEffortsForModel } from "./capabilities";
import { type ResolvedNativeRunPolicy, resolveNativeRunPolicy } from "./policy";
import {
  mergeNativeRunOptions,
  nativeOptionCliSchema,
  type NativeRunOptions,
  type ProjectFolder,
} from "./schema";

/** What a turn was asked to run with, for whichever model it uses. */
export interface TurnRunOptions {
  /** Own subscriptions only: folder, access and effort of the CLI. */
  policy?: ResolvedNativeRunPolicy;
  /** Models paid with credits: the effort sent with every request. */
  effort?: ReasoningEffort;
  /** Models paid with credits: the folder its tools keep to. */
  folder?: ProjectFolder;
  /** What the chat has to remember, when this run chose something. */
  threadOptions: NativeRunOptions | null;
}

interface TurnRunParams {
  model: ChatModelId;
  /** The turn, as the shared rule needs it to find its favorite. */
  slot: TurnSlotParams;
  isRelayed: boolean;
  runOptions: NativeRunOptions | undefined;
  locale: CountryLanguage;
}

async function savedThreadOptions({
  user,
  threadId,
  isIncognito,
}: TurnSlotParams): Promise<NativeRunOptions | undefined> {
  if (user.isPublic || !threadId || isIncognito) {
    return undefined;
  }
  const [thread] = await db
    .select({ options: chatThreads.nativeOptions })
    .from(chatThreads)
    .where(and(eq(chatThreads.id, threadId), eq(chatThreads.userId, user.id)));
  return thread?.options ?? undefined;
}

/**
 * A model paid with credits has no folder of its own, and an effort only where
 * its provider reads one. What the run asks for and the model lacks is refused;
 * what the chat remembers from another model is left out.
 */
async function resolveCreditRun(
  option: ChatModelOption,
  { slot, runOptions, locale }: TurnRunParams,
): Promise<ResponseType<TurnRunOptions | null>> {
  const { t } = streamTranslation.scopedT(locale);
  const refuse = (
    message: ReturnType<typeof t>,
  ): ResponseType<TurnRunOptions | null> =>
    fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
  if (runOptions?.cwd || runOptions?.sandbox) {
    return refuse(
      t("headless.errors.folderNeedsSubscription", { model: option.name }),
    );
  }
  const efforts = effortsOf(option);
  const asked = runOptions?.effort;
  if (asked && !efforts.some((effort) => effort === asked)) {
    return refuse(
      efforts.length > 0
        ? t("headless.errors.effortUnsupported", {
            model: option.name,
            effort: asked,
            efforts: efforts.join(", "),
          })
        : t("headless.errors.noEffort", { model: option.name }),
    );
  }
  // Only runs carry an effort. A person's own message is spared the lookup.
  const threadOptions = slot.interactive
    ? runOptions
    : mergeNativeRunOptions(await savedThreadOptions(slot), runOptions);
  const effort = efforts.find((value) => value === threadOptions?.effort);
  return success(
    effort
      ? { effort, threadOptions: runOptions ? (threadOptions ?? null) : null }
      : null,
  );
}

/**
 * Folder, access and effort of one turn. The favorite gives the defaults, the
 * chat remembers what it was started with, and the run itself has the last
 * word. Null: nobody chose anything, so the turn keeps its safe defaults.
 */
export async function resolveTurnRunOptions(
  params: TurnRunParams,
): Promise<ResponseType<TurnRunOptions | null>> {
  const { user, isIncognito } = params.slot;
  const option = getChatModelById(params.model);
  const separator = option.providerModel.indexOf(":");
  const cli = nativeOptionCliSchema.safeParse(
    option.providerModel.slice(0, separator),
  ).data;
  if (option.apiProvider !== ApiProvider.NATIVE_AGENT || !cli) {
    return resolveCreditRun(option, params);
  }
  if (user.isPublic) {
    return success(null);
  }
  const favorite = await resolveTurnSlot(params.slot);
  const [favorites, saved] = await Promise.all([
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
    savedThreadOptions(params.slot),
  ]);
  const threadOptions = mergeNativeRunOptions(saved, params.runOptions);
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
