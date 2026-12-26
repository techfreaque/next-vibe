/**
 * Compacting Message Component
 * Displays history compacting operation with custom UI
 * Starts collapsed with animation, user can toggle to see full summary
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronUp } from "next-vibe/ui/components/icons/ChevronUp";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { Markdown } from "next-vibe/ui/components/markdown";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, useState } from "react";

import { formatCreditAmount } from "@/products/credit-money";

import type { ChatMessage } from "../../../../db";
import { scopedTranslation } from "../i18n";

interface CompactingMessageProps {
  content: string;
  isStreaming: boolean;
  isFailed?: boolean;
  compactedMessageCount?: number;
  completionTokens?: number;
  creditCost?: number;
  locale: CountryLanguage;
}

export function CompactingMessage({
  content,
  isStreaming,
  isFailed,
  compactedMessageCount,
  completionTokens,
  creditCost,
  locale,
}: CompactingMessageProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [isExpanded, setIsExpanded] = useState(false);

  const contentTokens = completionTokens ?? Math.ceil(content.length / 4);
  const numberFormat = new Intl.NumberFormat(stableIntlLocale(locale));
  const messageCountLabel =
    compactedMessageCount !== undefined && compactedMessageCount > 0
      ? `${t("tags.messages")}: ${numberFormat.format(compactedMessageCount)}`
      : null;
  const tokenCountLabel = `${t("widget.common.assistantMessageActions.tokens")}: ${numberFormat.format(contentTokens)}`;

  if (isFailed) {
    return (
      <Div className="relative border border-destructive/20 bg-gradient-to-r from-destructive/5 to-orange-500/5 rounded-lg my-2 overflow-hidden shadow-sm">
        <Div className="flex items-center gap-2 p-3">
          <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
          <Span className="text-sm font-medium text-destructive">
            {t("compacting.failed")}
          </Span>
          {messageCountLabel !== null && (
            <Badge
              variant="outline"
              className="text-xs bg-destructive/10 border-destructive/30 flex-shrink-0"
            >
              {messageCountLabel}
            </Badge>
          )}
        </Div>
      </Div>
    );
  }

  return (
    <Div className="relative border border-purple-500/20 bg-gradient-to-r from-purple-500/5 to-violet-500/5 rounded-lg my-2 overflow-hidden shadow-sm">
      {/* Header - Always visible, fixed height to prevent layout shift */}
      <Button
        variant="ghost"
        className="h-auto w-full whitespace-normal p-3 hover:bg-purple-500/10 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Div className="flex flex-wrap items-center justify-between w-full gap-x-3 gap-y-1">
          <Div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
            <Sparkles
              className={`h-4 w-4 text-purple-500 flex-shrink-0 ${isStreaming ? "animate-pulse" : ""}`}
            />
            <Span className="text-sm font-medium text-purple-700 dark:text-purple-300 min-w-0 break-words text-left">
              {isStreaming ? t("compacting.loading") : t("compacting.title")}
            </Span>
            {messageCountLabel !== null && (
              <Badge
                variant="outline"
                className="text-xs bg-purple-500/10 border-purple-500/30 flex-shrink-0"
              >
                {messageCountLabel}
              </Badge>
            )}
          </Div>

          <Div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 max-w-full ml-auto">
            {isStreaming ? (
              <Div className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                {contentTokens > 0 && (
                  <Span className="font-medium">{tokenCountLabel}</Span>
                )}
              </Div>
            ) : (
              <Span className="text-xs text-muted-foreground font-medium">
                {tokenCountLabel}
              </Span>
            )}

            {!isStreaming && creditCost !== undefined && (
              <Span className="text-xs text-muted-foreground font-medium">
                {formatCreditAmount(creditCost, locale)}{" "}
                {t("widget.common.assistantMessageActions.credits")}
              </Span>
            )}

            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </Div>
        </Div>
      </Button>

      {/* Expandable content */}
      <Div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? "opacity-100" : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <Div className="px-4 pb-4 pt-0 border-t border-purple-500/10">
          <Div className="mt-3 text-sm text-muted-foreground prose prose-sm dark:prose-invert max-w-none">
            {isStreaming && !content ? (
              <Div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <Span className="text-sm">{t("compacting.summarizing")}</Span>
              </Div>
            ) : content ? (
              <Markdown content={content} messageId="compacting" />
            ) : null}
          </Div>
        </Div>
      </Div>
    </Div>
  );
}

export function CompactingMessageRow({
  message,
  locale,
}: {
  message: ChatMessage;
  locale: CountryLanguage;
}): JSX.Element {
  const { metadata, content } = message;
  const isFailed = metadata?.compactingFailed === true;
  return (
    <CompactingMessage
      content={content ?? ""}
      isStreaming={!isFailed && (metadata?.isStreaming ?? !content)}
      isFailed={isFailed}
      compactedMessageCount={metadata?.compactedMessageCount}
      completionTokens={metadata?.completionTokens}
      creditCost={metadata?.creditCost}
      locale={locale}
    />
  );
}
