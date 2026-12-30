/**
 * Referral Page Transfer - Widget
 * Web: code + landing hosts + dry-run toggle, then the totals.
 * CLI/MCP: the same totals as text.
 */

"use client";

import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { Pre } from "next-vibe/ui/components/pre";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import type { ReferralPageTransferResponseOutput } from "./definition";

type TransferT = ReturnType<
  typeof useWidgetTranslation<typeof definition.POST>
>;

interface Total {
  label: string;
  value: string | number;
}

function resultTitle(
  result: ReferralPageTransferResponseOutput,
  t: TransferT,
): string {
  if (result.dryRunApplied) {
    return t("post.widget.preview");
  }
  if (result.moved === 0) {
    return t("post.widget.nothing");
  }
  return result.undone ? t("post.widget.undone") : t("post.widget.done");
}

function resultTotals(
  result: ReferralPageTransferResponseOutput,
  t: TransferT,
  locale: string,
): Total[] {
  const usd = (cents: number): string =>
    formatMoney(cents / 100, "USD", locale);
  const money: Total[] = [
    { label: t("post.response.payers"), value: result.payers },
    { label: t("post.response.payments"), value: result.payments },
    {
      label: t("post.response.revenueUsdCents"),
      value: usd(result.revenueUsdCents),
    },
    {
      label: t("post.response.commissionUsdCents"),
      value: usd(result.commissionUsdCents),
    },
  ];
  return result.undone
    ? [
        { label: t("post.response.takenBack"), value: result.moved },
        {
          label: t("post.response.keptConfirmed"),
          value: result.keptConfirmed,
        },
        ...money,
      ]
    : [
        { label: t("post.response.accounts"), value: result.accounts },
        { label: t("post.response.moved"), value: result.moved },
        {
          label: t("post.response.alreadyReferred"),
          value: result.alreadyReferred,
        },
        { label: t("post.response.ownAccounts"), value: result.ownAccounts },
        ...money,
        {
          label: t("post.response.paymentsLeftOut"),
          value: result.paymentsLeftOut,
        },
      ];
}

export function ReferralPageTransferWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();
  const children = field.children;

  const totals = result ? resultTotals(result, t, locale) : [];
  const summary = result
    ? [
        `${result.transferCode}: ${result.ownerEmail}`,
        result.movedAt
          ? t("post.widget.movedAt", { at: result.movedAt })
          : undefined,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  if (responseOnly && (isCliPlatform(platform) || platform === Platform.MCP)) {
    return (
      <Pre>
        {result
          ? [
              resultTitle(result, t),
              summary,
              ...totals.map(({ label, value }) => `${label}: ${value}`),
            ].join("\n")
          : ""}
      </Pre>
    );
  }

  return (
    <AdminForm
      title={t("post.title")}
      description={t("post.widget.hint")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.widget.submit" }}
        />
      }
      result={
        result ? (
          <Div className="flex flex-col gap-3">
            <ResultBanner
              variant={
                result.dryRunApplied || result.moved === 0 ? "info" : "success"
              }
              title={resultTitle(result, t)}
              message={summary}
            />
            <MetricGrid columns={4}>
              {totals.map(({ label, value }) => (
                <MetricCard key={label} label={label} value={value} />
              ))}
            </MetricGrid>
          </Div>
        ) : undefined
      }
    >
      <Div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <TextFieldWidget
          fieldName="code"
          field={withValue(children.code, undefined, null)}
        />
        <TextFieldWidget
          fieldName="hosts"
          field={withValue(children.hosts, undefined, null)}
        />
        <DateFieldWidget
          fieldName="from"
          field={withValue(children.from, undefined, null)}
          utcCalendarDay
        />
        <DateFieldWidget
          fieldName="to"
          field={withValue(children.to, undefined, null)}
          utcCalendarDay
        />
      </Div>
      <TextFieldWidget
        fieldName="undoMovedAt"
        field={withValue(children.undoMovedAt, undefined, null)}
      />
      <BooleanFieldWidget
        fieldName="dryRun"
        field={withValue(children.dryRun, undefined, null)}
      />
    </AdminForm>
  );
}
