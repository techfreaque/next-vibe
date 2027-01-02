"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { useTranslation } from "next-vibe/core/i18n/core/client";
import { scopedTranslation as vibeScopedTranslation } from "next-vibe/core/i18n/shared";
import {
  type ErrorResponseType,
  inferenceAccessRefusalSchema,
} from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertCircle } from "next-vibe/ui/components/icons/AlertCircle";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Play } from "next-vibe/ui/components/icons/Play";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { StopCircle } from "next-vibe/ui/components/icons/StopCircle";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Span } from "next-vibe/ui/components/span";
import { useTouchDevice } from "next-vibe/ui/hooks/use-touch-device";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { z } from "zod";

import type contactDefinitions from "@/contact/definition";
import type { ContactRequest } from "@/contact/definition";
import type { ContactFormWidget } from "@/contact/widget";
import { creditPolicyReason } from "@/credits/anti-farming/reason";
import { useUser } from "@/user/private/me/hooks";

import { getChatModelForUser } from "../../../../../ai-stream/models";
import type { ChatModelId } from "../../../../../ai-stream/models-definitions";
import {
  CUT_OFF_TURNS,
  StreamErrorType,
  TURN_PAUSES,
} from "../../../../../ai-stream/repository/run-state/constants";
import {
  isClientOnly,
  resolveSendParentId,
} from "../../../../../ai-stream/stream/hooks/send-parent";
import { useAIStreamStore } from "../../../../../ai-stream/stream/hooks/store";
import { scopedTranslation as streamScopedTranslation } from "../../../../../ai-stream/stream/i18n";
import { InferenceAccessCard } from "../../../../../ai-stream/stream/widget/inference-access-card";
import {
  getAttachmentMedia,
  recommendMediaModel,
} from "../../../../../ai-stream/stream/widget/media-compatibility";
import { OutOfCreditsCard } from "../../../../../ai-stream/stream/widget/out-of-credits-card";
import { useProviderAvailability } from "../../../../../availability/env-availability-store";
import type { ChatMessage } from "../../../../db";
import { useModelSelectorState } from "../../../../hooks/model-selector-state";
import { useChatSettings } from "../../../../settings/hooks";
import { canSeeCreditRefusal, isCreditRefusalMessage } from "../credit-refusal";
import { removeMessage } from "../hooks/update-messages";
import { scopedTranslation } from "../i18n";
import { budgetCutOf } from "./balance-cut";
import { CopyButton } from "./copy-button";
import { useMessageGroupName } from "./embedded-context";
import {
  canContinueFromError,
  classifyErrorBubbleLog,
  findFailedTurnUserMessage,
  hasSavedOutputBeforeError,
  resolveErrorBubblePresentation,
} from "./error-bubble-log-policy";
import {
  useErrorContinue,
  useErrorRetry,
  useErrorThreadMessages,
} from "./error-retry-context";
import { MessageActionButton } from "./message-action-button";
import { useCanDeleteMessage } from "./message-delete-permission";
import { TurnPauseNotice } from "./turn-pause-notice";

/**
 * Error bubbles already reported this page session - a bubble re-mounts on
 * every scroll/branch switch, report it once.
 */
const reportedErrorMessageIds = new Set<string>();

/** Only report errors that just happened - old error rows in history are already known. */
const ERROR_REPORT_MAX_AGE_MS = 10 * 60 * 1000;

