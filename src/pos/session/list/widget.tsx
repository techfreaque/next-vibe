"use client";

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX } from "react";

import type definition from "./definition";

/** The shifts in a chat; the app shows the shared list. */
export function PosSessionListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const shifts = useWidgetValue<typeof definition.GET>()?.shifts ?? [];
  return (
    <CollectionResult
      title={t("shiftList.title")}
      description={t("shiftList.description")}
      empty={t("shiftList.empty")}
      emptyHint={t("shiftList.emptyHint")}
      rows={shifts.map((shift) => ({
        id: shift.id,
        title: shift.terminalName,
        facts: [
          shift.cashierName,
          t(shift.status),
          formatMoney(shift.salesTotal, shift.currency, locale),
        ],
      }))}
    />
  );
}
