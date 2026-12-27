"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { Span } from "next-vibe/ui/components/span";
import { Ul } from "next-vibe/ui/components/ul";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

const tones = {
  incoming: "border-border bg-card",
  outgoing: "border-primary/25 bg-primary/5",
  note: "border-warning/40 border-dashed bg-warning/5",
};

interface ConversationEntry {
  id: string;
  author: string;
  recipient?: string;
  date: Date | string;
  body?: string;
  tone?: keyof typeof tones;
  footer?: ReactNode;
}

export function Conversation({
  messages,
  locale,
  compact = false,
}: {
  messages: readonly ConversationEntry[];
  locale: CountryLanguage;
  compact?: boolean;
}): JSX.Element {
  return (
    <Ul className={cn("flex min-w-0 flex-col", compact ? "gap-1" : "gap-2")}>
      {messages.map((message) => (
        <Li
          key={message.id}
          className={cn(
            "flex min-w-0 flex-col gap-1.5",
            !compact && "rounded-xl border px-4 py-3",
            !compact && tones[message.tone ?? "incoming"],
          )}
        >
          <Div className="flex flex-row flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <Span className="text-sm font-semibold [overflow-wrap:anywhere]">
              {message.author}
            </Span>
            <Span className="text-xs text-muted-foreground">
              {formatTimestamp(message.date, locale)}
            </Span>
          </Div>
          {message.recipient && (
            <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
              {message.recipient}
            </Span>
          )}
          <Span className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {message.body}
          </Span>
          {message.footer}
        </Li>
      ))}
    </Ul>
  );
}
