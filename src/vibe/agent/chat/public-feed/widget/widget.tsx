/**
 * Public Feed Widget
 * Renders the public community feed with enriched thread data
 */

"use client";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Award } from "next-vibe/ui/components/icons/Award";
import { Flame } from "next-vibe/ui/components/icons/Flame";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Search } from "next-vibe/ui/components/icons/Search";
import { TrendingUp } from "next-vibe/ui/components/icons/TrendingUp";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLogger,
  useWidgetResponse,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetSelector,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import {
  useToolPageFrame,
  useToolPageNested,
} from "next-vibe/unified-ui/templates/control-panel/context";
import React, { useState } from "react";

import {
  PublicFolderGate,
  PublicFolderRulesLink,
} from "../../../models/uncensored-consent/widget/public-folder-gate";
import { useChatNavigationStore } from "../../hooks/use-chat-navigation-store";
import { PublicMessageVoteButtons } from "../../threads/[threadId]/messages/[messageId]/vote/buttons";
import type { PublicFeedItem } from "../definition";
import definition from "../definition";
import { FeedSortMode } from "../definition";
import type { PublicFeedT } from "../i18n";
import { scopedTranslation } from "../i18n";

type SortMode = (typeof FeedSortMode)[keyof typeof FeedSortMode];

function formatTimestamp(
  date: Date,
  now: number,
  locale: CountryLanguage,
  t: PublicFeedT,
): string {
  const diff = now - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (hours < 1) {
    return t("get.feed.justNow");
  }
  if (hours < 24) {
    return t("get.feed.hoursAgo", { count: hours });
  }
  if (days < 30) {
    return t("get.feed.daysAgo", { count: days });
  }
  return new Date(date).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  });
}

function FeedThreadRow({ item }: { item: PublicFeedItem }): React.JSX.Element {
  const { locale } = useWidgetContext();
  const { t } = scopedTranslation.scopedT(locale);
  const setNavigation = useChatNavigationStore((s) => s.setNavigation);
  const { pushState } = useSilentHistory();

  const handleClick = (): void => {
    setNavigation({
      activeThreadId: item.id,
      currentRootFolderId: DefaultFolderId.PUBLIC,
      currentSubFolderId: item.folderId ?? null,
    });
    const url = item.folderId
      ? `/${locale}/threads/${DefaultFolderId.PUBLIC}/${item.folderId}/${item.id}`
      : `/${locale}/threads/${DefaultFolderId.PUBLIC}/${item.id}`;
    pushState(url);
  };

  // Snapshot "now" once per mount - keeps render pure
  const [now] = useState(() => Date.now());
  const hoursSinceCreation =
    (now - new Date(item.createdAt).getTime()) / (1000 * 60 * 60);
  const isRising = hoursSinceCreation < 24 && item.score > 0;

  return (
    <Div
      data-testid="public-feed-thread"
      className={cn(
        "border rounded-lg hover:bg-accent/50 hover:border-primary/20 transition-all duration-200 cursor-pointer",
        "flex gap-3 p-3 hover:shadow-md",
      )}
    >
      <PublicMessageVoteButtons
        key={item.openingMessageId}
        threadId={item.id}
        messageId={item.openingMessageId}
        upvotes={item.upvotes}
        downvotes={item.downvotes}
        userVote={item.userVote}
        vertical
      />

      <Div
        ariaLabel={item.title}
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleClick();
          }
        }}
        className="flex-1 min-w-0 flex flex-col gap-1 rounded focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Span className="font-semibold text-base line-clamp-2 hover:underline">
          {item.title}
        </Span>

        {/* Metadata Row */}
        <Div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {item.folderName && (
            <Badge variant="outline" className="text-xs px-1.5 py-0">
              {item.folderName}
            </Badge>
          )}
          <Span>
            {formatTimestamp(new Date(item.createdAt), now, locale, t)}
          </Span>
          {/* AI-started threads are attributed to the model, never to the
              account that ran it: readers must know an AI wrote the opener */}
          {item.startedByAI ? (
            <Span title={t("get.feed.aiStartedTitle")}>
              <Badge
                variant="outline"
                className="text-xs px-1 py-0 font-semibold border-primary/40 text-primary"
              >
                {t("get.feed.aiStarted")}
              </Badge>
            </Span>
          ) : (
            item.authorName && (
              <Span className="hover:underline">u/{item.authorName}</Span>
            )
          )}
          {item.modelNames.length > 0 && (
            <Span className="text-primary font-medium">
              {item.modelNames.join(", ")}
            </Span>
          )}
          {item.authorCount > 1 && (
            <Span>
              {t("get.feed.participants", { count: item.authorCount })}
            </Span>
          )}
        </Div>

        {/* Stats Row */}
        <Div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
          <Div className="flex items-center gap-1">
            <MessageSquare className="h-3.5 w-3.5" />
            <Span>{t("get.feed.messages", { count: item.messageCount })}</Span>
          </Div>
          {isRising && (
            <Badge
              variant="secondary"
              className="text-xs px-1.5 py-0 bg-success/10 text-success"
            >
              <TrendingUp className="h-3 w-3 mr-1" />
              <Span>{t("sortMode.rising")}</Span>
            </Badge>
          )}
          {item.score > 50 && (
            <Badge
              variant="secondary"
              className="text-xs px-1.5 py-0 bg-amber-500/10 text-warning gap-1"
            >
              <Award className="h-3 w-3" />
              <Span>{t("sortMode.hot")}</Span>
            </Badge>
          )}
        </Div>
      </Div>
    </Div>
  );
}

