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
import { type JSX, useRef, useState } from "react";

import { refreshPublicFolderConsent } from "../../../../../../models/uncensored-consent/hooks";
import { scopedTranslation as feedTranslation } from "../../../../../public-feed/i18n";
import { scopedTranslation as messagesTranslation } from "../../i18n";
import definition from "./definition";

type Vote = "up" | "down";

export function PublicMessageVoteButtons({
  threadId,
  messageId,
  upvotes,
  downvotes,
  userVote,
  vertical = false,
}: {
  threadId: string;
  messageId: string | null;
  upvotes: number;
  downvotes: number;
  userVote: Vote | null;
  vertical?: boolean;
}): JSX.Element {
  const { locale, logger, user } = useWidgetContext();
  const { t } = messagesTranslation.scopedT(locale);
  const { t: tFeed } = feedTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const { push } = useWidgetNavigation();
  const { mutateAsync } = useApiMutation(
    definition.POST,
    logger,
    user,
    definition.POST.options?.mutationOptions,
  );
  const pendingRef = useRef(false);
  const [optimistic, setOptimistic] = useState<{
    score: number;
    vote: Vote | null;
  }>();
  const [error, setError] = useState<string>();
  const score = optimistic?.score ?? upvotes - downvotes;
  const vote = optimistic ? optimistic.vote : userVote;
  const formattedScore = score.toLocaleString(intlLocale);

  async function castVote(direction: Vote): Promise<void> {
    if (!messageId || pendingRef.current) {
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
    const nextUpvotes =
      Math.max(0, upvotes - Number(userVote === "up")) +
      Number(nextVote === "up");
    const nextDownvotes =
      Math.max(0, downvotes - Number(userVote === "down")) +
      Number(nextVote === "down");
    setOptimistic({ score: nextUpvotes - nextDownvotes, vote: nextVote });

    const result = await mutateAsync({
      urlPathParams: { threadId, messageId },
      requestData: {
        rootFolderId: DefaultFolderId.PUBLIC,
        vote: nextVote ?? "remove",
      },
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
        aria-label={t("widget.flatView.actions.upvote")}
        aria-pressed={vote === "up"}
        disabled={messageId === null}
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
        ariaLabel={`${tFeed("get.feed.score")} ${formattedScore}`}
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
        aria-label={t("widget.flatView.actions.downvote")}
        aria-pressed={vote === "down"}
        disabled={messageId === null}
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