function parseErrorContent(content: string | null): ErrorResponseType | null {
  try {
    const schema = z.custom<ErrorResponseType>(
      (value) =>
        typeof value === "object" && value !== null && "message" in value,
    );
    const result = schema.safeParse(JSON.parse(content || "{}"));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function MediaRouteNotice({
  failedTurn,
  onRetry,
}: {
  failedTurn: ChatMessage | undefined;
  onRetry?: () => void;
}): JSX.Element {
  const { locale } = useTranslation();
  const { t } = streamScopedTranslation.scopedT(locale);
  const { t: ts } = scopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const availability = useProviderAvailability();
  const { settings, updateSettings } = useChatSettings(user, logger);
  const selectedModelId = settings?.selectedModel;
  const failedModelId = failedTurn?.model ?? selectedModelId;
  const failedModel = failedModelId
    ? getChatModelForUser(failedModelId, user, availability)
    : null;
  const attachments = failedTurn?.metadata?.attachments ?? [];
  const media = getAttachmentMedia(
    attachments.map(({ mimeType }) => ({ type: mimeType })),
  );
  if (media.length === 0) {
    media.push("image");
  }
  const model = failedModel
    ? recommendMediaModel({
        model: failedModel,
        media,
        imageOutput: false,
        user,
        availability,
      })
    : null;
  const activeModel = selectedModelId
    ? getChatModelForUser(selectedModelId, user, availability)
    : null;
  const switched =
    activeModel &&
    activeModel.id !== failedModelId &&
    media.every((input) => activeModel.inputs.includes(input));
  return (
    <Div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/40 bg-muted/40 px-4 py-2.5">
      <Span className="text-sm">
        {t("mediaCompatibility.providerMediaUnsupported")}
      </Span>
      {switched
        ? onRetry && (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {ts("errorActions.retry")}
            </Button>
          )
        : model && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(): void => {
                void updateSettings({
                  activeFavoriteId: null,
                  selectedModel: model.id,
                });
              }}
            >
              {t("mediaCompatibility.switchModel", { model: model.name })}
            </Button>
          )}
    </Div>
  );
}

interface ErrorMessageBubbleProps {
  message: ChatMessage;
  rootFolderId: DefaultFolderId;
  /** Surrounding messages for locating the failed turn */
  messages?: ChatMessage[];
}

export function ErrorMessageBubble(
  props: ErrorMessageBubbleProps,
): JSX.Element | null {
  const user = useWidgetUser();
  if (
    !canSeeCreditRefusal(props.rootFolderId, user, props.message.authorId) &&
    isCreditRefusalMessage(props.message)
  ) {
    return null;
  }
  return <VisibleErrorMessageBubble {...props} />;
}

