"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { VendorCreditActionPage } from "../../../action-page";
import { VendorCreditStatus } from "../../../enum";
import type definition from "./definition";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function VendorCreditLineRemoveWidget(_props: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const creditNoteId = form?.watch("creditNoteId") ?? "";
  const lineId = form?.watch("lineId") ?? "";

  return (
    <VendorCreditActionPage
      creditNoteId={creditNoteId}
      title={t("lineRemove.title")}
      consequence={t("lineRemove.widget.consequence")}
      tone="warning"
      allowed={(note) =>
        note.canWrite &&
        note.status === VendorCreditStatus.DRAFT &&
        note.lines.some(({ id }) => id === lineId)
      }
      blockedMessage={t("errors.notDraft")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "lineRemove.widget.submit" }}
        />
      }
      done={data?.note !== undefined}
      doneTitle={t("lineRemove.success.title")}
      doneMessage={t("lineRemove.success.description")}
    >
      {(note) => {
        const line = note.lines.find(({ id }) => id === lineId);
        return line ? (
          <Div className="flex items-baseline justify-between gap-3 text-sm">
            <Span className="[overflow-wrap:anywhere]">{line.description}</Span>
            <Span className="shrink-0 tabular-nums">
              {formatMoney(line.lineTotal, note.currency, locale)}
            </Span>
          </Div>
        ) : null;
      }}
    </VendorCreditActionPage>
  );
}
