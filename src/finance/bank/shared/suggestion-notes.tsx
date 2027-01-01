"use client";

import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import type { z } from "zod";

import { scopedTranslation } from "../i18n";
import type { autoMatchItemSchema } from "./schemas";

/** What a suggested match does besides paying: its discount, or what stops it. */
export function SuggestionNotes({
  item,
}: {
  item: Pick<
    z.infer<typeof autoMatchItemSchema>,
    "discount" | "currency" | "blockedAccount"
  >;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <>
      {item.discount ? (
        <Span className="text-xs text-muted-foreground">
          {t("autoMatch.withDiscount", {
            amount: formatMoney(item.discount, item.currency, locale),
          })}
        </Span>
      ) : null}
      {item.blockedAccount && (
        <Span className="whitespace-normal text-xs text-warning">
          {t(`autoMatch.blocked.${item.blockedAccount.use}`, {
            code: item.blockedAccount.code,
          })}
        </Span>
      )}
    </>
  );
}
