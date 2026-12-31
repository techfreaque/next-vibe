"use client";

import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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

export function ProvisionsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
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
          label: t("badDebt.titleShort"),
          everybody: true,
          onClick: () => {
            void import("../bad-debt/definition").then(
              ({ default: endpoint }) =>
                push(endpoint.GET, {
                  data: { companyId: form.getValues("companyId") },
                }),
            );
          },
        },
      ]}
    >
      {children}
    </CollectionButtons>
  );
}

/** The provisions in a chat; the app shows the shared list. */
export function ProvisionsListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const rows = useWidgetValue<typeof definition.GET>()?.provisions ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={rows.map((row) => ({
        id: row.id,
        title: row.title,
        facts: [
          row.provisionNumber,
          t(`kind.${row.kind}`),
          t(`status.${row.status}`),
        ],
        meta: formatMoney(row.originalAmount, row.currency, locale),
      }))}
    />
  );
}
