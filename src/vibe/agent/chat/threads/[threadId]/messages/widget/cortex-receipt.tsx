"use client";

import { scopedTranslation } from "next-vibe/agent/cortex/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type { ChatMessage } from "../../../../db";

/**
 * What the server counted for this answer. Opens the rules the chat follows.
 */
export function CortexReceipt({
  messages,
  threadId,
  locale,
}: {
  messages: ChatMessage[];
  threadId: string;
  locale: CountryLanguage;
}): JSX.Element | null {
  const { push: navigate } = useWidgetNavigation();
  const receipt = messages.findLast(
    (message) => message.metadata?.cortexReceipt,
  )?.metadata?.cortexReceipt;
  if (!receipt) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { filesRead, filesTotal, filesChanged, rules, ruleRecordId } = receipt;
  const parts = [
    t("receipt.read", { read: filesRead, total: filesTotal }),
    t("receipt.changed", { count: filesChanged }),
    t("receipt.rules", { count: rules }),
  ];
  return (
    <Button
      variant="ghost"
      size="unset"
      title={t("receipt.title")}
      className="flex h-auto max-w-full items-start justify-start gap-1.5 whitespace-normal rounded px-2 py-0.5 text-left text-xs font-normal text-muted-foreground hover:text-foreground"
      onClick={(): void => {
        void (async (): Promise<void> => {
          const definition = await import(
            "next-vibe/agent/cortex/rules/definition"
          );
          navigate(definition.default.GET, {
            data: { threadId, answerRecord: ruleRecordId ?? "none" },
            renderInModal: true,
          });
        })();
      }}
    >
      <Pin className="mt-0.5 h-3 w-3 shrink-0" />
      <Span className="flex min-w-0 flex-wrap gap-x-1">
        {parts.map((part, index) => (
          <Span key={part}>
            {index < parts.length - 1 ? `${part} ·` : part}
          </Span>
        ))}
      </Span>
    </Button>
  );
}
