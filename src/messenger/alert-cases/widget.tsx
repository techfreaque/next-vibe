"use client";

/**
 * Alerts as the mail shows them: what happens, why, what to do. Open cases
 * first, each with its history. The screen that owns the topic embeds it.
 */

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ExternalLink } from "next-vibe/ui/components/link";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { AlertCase } from "./definition";
import { AlertCaseState } from "./enum";

function CaseCard({ alert }: { alert: AlertCase }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const dateTime = new Intl.DateTimeFormat(toIntlLocale(useWidgetLocale()), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <Div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <Div className="flex flex-col gap-1">
        <Div className="flex flex-row flex-wrap items-center gap-2">
          <StatusPill
            status={alert.state}
            label={t(alert.state)}
            variant={
              alert.state === AlertCaseState.OPEN ? "warning" : "success"
            }
          />
          <Span className="text-sm text-muted-foreground">
            {`${t(alert.kind)} · ${dateTime.format(new Date(alert.openedAt))}`}
          </Span>
        </Div>
        <Span className="font-semibold">{alert.subject}</Span>
        <P className="text-sm">{alert.summary}</P>
      </Div>
      <DetailGrid>
        {(alert.effects ?? []).map(({ label, value, normal }) => (
          <DetailField
            key={label}
            label={label}
            value={
              normal
                ? `${value} (${t("mail.normal", { value: normal })})`
                : value
            }
          />
        ))}
      </DetailGrid>
      <Div className="flex flex-col gap-1 text-sm">
        <Span className="font-semibold">{t("mail.cause")}</Span>
        <Span>{alert.cause.text}</Span>
        {(alert.cause.proof ?? []).map((line) => (
          <Span key={line} className="text-muted-foreground">
            {line}
          </Span>
        ))}
      </Div>
      {(alert.steps ?? []).length > 0 && (
        <Div className="flex flex-col gap-2 text-sm">
          <Span className="font-semibold">{t("mail.steps")}</Span>
          {alert.steps.map((step, index) => (
            <Div
              key={step.title}
              className="flex flex-col gap-1 rounded-md bg-muted p-3"
            >
              <Span className="font-medium">
                {`${index + 1}. ${step.done ? t("mail.done", { step: step.title }) : step.title}`}
              </Span>
              <Span>{step.effect}</Span>
              {step.undo && <Span>{t("mail.undo", { how: step.undo })}</Span>}
              {step.command && (
                <Span className="font-mono text-xs [overflow-wrap:anywhere]">
                  {step.command}
                </Span>
              )}
              {step.link && (
                <ExternalLink href={step.link.href}>
                  {step.link.label}
                </ExternalLink>
              )}
            </Div>
          ))}
        </Div>
      )}
      {alert.ifNothing && (
        <Div className="flex flex-col gap-1 text-sm">
          <Span className="font-semibold">{t("mail.ifNothing")}</Span>
          <Span>{alert.ifNothing}</Span>
        </Div>
      )}
      <SectionGroup title={t("widget.history")} collapsible defaultOpen={false}>
        <Div className="flex flex-col gap-1 text-sm">
          {(alert.history ?? []).map(({ event, at }) => (
            <Span key={`${event}${String(at)}`}>
              {`${dateTime.format(new Date(at))} · ${t(event)}`}
            </Span>
          ))}
        </Div>
        <DetailGrid className="mt-3">
          {(alert.details ?? []).map(({ label, value }) => (
            <DetailField key={label} label={label} value={value} />
          ))}
          <DetailField label={t("fields.id")} value={alert.id} mono />
        </DetailGrid>
      </SectionGroup>
    </Div>
  );
}

export function AlertCasesWidget({
  field,
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} subtitle={t("description")} />
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectFieldWidget fieldName="state" field={field.children.state} />
          <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        </Div>
      )}
      {data && (data.cases ?? []).length === 0 && (
        <EmptyBlock title={t("empty")} />
      )}
      {(data?.cases ?? []).map((alert) => (
        <CaseCard key={alert.id} alert={alert} />
      ))}
    </WidgetShell>
  );
}
