"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ListItem } from "next-vibe/ui/components/list-item";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";
import { NoticeAction } from "./enum";

export function RefundNoticeListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
  });
  return (
    <WidgetShell>
      <WidgetHeader
        title={t("list.title")}
        subtitle={t("list.description")}
      />
      <FormAlertWidget field={{}} />
      {data?.cases.length === 0 && (
        <P className="m-0 text-sm">{t("list.empty")}</P>
      )}
      {data?.cases.map(({ caseId, reason, since }) => (
        <ListItem
          key={caseId}
          title={caseId}
          subtitle={date.format(new Date(since))}
          badges={
            <StatusPill status={reason} label={t(reason)} variant="danger" />
          }
          meta={
            interactive ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={async () => {
                  const { default: endpoints } = await import("./definition");
                  navigation.push(endpoints.POST, { data: { caseId } });
                }}
              >
                {t("settle.title")}
              </Button>
            ) : undefined
          }
        />
      ))}
    </WidgetShell>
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
            <TextFieldWidget
              fieldName="messageId"
              field={children.messageId}
            />
          )}
          <SubmitButtonWidget<typeof definitions.POST>
            field={children.submit}
          />
        </>
      )}
    </WidgetShell>
  );
}
