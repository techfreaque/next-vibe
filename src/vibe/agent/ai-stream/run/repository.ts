import "server-only";

import { resolve } from "node:path";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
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
import type { NativeRunOptions } from "../providers/native-agent/options/schema";
import { AiStreamRepository } from "../repository";
import { AbortReason, StreamAbortError } from "../repository/core/constants";
import { checkRunRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import type { AiStreamT } from "../stream/i18n";
import type { AiStreamRunPostResponseOutput } from "./definition";
import { scopedTranslation as runTranslation } from "./i18n";
import { agentOwner } from "./owner";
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

type RunParams = Parameters<typeof AiStreamRepository.runAndWait>[0] & {
  platform: Platform;
  request?: NextRequest;
};

/** What an agent without a skill needs to know about its place. */
const SUB_AGENT_INSTRUCTIONS = `You are a sub-agent of whoever started this run. They delegated this task to you and may send you messages while you work; follow them at once. When you finish, your final message is what they read: state what changed, how you verified it and what is still open.
Do not commit unless the task explicitly asks you to.`;

export class AiStreamRunRepository {
  static async run(
    params: RunParams,
  ): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    const { data, user, platform, logger, t, toolExecutionContext } = params;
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

    const run = { ...params, toolExecutionContext: transport.data };
    // The Dreamer reads what is new in priced pieces, on schedule or by hand.
    const { cronTaskId } = transport.data;
    if (cronTaskId && !user.isPublic && !data.name) {
      const { isDreamRun } = await import("../../cortex/dream/input");
      if (isDreamRun(data)) {
        const { runDream } = await import("../../cortex/dream/run");
        return runDream({ ...run, user, taskId: cronTaskId });
      }
    }
    if (
      data.name ||
      data.promptFile ||
      data.interactiveMode ||
      AiStreamRunRepository.subscriptionOf(data)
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
      // Never fall back to a paid run when the subscription has no owner.
      if (!data.name || data.provider) {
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
    return AiStreamRepository.runAndWait(run);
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
    const { data, owner, platform, logger, locale, t, toolExecutionContext } =
      params;
    const isAdmin = owner.roles.includes(UserPermissionRole.ADMIN);
    // In a public or incognito chat others could steer a run with these.
    const isExposedCaller =
      toolExecutionContext.rootFolderId === DefaultFolderId.PUBLIC ||
      toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO;
    if (
      (!isAdmin || isExposedCaller) &&
      (data.provider ||
        data.promptFile ||
        data.interactiveMode ||
        data.cwd ||
        data.sandbox ||
        data.effort)
    ) {
      return fail({
        message: t("run.post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const prompt = textFrom(data.prompt, data.promptFile);
    if (!prompt) {
      return fail({
        message: t("run.post.fields.promptFile.invalid"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const saved = data.name
      ? await findAgentThread(owner.id, data.name)
      : undefined;
    if (saved && saved.streamingState !== ThreadStreamingState.IDLE) {
      return fail({
        message: runTranslation
          .scopedT(locale)
          .t("agent.errors.busy", { name: data.name ?? "" }),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const continued = data.fresh ? undefined : saved;
    const subscription = AiStreamRunRepository.subscriptionOf({
      ...data,
      model:
        data.model ??
        (data.skill || data.favoriteId
          ? undefined
          : (continued?.defaultModel ?? undefined)),
    });
    const model = subscription
      ? subscriptionModel(
          subscription,
          data.model ??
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
    // Whoever types the command in a folder means that folder.
    const isLocalCommand = isCliPlatform(platform) || platform === Platform.MCP;
    const cwd = data.cwd
      ? resolve(data.cwd)
      : subscription && isLocalCommand && !continued?.nativeOptions?.cwd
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
    };
    const hasPersona = Boolean(data.skill || data.favoriteId);
    const start = (
      context: ToolExecutionContext,
    ): ReturnType<typeof AiStreamRepository.runAndWait> =>
      AiStreamRepository.runAndWait({
        ...params,
        data: {
          ...data,
          prompt,
          model: model?.id ?? data.model,
          instructions:
            data.instructions ??
            (subscription && !hasPersona && !continued
              ? SUB_AGENT_INSTRUCTIONS
              : undefined),
          // Without a skill or favorite the task is all such an agent knows.
          excludeMemories:
            data.excludeMemories || Boolean(subscription && !hasPersona),
        },
        toolExecutionContext: context,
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
