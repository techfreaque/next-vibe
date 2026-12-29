"use client";

import { Div } from "next-vibe/ui/components/div";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import definition from "./definition";
import { FilingKind } from "./enum";
import type { FilingSelection } from "./shared/filing-selection";
import { TaxPeriodSelect } from "./shared/period-select";

export function FilingsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const period = form.watch("period");
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canOperate}
      main={{
        label: t("draft.title"),
        onClick: () =>
          push(definition.POST, {
            data: {
              companyId: form.getValues("companyId"),
              period: period || undefined,
              kind:
                data?.supportsControl && period
                  ? FilingKind.CONTROL
                  : FilingKind.VAT,
            },
          }),
      }}
      header={
        <Div className="my-3 max-w-64">
          <TaxPeriodSelect
            label={t("fields.period")}
            emptyLabel={t("list.clearPeriod")}
            locale={locale}
            value={period}
            onChange={(next) => {
              form.setValue("period", next, { shouldDirty: true });
              form.setValue("page", 1, { shouldDirty: true });
            }}
          />
        </Div>
      }
    >
      {children}
    </CollectionButtons>
  );
}

/** The filings in a chat, or to choose one from; the app shows the shared list. */
export function FilingsWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const pick = usePickerCallback<FilingSelection>();
  const filings = useWidgetValue<typeof definition.GET>()?.filings ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={filings.map(
        ({ id, companyId, name, artifactSha256, ...filing }) => ({
          id,
          title: name,
          facts: [
            filing.formCode,
            formatDocDate(filing.createdAt, locale),
            t(filing.status),
          ],
          onClick: pick
            ? (): void => pick({ id, companyId, name, artifactSha256 })
            : undefined,
        }),
      )}
    />
  );
}
