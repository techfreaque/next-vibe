"use client";

import {
  formatDocMonth,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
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

import type definition from "./definition";

export function AccrualsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{
        label: t("list.createAction"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { companyId: form.getValues("companyId") },
            }),
          );
        },
      }}
      more={[
        {
          label: t("list.runDueAction"),
          onClick: () => {
            void import("../run/definition").then(({ default: endpoint }) =>
              push(endpoint.POST, {
                data: { companyId: form.getValues("companyId"), dryRun: true },
              }),
            );
          },
        },
      ]}
      renderCell={(column, value) =>
        column === "startMonth" && typeof value === "string"
          ? formatDocMonth(value, locale)
          : undefined
      }
    >
      {children}
    </CollectionButtons>
  );
}

/** The spread amounts in a chat; the app shows the shared list. */
export function AccrualsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.schedules ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.name,
        facts: [
          row.scheduleNumber,
          t(`kind.${row.kind}`),
          t("list.progress", {
            posted: String(row.postedCount),
            total: String(row.installmentCount),
          }),
          t(`scheduleStatus.${row.status}`),
        ],
        meta: formatMoney(row.totalAmount, row.currency, locale),
      }))}
    />
  );
}
