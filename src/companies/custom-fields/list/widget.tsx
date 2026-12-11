"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Check } from "next-vibe/ui/components/icons/Check";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";
import type { CustomFieldListResponseOutput } from "./definition";

type Field = CustomFieldListResponseOutput["fields"][number];

function yesNo(value: boolean): ReactNode {
  return value ? <Check className="size-4" aria-hidden="true" /> : null;
}

/**
 * The company's custom fields (CLI, AI and embeds; /tools shows the
 * collection view declared in the definition).
 */
export function CustomFieldListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const title = t("list.title");
  const rows = (data?.fields ?? []).map((field: Field) => ({
    id: field.id,
    cells: {
      label: <Span className="font-medium">{field.label}</Span>,
      entity: t(field.entity),
      fieldType: t(field.fieldType),
      options: field.optionsText.split("\n").filter(Boolean).join(", "),
      required: yesNo(field.required),
      column: yesNo(field.showInList),
      usage: number.format(field.usage),
    },
  }));
  const compact = (
    <Div className="flex flex-col divide-y">
      {(data?.fields ?? []).map((field: Field) => (
        <Div key={field.id} className="flex flex-col gap-1 px-3 py-2 text-sm">
          <Span className="font-medium">{field.label}</Span>
          <Span className="text-muted-foreground">
            {[
              t(field.entity),
              t(field.fieldType),
              number.format(field.usage),
            ].join(" · ")}
          </Span>
        </Div>
      ))}
    </Div>
  );
  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={title} />
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "label", label: t("fields.label") },
            { id: "entity", label: t("fields.entity") },
            { id: "fieldType", label: t("fields.fieldType") },
            { id: "options", label: t("fields.options") },
            { id: "required", label: t("fields.required") },
            { id: "column", label: t("fields.showInList") },
            { id: "usage", label: t("fields.usage"), numeric: true },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("list.empty"), message: t("list.emptyHint") }}
        />
      )}
    </WidgetShell>
  );
}
