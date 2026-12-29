"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX, ReactNode } from "react";

import type definitions from "./definition";
import { NoticeAction } from "./enum";

function noticePill(reason: string, label: string): JSX.Element {
  return <StatusPill status={reason} label={label} variant="danger" />;
}

export function RefundNoticeControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const rows = new Map(data?.cases.map((row) => [row.caseId, row]));
  return (
    <CollectionButtons
      allowed={false}
      main={{ label: t("settle.title"), onClick: () => undefined }}
      renderCell={(...[column, , { caseId }]) => {
        const row = typeof caseId === "string" ? rows.get(caseId) : undefined;
        return column === "reason" && row
          ? noticePill(row.reason, t(row.reason))
          : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function RefundNoticeListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const locale = useWidgetLocale();
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.description")}
      rows={(data?.cases ?? []).map((row) => ({
        id: row.caseId,
        title: row.caseId,
        facts: [formatDocDate(row.since, locale)],
        badges: noticePill(row.reason, t(row.reason)),
      }))}
    />
  );
}

export function RefundNoticeSettleWidget({
  field: { children },
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const data = useWidgetValue<typeof definitions.POST>();
  const action = useWidgetForm<typeof definitions.POST>()?.watch("action");
  return (
    <WidgetShell>
      <WidgetHeader
        title={t("settle.title")}
        subtitle={t("settle.description")}
      />
      <FormAlertWidget field={{}} />
      {data ? (
        <P className="m-0 text-sm">
          {t(data.settled ? "settle.done" : "settle.queued")}
        </P>
      ) : (
        <>
          <UuidFieldWidget fieldName="caseId" field={children.caseId} />
          <SelectFieldWidget fieldName="action" field={children.action} />
          {action !== NoticeAction.RESEND && (
            <TextFieldWidget fieldName="messageId" field={children.messageId} />
          )}
          <SubmitButtonWidget<typeof definitions.POST>
            field={children.submit}
          />
        </>
      )}
    </WidgetShell>
  );
}
