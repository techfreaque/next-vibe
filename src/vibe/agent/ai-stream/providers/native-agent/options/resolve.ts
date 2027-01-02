import "server-only";

import { and, eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { chatThreads } from "../../../../chat/db";
import { isUuid } from "../../../../chat/slugify";
import { isTurnStartedInPublic } from "../../../../chat/threads/started-in-public";
import { scopedTranslation as execTranslation } from "../../../../cortex/exec/i18n";
import { isLocalMachineOffered } from "../../../../cortex/mounts/machines";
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
import { nativeWorkspaceRoot } from "../paths";
import { getSupportedEffortsForModel } from "./capabilities";
import {
  type ResolvedNativeRunPolicy,
  resolveNativeRunPolicy,
  resolveProjectFolder,
} from "./policy";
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

/** The folder of a run, whichever kind of model it uses. */
export function projectFolderOf(
  options: TurnRunOptions | null,
): ProjectFolder | undefined {
  const { folder, policy } = options ?? {};
  return (
    folder ??
    (policy?.repository
      ? { path: policy.repository, sandbox: policy.sandbox }
      : undefined)
  );
}

interface TurnRunParams {
  model: ChatModelId;
  /** The turn, as the shared rule needs it to find its favorite. */
  slot: TurnSlotParams;
  isRelayed: boolean;
  /** Where the chat lies. Unset: no folder. */
  rootFolderId: DefaultFolderId | undefined;
  /** The chat that started this turn, unless a person did. */
  parentThreadId: string | null | undefined;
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

async function savedFavoriteOptions(
  slot: TurnSlotParams,
): Promise<NativeRunOptions | undefined> {
  const favorite = slot.user.isPublic ? undefined : await resolveTurnSlot(slot);
  if (!favorite || !isUuid(favorite.id) || slot.user.isPublic) {
    return undefined;
  }
  const [row] = await db
    .select({ options: chatFavorites.nativeOptions })
    .from(chatFavorites)
    .where(
      and(
        eq(chatFavorites.id, favorite.id),
        eq(chatFavorites.userId, slot.user.id),
      ),
    );
  return row?.options ?? undefined;
}

/** Chats of the admin alone, on this instance. */
const FOLDER_ROOTS: readonly (DefaultFolderId | undefined)[] = [
  DefaultFolderId.PRIVATE,
  DefaultFolderId.SHARED,
  DefaultFolderId.BACKGROUND,
];

/** Not in a public chat, nor in a helper that one started. */
async function mayHaveFolder({
  slot,
  rootFolderId,
  parentThreadId,
  isRelayed,
}: TurnRunParams): Promise<boolean> {
  return (
    !slot.user.isPublic &&
    slot.user.roles.includes(UserPermissionRole.ADMIN) &&
    !slot.isIncognito &&
    !isRelayed &&
    FOLDER_ROOTS.includes(rootFolderId) &&
    !(await isTurnStartedInPublic({
      rootFolderId,
      threadId: slot.threadId,
      parentThreadId,
    }))
  );
}

/**
 * A turn without the right to a folder does not run beside the one it asked
 * for or its chat works in: it would have no limits.
 */
function refuseFolder(
  asked: NativeRunOptions | undefined,
  options: NativeRunOptions,
  locale: CountryLanguage,
): ResponseType<TurnRunOptions | null> | null {
  const { t } = streamTranslation.scopedT(locale);
  const message =
    asked?.cwd || asked?.sandbox
      ? t("headless.errors.folderAdminOnly")
      : options.cwd
        ? t("headless.errors.folderLeft", { folder: options.cwd })
        : null;
  return message
    ? fail({ message, errorType: ErrorResponseTypes.FORBIDDEN })
    : null;
}

/**
 * A model paid with credits works in a folder through vibe's own tools, and
 * has an effort only where its provider reads one. What the run asks for and
 * cannot have is refused. An effort the chat remembers from another model is
 * left out.
 */
async function resolveCreditRun(
  option: ChatModelOption,
  params: TurnRunParams,
): Promise<ResponseType<TurnRunOptions | null>> {
  const { slot, runOptions, isRelayed, locale } = params;
  const { t } = streamTranslation.scopedT(locale);
  const refuse = (
    message: ReturnType<typeof t>,
  ): ResponseType<TurnRunOptions | null> =>
    fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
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
  const isAdmin =
    !slot.user.isPublic && slot.user.roles.includes(UserPermissionRole.ADMIN);
  const hasFolderRight = await mayHaveFolder(params);
  // A person's own message carries no effort and, without the right to a
  // folder, is spared the lookup.
  const threadOptions =
    slot.interactive && !isAdmin
      ? runOptions
      : mergeNativeRunOptions(await savedThreadOptions(slot), runOptions);
  // A slot that only fits a run by skill and model gives it no rights on
  // this computer: somebody has to name it.
  const isNamed = slot.interactive || Boolean(slot.favoriteIdOverride);
  const options =
    hasFolderRight || isRelayed
      ? mergeNativeRunOptions(
          isNamed ? await savedFavoriteOptions(slot) : undefined,
          threadOptions,
        )
      : (threadOptions ?? {});
  const refused = hasFolderRight
    ? null
    : refuseFolder(runOptions, options, locale);
  if (refused) {
    return refused;
  }
  const effort = efforts.find(
    (value) =>
      value === (slot.interactive ? asked : (threadOptions?.effort ?? null)),
  );
  let folder: ProjectFolder | null = null;
  if (hasFolderRight) {
    const resolved = resolveProjectFolder({
      auth: {
        user: slot.user,
        isIncognito: slot.isIncognito,
        relayReceiver: isRelayed,
      },
      options,
      workspaceRoot: nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
      locale,
    });
    if (!resolved.success) {
      return resolved;
    }
    folder = resolved.data;
    // Its commands and file tools reach the folder as a machine.
    if (folder && !isLocalMachineOffered()) {
      return fail({
        message: execTranslation.scopedT(locale).t("errors.localMachineClosed"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    if (!folder && runOptions?.sandbox) {
      return refuse(t("headless.errors.accessNeedsFolder"));
    }
  }
  return success(
    effort || folder
      ? {
          ...(effort && { effort }),
          ...(folder && { folder }),
          threadOptions: runOptions ? (threadOptions ?? null) : null,
        }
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
  const [favoriteOptions, saved] = await Promise.all([
    savedFavoriteOptions(params.slot),
    savedThreadOptions(params.slot),
  ]);
  const threadOptions = mergeNativeRunOptions(saved, params.runOptions);
  const merged = mergeNativeRunOptions(favoriteOptions, threadOptions);
  const hasFolderRight =
    // The policy below refuses these by itself.
    params.isRelayed || isIncognito || (await mayHaveFolder(params));
  const refused = hasFolderRight
    ? null
    : refuseFolder(params.runOptions, threadOptions, params.locale);
  if (refused) {
    return refused;
  }
  // Folder and access of a favorite are for the admin's own chats.
  const { effort, ...options }: NativeRunOptions = hasFolderRight
    ? merged
    : { effort: merged.effort };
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
