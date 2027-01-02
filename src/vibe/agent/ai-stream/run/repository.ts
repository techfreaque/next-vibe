import "server-only";

import { resolve } from "node:path";

import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  isReadInPublic,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { confinedFolder } from "next-vibe/core/project-scope";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { db } from "next-vibe/database";
import { toolsNamedForRun } from "next-vibe/execute-tool/approval-rules/asks-first";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  currentCreditUsageChannel,
  runWithLedgerUsage,
} from "@/credits/usage-channel-context";

import { ThreadStreamingState } from "../../chat/enum";
import { readCodingAgentPreference } from "../../chat/settings/coding-agent-preference";
import { chatSettings } from "../../chat/settings/db";
import { VIBE_CODER_SKILL_ID } from "../../skills/constants";
import { isChatModelId } from "../models";
import { type NativeRunOptions } from "../providers/native-agent/options/schema";
import { checkRunRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import {
  AbortReason,
  StreamAbortError,
} from "../repository/run-state/constants";
import type { AiStreamT } from "../stream/i18n";
import type { AiStreamRunPostResponseOutput } from "./definition";
import { HeadlessRun } from "./headless-run";
import { scopedTranslation as runTranslation } from "./i18n";
import { readNamedThread } from "./names/repository";
import { agentOutOfReach, agentOwner, agentReach } from "./owner";
import { withinParentFolder } from "./parent-folder";
import { findAgentThread } from "./session";
import {
  Subscription,
  subscriptionClis,
  subscriptionModel,
  subscriptionModels,
  type SubscriptionValue,
} from "./subscription";
import { openAgentTerminal } from "./terminal";
import { textFrom } from "./text-source";

type RunParams = Parameters<typeof HeadlessRun.runAndWait>[0] & {
  platform: Platform;
  request?: NextRequest;
};

type CodingRunDefaults = ReturnType<typeof readCodingAgentPreference>;

export class AiStreamRunRepository {
  static async run(
    params: RunParams,
  ): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    const { user, platform, logger, t, toolExecutionContext } = params;
    const parentFolder = confinedFolder();
    const data = withinParentFolder(params.data, parentFolder);
    if (!data) {
      return fail({
        message: runTranslation
          .scopedT(params.locale)
          .t("agent.errors.confined", { folder: parentFolder?.path ?? "" }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    // A running chat would take the prompt as a message to it.
    const reach = agentReach(toolExecutionContext);
    if (
      reach &&
      data.appendThreadId &&
      (user.isPublic ||
        !(await findAgentThread(user.id, data.appendThreadId, reach)))
    ) {
      return agentOutOfReach(
        runTranslation.scopedT(params.locale).t,
        data.appendThreadId,
        reach,
      );
    }
    const denial = checkRunRootAccess(
      user.isPublic,
      data.rootFolderId,
      toolExecutionContext.callerToolCallId,
      toolExecutionContext.cronTaskId,
      platform,
      logger,
      t,
    );
    if (denial) {
      return denial;
    }
    const transport = await resolveStreamTransport(
      toolExecutionContext,
      params.request?.headers,
      user,
      logger,
      t,
    );
    if (!transport.success) {
      return transport;
    }

    // An AI names tools to narrow a run. Only a person allows them by that.
    const startedByPerson =
      platform !== Platform.AI ||
      toolExecutionContext.isConfirmedReExecution === true;
    const run = {
      ...params,
      data,
      toolExecutionContext: {
        ...transport.data,
        allowedUnwatched: startedByPerson ? toolsNamedForRun(data) : undefined,
      },
    };
    const hasOwnerOptions = Boolean(
      data.promptFile ||
      data.interactiveMode ||
      data.cwd ||
      data.sandbox ||
      data.effort ||
      AiStreamRunRepository.subscriptionOf(data),
    );
    if (
      data.name ||
      hasOwnerOptions ||
      AiStreamRunRepository.usesCodingDefault(data)
    ) {
      const owner = await agentOwner(run);
      if (owner) {
        return AiStreamRunRepository.runForOwner({
          ...run,
          user: owner.user,
          owner: owner.user,
          toolExecutionContext: owner.toolExecutionContext,
        });
      }
      // Requests with subscription or workspace options must go through the owner gate.
      if (data.provider || (!data.name && hasOwnerOptions)) {
        return fail({
          message: t("run.post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
    }
    if (!data.prompt.trim()) {
      return fail({
        message: t("run.post.fields.promptFile.invalid"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    return HeadlessRun.runAndWait(run);
  }

  private static usesCodingDefault(data: RunParams["data"]): boolean {
    return (
      data.skill === VIBE_CODER_SKILL_ID &&
      !data.favoriteId &&
      !data.model &&
      !data.provider &&
      !data.appendThreadId &&
      !data.interactiveMode &&
      data.rootFolderId !== DefaultFolderId.PUBLIC &&
      data.rootFolderId !== DefaultFolderId.INCOGNITO
    );
  }

  private static async codingDefault(
    userId: string,
  ): Promise<CodingRunDefaults> {
    const [settings] = await db
      .select({ codingAgent: chatSettings.codingAgent })
      .from(chatSettings)
      .where(eq(chatSettings.userId, userId))
      .limit(1);
    return readCodingAgentPreference(settings?.codingAgent);
  }

  /** The subscription a request names, directly or through its model. */
  private static subscriptionOf(
    data: RunParams["data"],
  ): SubscriptionValue | undefined {
    if (data.provider) {
      return data.provider;
    }
    const cli = subscriptionModels().find(({ id }) => id === data.model)?.cli;
    return Object.values(Subscription).find(
      (name) => subscriptionClis[name] === cli,
    );
  }

  /** A named run, or one on a subscription of the person who runs this server. */
  private static async runForOwner(
    params: RunParams & { owner: JwtPrivatePayloadType },
  ): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    const {
      data: request,
      owner,
      platform,
      logger,
      locale,
      t,
      toolExecutionContext,
    } = params;
    const isAdmin = owner.roles.includes(UserPermissionRole.ADMIN);
    // In a public or incognito chat others could steer a run with these.
    const isExposedCaller =
      isReadInPublic(toolExecutionContext) ||
      toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO;
    if (
      (!isAdmin || isExposedCaller) &&
      (request.provider ||
        request.promptFile ||
        request.interactiveMode ||
        request.cwd ||
        request.sandbox ||
        request.effort)
    ) {
      return fail({
        message: t("run.post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const prompt = textFrom(request.prompt, request.promptFile);
    if (!prompt) {
      return fail({
        message: t("run.post.fields.promptFile.invalid"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const saved = request.name
      ? await readNamedThread(owner.id, request.name)
      : undefined;
    if (saved && saved.streamingState !== ThreadStreamingState.IDLE) {
      return fail({
        message: runTranslation
          .scopedT(locale)
          .t("agent.errors.busy", { name: request.name ?? "" }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const { model: preferredModel, ...preferred }: CodingRunDefaults =
      isAdmin &&
      !isExposedCaller &&
      (!saved || request.fresh) &&
      AiStreamRunRepository.usesCodingDefault(request)
        ? await AiStreamRunRepository.codingDefault(owner.id)
        : {};
    if (preferredModel !== undefined && !isChatModelId(preferredModel)) {
      return fail({
        message: t("errors.modelRetired", { model: preferredModel }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    // Whoever types the command in a folder means that folder, except for a
    // public chat, which gets none.
    const isLocalCommand = isCliPlatform(platform) || platform === Platform.MCP;
    const data = {
      ...request,
      ...preferred,
      model: request.model ?? preferredModel,
      cwd: request.cwd ?? (isLocalCommand ? undefined : preferred.cwd),
      sandbox: request.sandbox ?? preferred.sandbox,
      effort: request.effort ?? preferred.effort,
    };
    const continued = data.fresh ? undefined : saved;
    const requestedModel =
      data.model ??
      (data.provider || data.skill || data.favoriteId
        ? undefined
        : (saved?.defaultModel ?? undefined));
    const subscription = AiStreamRunRepository.subscriptionOf({
      ...data,
      model: requestedModel,
    });
    if (subscription && (!isAdmin || isExposedCaller)) {
      return fail({
        message: t("run.post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const model = subscription
      ? subscriptionModel(
          subscription,
          requestedModel ??
            // A name keeps its model while its subscription stays the same.
            subscriptionModel(
              subscription,
              continued?.defaultModel ?? undefined,
            )?.id,
        )
      : undefined;
    if (subscription && !model && !(data.interactiveMode && !data.model)) {
      return fail({
        message: t("headless.errors.unknownModel", {
          model: data.model ?? subscription,
          models: subscriptionModels(subscription)
            .map(({ name }) => name)
            .join(", "),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const cwd = data.cwd
      ? resolve(data.cwd)
      : subscription &&
          isLocalCommand &&
          data.rootFolderId !== DefaultFolderId.PUBLIC &&
          !continued?.nativeOptions?.cwd
        ? process.cwd()
        : undefined;
    if (data.interactiveMode) {
      return openAgentTerminal({
        cli: subscriptionClis[subscription ?? Subscription.CLAUDE],
        model: data.model && model?.name,
        cwd,
        title: data.taskTitle,
        prompt,
        userId: owner.id,
        logger,
        t,
        toolExecutionContext,
      });
    }
    const nativeOptions: NativeRunOptions = {
      ...(cwd && { cwd }),
      ...(data.sandbox && { sandbox: data.sandbox }),
      ...(data.effort && { effort: data.effort }),
      ...(confinedFolder() && { network: "off" }),
    };
    const hasPersona = Boolean(data.skill || data.favoriteId);
    const start = (
      context: ToolExecutionContext,
    ): ReturnType<typeof HeadlessRun.runAndWait> =>
      HeadlessRun.runAndWait({
        ...params,
        data: {
          ...data,
          prompt,
          model: model?.id ?? data.model,
          // Without a skill or favorite the task is all such an agent knows.
          excludeMemories:
            data.excludeMemories || Boolean(subscription && !hasPersona),
        },
        toolExecutionContext: context,
        namedThread: saved ?? null,
        useSubAgentFavoriteOverride: !preferred.favoriteId,
        nativeOptions:
          Object.keys(nativeOptions).length > 0 ? nativeOptions : undefined,
      });
    if (!subscription) {
      return start(toolExecutionContext);
    }
    const result = await AiStreamRunRepository.untilTerminated(
      platform,
      toolExecutionContext,
      (context) =>
        // A connected instance's channel bills chats to the wallet here. This
        // is the admin's own subscription, wherever they start it.
        currentCreditUsageChannel()?.channel === CreditUsageChannel.REMOTE
          ? runWithLedgerUsage({}, () => start(context))
          : start(context),
    );
    return result.success ? result : withProviderReason(result, t);
  }

  /** A terminated command stops its run instead of leaving it to the reaper. */
  private static async untilTerminated<T>(
    platform: Platform,
    context: ToolExecutionContext,
    work: (context: ToolExecutionContext) => Promise<T>,
  ): Promise<T> {
    if (!isCliPlatform(platform)) {
      return work(context);
    }
    const controller = new AbortController();
    const stop = (): void =>
      controller.abort(
        new StreamAbortError(
          AbortReason.USER_CANCELLED,
          undefined,
          "local-request",
        ),
      );
    process.once("SIGTERM", stop);
    try {
      return await work({
        ...context,
        abortSignal: combineAbortSignals([
          context.abortSignal,
          controller.signal,
        ]),
      });
    } finally {
      process.removeListener("SIGTERM", stop);
    }
  }
}

/**
 * The message for a chat hides why a provider failed ("The AI response failed
 * to complete"). Who runs the subscription needs the reason: an unknown model,
 * an expired sign-in or a used-up quota.
 */
function withProviderReason(
  result: ErrorResponseType,
  t: AiStreamT,
): ErrorResponseType {
  const evidence = httpFailureSource(result)?.evidence;
  const reason =
    typeof evidence === "object" &&
    evidence !== null &&
    "providerError" in evidence
      ? evidence.providerError
      : undefined;
  return typeof reason === "string" && reason.trim()
    ? {
        ...result,
        message: t("headless.errors.providerReason", {
          message: result.message,
          reason: reason.trim(),
        }),
      }
    : result;
}