function VisibleErrorMessageBubble({
  message,
  rootFolderId,
  messages,
}: ErrorMessageBubbleProps): JSX.Element | null {
  const { locale } = useTranslation();
  const { t: ts } = scopedTranslation.scopedT(locale);
  // A paused turn displays its reason and a Continue action.
  const isStepLimit = TURN_PAUSES.has(message.errorType ?? "");
  // `errorType.errorKey` is keyed to the framework's own shared scope, not the
  // app's, so it has to be rendered by that scope's translator.
  const { t: vibeT } = vibeScopedTranslation.scopedT(locale);
  const { push: navigate } = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const { user: cachedProfile, refetch: refetchProfile } = useUser(
    user,
    logger,
    false,
  );
  const canDelete = useCanDeleteMessage({
    threadId: message.threadId,
    authorId: message.authorId,
    clientOnly: isClientOnly(message),
    rootFolderId,
    user,
  });
  const isTouch = useTouchDevice();
  const { group, groupHover } = useMessageGroupName();
  const [contactEndpoint, setContactEndpoint] = useState<
    typeof contactDefinitions.POST | null
  >(null);
  const [SupportForm, setSupportForm] = useState<
    typeof ContactFormWidget | null
  >(null);
  const [incognitoExport, setIncognitoExport] = useState<string>();
  const [contactPrefill, setContactPrefill] =
    useState<Partial<ContactRequest> | null>(null);
  const retryMessage = useErrorRetry();
  const { settings, updateSettings } = useChatSettings(user, logger);
  // Set by "Continue with <model>": the turn goes out once that model is chosen.
  const continueWith = useRef<ChatModelId | null>(null);
  const savedRetryInFlight = useRef(false);
  const continueAfterError = useErrorContinue();
  const setModelSelectorOpen = useModelSelectorState(
    (state) => state.setModelSelectorOpen,
  );
  // Grouped views pass just the assistant group. Its first reply points
  // outside that group to the user turn, which only the whole thread holds.
  const threadMessages = useErrorThreadMessages();
  const readThread = (): readonly ChatMessage[] => threadMessages;
  const failedUserMessageId = findFailedTurnUserMessage(
    message,
    messages,
    readThread,
  );
  const followsPartial = hasSavedOutputBeforeError(
    message,
    messages,
    readThread,
  );
  const canRetry = retryMessage !== null && failedUserMessageId !== null;
  const selectedModel = settings?.selectedModel;
  const continueWithPicked = useEffectEvent(
    (chosen?: ChatModelId | null): void => {
      if (
        continueWith.current !== null &&
        continueWith.current === chosen &&
        retryMessage &&
        failedUserMessageId
      ) {
        continueWith.current = null;
        void retryMessage(failedUserMessageId, undefined);
      }
    },
  );
  useEffect(() => {
    continueWithPicked(selectedModel);
  }, [selectedModel]);
  const canContinue = canContinueFromError({
    hasContinuation: continueAfterError !== null,
    followsPartialAnswer: followsPartial,
    isLocalOnly: message.metadata?.isLocalOnly === true,
    streamErrorCause: message.metadata?.streamError?.cause,
  });
  const errorData = useMemo(
    () => parseErrorContent(message.content),
    [message.content],
  );
  const inferenceAccess = inferenceAccessRefusalSchema.safeParse(
    errorData?.inferenceAccess,
  );

  const structuredErrorCode = errorData?.errorType?.errorCode;
  // Credit refusal (402) is an expected outcome rendered as a top-up card. The
  // composer drops its own card by the same rule (endsWithCreditCard).
  const isCreditRefusal = isCreditRefusalMessage(message);
  const pausedBy =
    errorData?.allowance ?? message.metadata?.streamError?.allowance;
  const composerPaused = useAIStreamStore(
    (s) => s.creditRefusal !== false && s.creditRefusalAllowance !== undefined,
  );
  const clientFailure = message.metadata?.clientStreamFailure;
  const streamError = message.metadata?.streamError;
  const serverSetupReport = useMemo(
    () =>
      streamError?.reportedSetupRequestId
        ? {
            requestId: streamError.reportedSetupRequestId,
            status: streamError.status,
          }
        : undefined,
    [streamError],
  );
  // Credit refusals render as OutOfCreditsCard; server-persisted provider
  // content-filter refusals are already logged server-side and unbilled;
  // verified third-party network-portal intercepts are counted once by callApi.
  const logClassification = useMemo(
    () =>
      classifyErrorBubbleLog({
        errorType: message.errorType,
        isCreditRefusal,
        isLocalOnly: message.metadata?.isLocalOnly === true,
        isExpectedClientFailure: clientFailure?.expected === true,
        isReportedByTransport: clientFailure?.reportedByTransport === true,
        hasClientRequestId: typeof clientFailure?.requestId === "string",
        clientFailureRequestId: clientFailure?.requestId,
        serverSetupReport,
        streamErrorCause: message.metadata?.streamError?.cause,
      }),
    [message, isCreditRefusal, clientFailure, serverSetupReport],
  );

  // Report a freshly-rendered error bubble once - the user is looking at it.
  useEffect(() => {
    // STREAM_INTERRUPTED = user pressed stop - a user-initiated cancel, not a fault
    // REPETITION_LOOP = stored messages from before 2026-12-26, shown the same way
    if (
      isStepLimit ||
      inferenceAccess.success ||
      reportedErrorMessageIds.has(message.id) ||
      message.errorType === StreamErrorType.STREAM_OWNER_LOST ||
      CUT_OFF_TURNS.has(message.errorType ?? "")
    ) {
      return;
    }
    const ageMs = Date.now() - new Date(message.createdAt).getTime();
    if (!(ageMs <= ERROR_REPORT_MAX_AGE_MS)) {
      return;
    }
    reportedErrorMessageIds.add(message.id);
    const structuredErrorKey = errorData?.errorType?.errorKey;
    // What the user actually reads - without it the report is undiagnosable
    const errorText =
      typeof errorData?.message === "string"
        ? errorData.message
        : (message.content ?? "");
    // A provider content-filter refusal: the server already logged it once
    // with provider, model, finish reasons and request ids. The bubble row
    // keeps what the user saw, under refusalDetail, linked by threadId.
    const isServerLoggedRefusal =
      isCreditRefusal || message.errorType === StreamErrorType.CONTENT_FILTERED;
    const occurrence = {
      messageId: message.id,
      threadId: message.threadId,
      parentId: message.parentId,
      rootFolderId,
      model: message.model,
      skill: message.skill,
      errorText: errorText.slice(0, 300),
    };
    const logPayload = {
      component: "ErrorMessageBubble",
      errorType: message.errorType,
      errorCode: message.errorCode,
      structuredErrorCode,
      structuredErrorKey,
      streamErrorKey: message.metadata?.streamError?.key ?? clientFailure?.key,
      // What went wrong, stable across locales (the server's presented key or
      // abort reason): groups this report by cause, not only by error type.
      streamErrorCause: message.metadata?.streamError?.cause,
      streamErrorStatus:
        message.metadata?.streamError?.status ?? clientFailure?.status,
      followsPartialAnswer: followsPartial,
      presentedErrorCode:
        message.metadata?.streamError?.status ??
        clientFailure?.status ??
        structuredErrorCode ??
        message.errorCode,
      errorPayloadFormat: structuredErrorKey ? "structured" : "plain",
      localOnly: message.metadata?.isLocalOnly === true,
      presentationContext: {
        hasFailedUserMessage: failedUserMessageId !== null,
        actor: user.isPublic ? "guest" : "account",
        retriesAvailable: canRetry,
        continuesAvailable: canContinue,
        messageCreatedAheadOfClient: ageMs < 0,
        hasStructuredStreamMetadata:
          message.metadata?.streamError !== undefined,
      },
      ageMs,
      // A credit refusal bubble is one class per error key: the translated
      // amounts, model and thread go outside the fingerprint (2026-11-27:
      // 58 rows, one per sentence x locale x folder). The server's
      // "[AI Stream] Turn cut short" / "Setup failed" row holds the numbers.
      serverRow:
        message.errorType === StreamErrorType.CONTENT_FILTERED
          ? "[AI Stream] Provider content filter triggered"
          : null,
      ...(isServerLoggedRefusal ? {} : occurrence),
      ...(isServerLoggedRefusal ||
      message.metadata?.streamError?.runId ||
      serverSetupReport ||
      clientFailure
        ? {
            refusalDetail: {
              ...(isServerLoggedRefusal ? occurrence : {}),
              runId: message.metadata?.streamError?.runId,
              requestId:
                clientFailure?.requestId ?? serverSetupReport?.requestId,
            },
          }
        : {}),
    };
    if (logClassification.level === "info") {
      logger.info(logClassification.message, logPayload);
    } else if (logClassification.level === "warn") {
      logger.warn(logClassification.message, logPayload);
    } else {
      logger.error(logClassification.message, logPayload);
    }
  }, [
    canContinue,
    canRetry,
    clientFailure,
    errorData,
    failedUserMessageId,
    followsPartial,
    inferenceAccess.success,
    isCreditRefusal,
    isStepLimit,
    logClassification,
    logger,
    message,
    rootFolderId,
    serverSetupReport,
    structuredErrorCode,
    user.isPublic,
  ]);

  if (inferenceAccess.success) {
    return (
      <Div className={cn("flex items-start gap-3", group)}>
        <InferenceAccessCard locale={locale} refusal={inferenceAccess.data} />
      </Div>
    );
  }

  const answerNotStarted =
    message.errorType === StreamErrorType.ANSWER_NOT_STARTED;
  const handleRetry = (): void => {
    if (!retryMessage || !failedUserMessageId) {
      return;
    }
    if (!answerNotStarted) {
      void retryMessage(failedUserMessageId, undefined);
      return;
    }
    if (savedRetryInFlight.current) {
      return;
    }
    savedRetryInFlight.current = true;
    void retryMessage(failedUserMessageId, undefined, true).finally(() => {
      savedRetryInFlight.current = false;
    });
  };

  // The turn broke off after writing something (time limit, malformed tool
  // call, restart): Continue picks it up, Retry would start over.
  const handleContinue = (): void => {
    if (continueAfterError) {
      // The incognito send reads storage, where an in-memory error may be absent.
      const parentId =
        rootFolderId === DefaultFolderId.INCOGNITO &&
        message.metadata?.isLocalOnly === true
          ? (resolveSendParentId({
              threadMessages: [...readThread(), message],
              explicitParentId: message.id,
              leafMessageId: null,
            }) ?? message.id)
          : message.id;
      void continueAfterError(
        parentId,
        message.errorType === StreamErrorType.TURN_ENDED_AFTER_TOOLS,
      );
    }
  };

  // Client-only bubbles (local error notices, optimistic placeholders) never
  // existed in Postgres: drop them from the local cache without hitting DELETE.
  const handleDelete = (): void => {
    if (isClientOnly(message)) {
      removeMessage(message.threadId, rootFolderId, logger, message.id);
      return;
    }
    void (async (): Promise<void> => {
      const messageIdDefs = await import("../[messageId]/definition");
      navigate(messageIdDefs.default.DELETE, {
        urlPathParams: { threadId: message.threadId, messageId: message.id },
        data: { rootFolderId },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  if (isStepLimit) {
    return (
      <TurnPauseNotice
        message={message}
        locale={locale}
        isPublic={user.isPublic}
        onContinue={continueAfterError ? handleContinue : undefined}
      />
    );
  }

  if (message.errorType === StreamErrorType.MEDIA_ROUTE_UNAVAILABLE) {
    return (
      <MediaRouteNotice
        failedTurn={messages?.find(({ id }) => id === failedUserMessageId)}
        onRetry={canRetry ? handleRetry : undefined}
      />
    );
  }

  // Stopped streams (user stop, server restart mid-answer) get a compact
  // "stopped" indicator with a retry, not an error bubble.
  if (CUT_OFF_TURNS.has(message.errorType ?? "")) {
    const notice = answerNotStarted ? "answerNotStarted" : "streamInterrupted";
    return (
      <Div className={cn("flex items-start gap-3", group)}>
        <Div className="max-w-full">
          <Div
            className={cn(
              "rounded-2xl px-4 py-2.5 border",
              "bg-muted/40 border-border/40",
            )}
          >
            <Div className="flex items-center gap-2">
              <StopCircle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <Div className="flex-1">
                <Span className="text-sm font-medium text-muted-foreground">
                  {ts(`${notice}.label`)}
                </Span>
                <Span
                  className={cn(
                    "text-xs ml-2",
                    answerNotStarted
                      ? "text-muted-foreground"
                      : "text-muted-foreground/70",
                  )}
                >
                  {ts(`${notice}.hint`)}
                </Span>
              </Div>
              {canContinue && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 gap-1.5 px-2 flex-shrink-0"
                  onClick={handleContinue}
                >
                  <Play className="h-3.5 w-3.5" />
                  {ts("errorActions.continue")}
                </Button>
              )}
              {canRetry && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 gap-1.5 px-2 flex-shrink-0"
                  onClick={handleRetry}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {ts("errorActions.retry")}
                </Button>
              )}
            </Div>
          </Div>
          <Div
            className={cn(
              "flex items-center gap-1 mt-1",
              "transition-opacity duration-150",
              isTouch
                ? "opacity-70 active:opacity-100"
                : `opacity-0 ${groupHover} focus-within:opacity-100`,
            )}
          >
            {canDelete && (
              <MessageActionButton
                icon={Trash2}
                onClick={handleDelete}
                title={ts("widget.common.userMessageActions.deleteMessage")}
                variant="destructive"
              />
            )}
          </Div>
        </Div>
      </Div>
    );
  }

  const canResumeBusyResponse =
    canContinue &&
    followsPartial &&
    message.metadata?.streamError?.cause === "errors.providerBusy";
  let displayContent = canResumeBusyResponse
    ? ts("errorActions.busyAfterOutput")
    : (errorData?.message ?? message.content ?? "");
  const { isContentFiltered, displayErrorCode, showAutoReported } =
    resolveErrorBubblePresentation({
      errorType: message.errorType,
      structuredErrorCode: errorData?.errorType?.errorCode,
      // The effect above reports nothing for a stop, a step limit or an
      // outdated message: the sentence would be untrue there too.
      reported:
        logClassification.reported &&
        !isStepLimit &&
        !CUT_OFF_TURNS.has(message.errorType ?? ""),
    });
  let errorTypeDisplay: string | null = null;
  if (isContentFiltered) {
    errorTypeDisplay = ts("contentFiltered.label");
  } else if (errorData?.errorType?.errorKey) {
    errorTypeDisplay = vibeT(errorData.errorType.errorKey);
  }
  if (errorData?.cause) {
    const causeLabel = ts("errorFeedback.causeLabel");
    const causeMessage = translateErrorRecursive(errorData.cause, causeLabel);
    displayContent = `${displayContent}\n\n${causeLabel}: ${causeMessage}`;
  }

  // Credit refusals (402) are not faults: offer the way forward instead of an
  // error. That includes a reply the balance cut off mid-stream (plain-text
  // content, the 402 lives in streamError): it used to render as a red
  // "auto-reported" error bubble (prod 2026-11-26).
  if (isCreditRefusal) {
    // The composer tells about the same pause: once on the screen is enough.
    if (pausedBy && composerPaused) {
      return null;
    }
    const cut = budgetCutOf(message);
    const failedTurn = [...(messages ?? []), ...readThread()].find(
      ({ id }) => id === failedUserMessageId,
    );
    return (
      <Div className={cn("flex items-start gap-3", group)}>
        <OutOfCreditsCard
          locale={locale}
          cut={cut && { kind: cut, detail: message.content ?? "" }}
          isGuest={user.isPublic}
          reason={creditPolicyReason(
            errorData?.errorType?.errorKey ??
              message.metadata?.streamError?.key,
          )}
          allowance={pausedBy}
          currentModelId={message.model ?? undefined}
          onRetry={canRetry ? handleRetry : undefined}
          lighterModel={
            failedTurn?.metadata?.attachments?.length ? null : undefined
          }
          onPickModel={(model): void => {
            if (model === selectedModel) {
              handleRetry();
              return;
            }
            continueWith.current = model;
            void updateSettings({
              activeFavoriteId: null,
              selectedModel: model,
            });
          }}
        />
      </Div>
    );
  }

  const handleTryAnotherModel = (): void => {
    setModelSelectorOpen(true);
  };

  const handleReport = (): void => {
    void (async (): Promise<void> => {
      const [
        contactDefs,
        { ContactSubject, ContactPriority },
        supportThread,
        contactWidget,
        profile,
      ] = await Promise.all([
        import("@/contact/definition"),
        import("@/contact/enum"),
        import("../../export/support-attachment"),
        import("@/contact/widget"),
        !user.isPublic && !cachedProfile ? refetchProfile() : undefined,
      ]);
      const profileData = profile?.success ? profile.data : cachedProfile;
      const { threadExport, ...threadFields } =
        await supportThread.buildSupportThreadFields({
          threadId: message.threadId,
          rootFolderId,
          logger,
          locale,
        });

      // Build context block
      const contextLines: string[] = [];
      if (message.model) {
        contextLines.push(`Model: ${message.model}`);
      }
      if (message.skill) {
        contextLines.push(`Skill: ${message.skill}`);
      }
      const favConfig = message.metadata?.queuedSettings?.favoriteConfig;
      if (favConfig) {
        contextLines.push(`Favorite: ${favConfig.skillId}`);
      }

      const errorBlock = [
        ts("errorFeedback.autoContext"),
        errorTypeDisplay ? `${ts("errorCode")}: ${errorTypeDisplay}` : null,
        displayErrorCode ? `Code: ${displayErrorCode}` : null,
        contextLines.length > 0 ? contextLines.join("\n") : null,
      ]
        .filter(Boolean)
        .join("\n");

      const prefill: Partial<ContactRequest> = {
        subject: ContactSubject.BUG_REPORT,
        priority: ContactPriority.HIGH,
        name:
          profileData && !profileData.isPublic ? profileData.privateName : "",
        email: profileData && !profileData.isPublic ? profileData.email : "",
        message: `${ts("errorFeedback.userContextLabel")}:\n\n\n---\n${errorBlock}`,
        ...threadFields,
      };

      setContactPrefill(prefill);
      setContactEndpoint(contactDefs.default.POST);
      setSupportForm(() => contactWidget.ContactFormWidget);
      setIncognitoExport(threadExport);
    })();
  };

  return (
    <Div className={cn("flex items-start gap-3", group)}>
      <Div className="max-w-full">
        <Div
          className={cn(
            "rounded-2xl px-4 py-3 border",
            "bg-destructive/5 border-destructive/30",
          )}
        >
          <Div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <Div className="min-w-0 flex-1 space-y-2 wrap-break-word">
              {errorTypeDisplay && (
                <Div className="text-xs font-semibold text-destructive uppercase tracking-wide">
                  {errorTypeDisplay}
                </Div>
              )}
              <Div className="text-sm text-foreground whitespace-pre-wrap">
                {displayContent}
              </Div>
              {displayErrorCode && (
                <Span className="text-xs text-destructive/80">
                  {ts("errorCode")}: {displayErrorCode}
                </Span>
              )}
            </Div>
          </Div>

          {/* The way forward: continue, retry the turn or switch models */}
          {(canRetry || canContinue) && (
            <Div className="mt-3 flex flex-wrap items-center gap-2">
              {canContinue && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5"
                  onClick={handleContinue}
                >
                  <Play className="h-3.5 w-3.5" />
                  {ts("errorActions.continue")}
                </Button>
              )}
              {canRetry && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5"
                  onClick={handleRetry}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {ts("errorActions.retry")}
                </Button>
              )}
              {canRetry && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 gap-1.5"
                  onClick={handleTryAnotherModel}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {ts("errorActions.tryAnotherModel")}
                </Button>
              )}
            </Div>
          )}

          {/* Error feedback section */}
          <Div className="mt-3 pt-2 border-t border-destructive/10">
            {!contactEndpoint || !SupportForm ? (
              <Div className="flex items-center gap-2 text-xs text-muted-foreground">
                {showAutoReported && (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-muted-foreground/60 flex-shrink-0" />
                    <Span>{ts("errorFeedback.autoReported")}</Span>
                    <Span className="text-muted-foreground/40">
                      {ts("errorFeedback.separator")}
                    </Span>
                  </>
                )}
                <Span
                  className="text-muted-foreground/70 hover:text-foreground cursor-pointer transition-colors underline underline-offset-2"
                  onClick={handleReport}
                >
                  {ts("errorFeedback.helpFix")}
                </Span>
              </Div>
            ) : (
              <EndpointsPage
                logger={logger}
                endpoint={{ POST: contactEndpoint }}
                widget={
                  <SupportForm
                    field={contactEndpoint.fields}
                    incognitoExport={incognitoExport}
                  />
                }
                locale={locale}
                user={user}
                platform={platform}
                endpointOptions={{
                  create: { autoPrefillData: contactPrefill ?? undefined },
                }}
                className="mt-2"
              />
            )}
          </Div>
        </Div>

        {/* Actions - same hover pattern as other messages */}
        <Div
          className={cn(
            "flex items-center gap-1 mt-1",
            "transition-opacity duration-150",
            isTouch
              ? "opacity-70 active:opacity-100"
              : `opacity-0 ${groupHover} focus-within:opacity-100`,
          )}
        >
          <CopyButton
            content={message.content ?? undefined}
            locale={locale}
            logger={logger}
          />
          {canDelete && (
            <MessageActionButton
              icon={Trash2}
              onClick={handleDelete}
              title={ts("widget.common.userMessageActions.deleteMessage")}
              variant="destructive"
            />
          )}
        </Div>
      </Div>
    </Div>
  );
}

function translateErrorRecursive(
  error: ErrorResponseType,
  causeLabel: string,
): string {
  const mainMessage = error.message;

  if (error.cause) {
    const causeMessage = translateErrorRecursive(error.cause, causeLabel);
    return `${mainMessage}\n\n${causeLabel}: ${causeMessage}`;
  }

  return mainMessage;
}