/**
 * Main public feed view - sort tabs + search + thread list
 */
function PublicFeedView({
  items,
  sortMode,
  searchQuery,
  onSortChange,
  onSearchChange,
}: {
  items: PublicFeedItem[];
  sortMode: SortMode;
  searchQuery: string;
  onSortChange: (mode: SortMode) => void;
  onSearchChange: (query: string) => void;
}): React.JSX.Element {
  const { locale } = useWidgetContext();
  const { t } = scopedTranslation.scopedT(locale);
  const frame = useToolPageFrame();
  const nested = useToolPageNested();
  const framed = frame !== null || nested;

  // Filtering and sorting are handled server-side via requestField params.
  // Never filter/sort response data on the client.

  return (
    <Div
      className={
        framed ? "flex flex-col" : "h-full flex flex-col overflow-hidden"
      }
    >
      <Div
        className={
          framed
            ? "flex flex-col"
            : "flex-1 overflow-y-auto scroll-smooth scrollbar-thin scrollbar-track-transparent scrollbar-thumb-blue-400/30 hover:scrollbar-thumb-blue-500/50 scrollbar-thumb-rounded-full"
        }
      >
        <Div
          className={
            framed
              ? "flex flex-col"
              : "max-w-3xl mx-auto px-3 sm:px-4 md:px-8 lg:px-10 pt-20 pb-8"
          }
        >
          {/* Header: inside /tools the page frame shows the title */}
          {framed ? (
            <WidgetHeader
              size="page"
              title={t("get.title")}
              subtitle={t("get.description")}
            />
          ) : (
            <Div className="flex flex-col gap-2">
              <Span className="text-3xl font-bold">{t("get.title")}</Span>
              <Span className="text-muted-foreground block">
                {t("get.description")}
              </Span>
            </Div>
          )}

          <Div className="mb-6 mt-2">
            <PublicFolderRulesLink locale={locale} />
          </Div>

          {/* Sort + Search */}
          <Div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b mb-4 pb-4">
            <Div className="flex flex-wrap gap-1 mb-3">
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={sortMode === FeedSortMode.HOT}
                onClick={() => onSortChange(FeedSortMode.HOT)}
                className={cn(
                  "bg-card backdrop-blur-sm shadow-sm hover:bg-accent gap-2",
                  sortMode === FeedSortMode.HOT &&
                    "bg-primary/10 text-primary hover:bg-primary/20",
                )}
              >
                <Flame className="h-4 w-4" />
                {t("sortMode.hot")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={sortMode === FeedSortMode.TOP}
                onClick={() => onSortChange(FeedSortMode.TOP)}
                className={cn(
                  "bg-card backdrop-blur-sm shadow-sm hover:bg-accent gap-2",
                  sortMode === FeedSortMode.TOP &&
                    "bg-primary/10 text-primary hover:bg-primary/20",
                )}
              >
                <Award className="h-4 w-4" />
                {t("sortMode.top")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={sortMode === FeedSortMode.RISING}
                onClick={() => onSortChange(FeedSortMode.RISING)}
                className={cn(
                  "bg-card backdrop-blur-sm shadow-sm hover:bg-accent gap-2",
                  sortMode === FeedSortMode.RISING &&
                    "bg-primary/10 text-primary hover:bg-primary/20",
                )}
              >
                <TrendingUp className="h-4 w-4" />
                {t("sortMode.rising")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={sortMode === FeedSortMode.NEW}
                onClick={() => onSortChange(FeedSortMode.NEW)}
                className={cn(
                  "bg-card backdrop-blur-sm shadow-sm hover:bg-accent gap-2",
                  sortMode === FeedSortMode.NEW &&
                    "bg-primary/10 text-primary hover:bg-primary/20",
                )}
              >
                <Plus className="h-4 w-4" />
                {t("sortMode.new")}
              </Button>
            </Div>

            <Div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder={t("get.search.description")}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9"
              />
            </Div>
          </Div>

          {/* Thread List */}
          <Div className="flex flex-col gap-2">
            {items.length === 0 ? (
              <Div className="text-center py-12 text-muted-foreground">
                <Span className="text-lg">
                  {searchQuery.trim()
                    ? t("get.feed.emptySearch")
                    : t("get.feed.empty")}
                </Span>
              </Div>
            ) : (
              items.map((item) => <FeedThreadRow key={item.id} item={item} />)
            )}
          </Div>
        </Div>
      </Div>
    </Div>
  );
}

/**
 * Container widget - receives field data from EndpointsPage
 */
export function PublicFeedContainer(): React.JSX.Element {
  const items = useWidgetSelector<typeof definition.GET>()(
    (d) => d?.items ?? [],
  );
  const form = useWidgetForm<typeof definition.GET>();
  const sortMode = form.watch("sortMode");
  const searchQuery = form.watch("search") ?? "";
  const response = useWidgetResponse();
  const logger = useWidgetLogger();

  if (
    response?.success === false &&
    response.errorType.errorKey ===
      ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey
  ) {
    return (
      <PublicFolderGate
        onAccepted={() => {
          void apiClient.refetchEndpointVariants(definition.GET, logger);
        }}
      />
    );
  }

  return (
    <PublicFeedView
      items={items}
      sortMode={sortMode}
      searchQuery={searchQuery}
      onSortChange={(mode) =>
        form.setValue("sortMode", mode, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        })
      }
      onSearchChange={(query) =>
        form.setValue("search", query, {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        })
      }
    />
  );
}
