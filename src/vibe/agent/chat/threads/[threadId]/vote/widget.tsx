"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowBigDown } from "next-vibe/ui/components/icons/ArrowBigDown";
import { ArrowBigUp } from "next-vibe/ui/components/icons/ArrowBigUp";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetContext,
  useWidgetNavigation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { type JSX, useRef, useState } from "react";

import { refreshPublicFolderConsent } from "../../../../models/uncensored-consent/hooks";
import { useChatStore } from "../../../hooks/store";
import { useChatNavigationStore } from "../../../hooks/use-chat-navigation-store";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

type Vote = "up" | "down";

export function ThreadVoteButtons({
  threadId,
  score: currentScore,
  userVote,
  vertical = false,
}: {
  threadId: string;
  score: number;
  userVote: Vote | null;
  vertical?: boolean;
}): JSX.Element {
  const { locale, logger, user } = useWidgetContext();
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const { mutateAsync } = useApiMutation(definition.POST, logger, user, {
    ...definition.POST.options?.mutationOptions,
    // A vote sends its absolute target (up/down/remove, upserted) and clicks
    // are serialized by pendingRef, so a repeat changes nothing: resend after
    // any network loss (prod kFmo4rJKgq-5Ab6F 2026-12-19: a 2g phone's vote
    // POST proven never sent was dropped with "Your connection dropped").
    retryPreRequestTransport: { idempotent: true },
  });
  const pendingRef = useRef(false);
  const [optimistic, setOptimistic] = useState<{
    score: number;
    vote: Vote | null;
  }>();
  const [error, setError] = useState<string>();
  const score = optimistic?.score ?? currentScore;
  const vote = optimistic ? optimistic.vote : userVote;
  const formattedScore = score.toLocaleString(intlLocale);
  const scoreLabel = t(
    vertical ? "threadVote.combinedScore" : "threadVote.score",
  );

  async function castVote(direction: Vote): Promise<void> {
    if (pendingRef.current) {
      return;
    }
    if (user.isPublic) {
      const login = await import("@/user/public/login/definition");
      push(login.default.POST, { renderInModal: true });
      return;
    }

    pendingRef.current = true;
    setError(undefined);
    const nextVote = userVote === direction ? null : direction;
    const previousValue =
      Number(userVote === "up") - Number(userVote === "down");
    const nextValue = Number(nextVote === "up") - Number(nextVote === "down");
    setOptimistic({
      score: currentScore - previousValue + nextValue,
      vote: nextVote,
    });

    const result = await mutateAsync({
      urlPathParams: { threadId },
      requestData: { vote: nextVote ?? "remove" },
    });
    pendingRef.current = false;
    setOptimistic(undefined);
    if (!result.success) {
      if (
        result.errorType.errorKey ===
        ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey
      ) {
        refreshPublicFolderConsent(logger);
      } else {
        setError(result.message);
      }
    }
  }

  return (
    <Div
      className={cn(
        "flex items-center gap-1 self-start text-muted-foreground",
        !vertical && "rounded-md bg-card shadow-sm",
        vertical && "min-w-12 flex-col",
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "size-8",
          vote === "up" && "text-orange-500 hover:text-orange-500",
        )}
        aria-label={t("threadVote.up")}
        aria-pressed={vote === "up"}
        onClick={(event) => {
          event.stopPropagation();
          void castVote("up");
        }}
      >
        <ArrowBigUp className={cn("size-5", vote === "up" && "fill-current")} />
      </Button>
      <Span
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The shared Span needs an explicit role for live score updates on web.
        role="status"
        title={scoreLabel}
        ariaLabel={`${scoreLabel}: ${formattedScore}`}
        className={cn(
          "min-w-4 text-center text-sm font-bold",
          score > 0 && "text-orange-500",
          score < 0 && "text-primary",
        )}
      >
        {formattedScore}
      </Span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn("size-8", vote === "down" && "text-primary")}
        aria-label={t("threadVote.down")}
        aria-pressed={vote === "down"}
        onClick={(event) => {
          event.stopPropagation();
          void castVote("down");
        }}
      >
        <ArrowBigDown
          className={cn("size-5", vote === "down" && "fill-current")}
        />
      </Button>
      {error && (
        <Span role="alert" className="text-xs text-destructive">
          {error}
        </Span>
      )}
    </Div>
  );
}

export function ThreadHeaderVote({
  threadId,
}: {
  threadId: string;
}): JSX.Element | null {
  const { logger, user } = useWidgetContext();
  const isPendingCreate = useChatStore((state) =>
    state.pendingNewThreadIds.has(threadId),
  );
  // A deleted thread has no votes to read: the chat is leaving it.
  const isDeleted = useChatStore((state) =>
    state.deletedThreadIds.has(threadId),
  );
  const rootFolderId = useChatNavigationStore(
    (state) => state.currentRootFolderId,
  );
  // Guests cannot read private threads (prod rQv3kay2zekeeVJp): skip the vote
  // request instead of firing an automatic 404 on a logged-out private URL.
  const isPrivateForGuest =
    user.isPublic && rootFolderId === DefaultFolderId.PRIVATE;
  const votes = useEndpoint(
    { GET: definition.GET },
    {
      read: {
        urlPathParams: { threadId },
        queryOptions: {
          // Sending the first message adopts a provisional ID before the
          // server creates the thread. The vote read needs the persisted row.
          enabled: !isPendingCreate && !isDeleted && !isPrivateForGuest,
          staleTime: 0,
          onError: ({ error }) => {
            // Deleted elsewhere (another tab or device) while this tab
            // missed the event: the chat leaves the thread.
            if (error.gone === true) {
              useChatStore.getState().markThreadDeleted(threadId);
              return;
            }
            if (
              error.errorType.errorKey ===
              ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey
            ) {
              refreshPublicFolderConsent(logger);
            }
          },
        },
      },
    },
    logger,
    user,
  );
  const data = votes.read.data;
  if (isPendingCreate || isDeleted || isPrivateForGuest || !data) {
    return null;
  }

  return (
    <ThreadVoteButtons
      threadId={threadId}
      score={data.upvotes - data.downvotes}
      userVote={data.userVote === "none" ? null : data.userVote}
    />
  );
}
