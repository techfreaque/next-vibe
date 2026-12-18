"use client";

import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";

export function AgentUsageSummaryWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = toIntlLocale(useWidgetLocale());
  const isMcp = useIsMcp();
  const { push } = useWidgetNavigation();
  const formatUsd = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  });
  const formatNumber = new Intl.NumberFormat(stableIntlLocale(locale));
  const money = (usd: number | null): string =>
    usd === null ? t("unavailable") : formatUsd.format(usd);
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void import("../../usage-policy/settings/definition").then(
                ({ default: settings }) => push(settings.GET),
              );
            }}
          >
            {t("settings")}
          </Button>
        }
      />
      {!value ? (
        <LoadingBlock message={t("loading")} />
      ) : value.sources.length === 0 ? (
        <EmptyBlock title={t("empty")} />
      ) : (
        value.sources.map((row) => {
          const [kind, ...identity] = row.source.split(":");
          const label =
            kind === "api-key"
              ? t("apiKey")
              : kind === "subscription"
                ? t("subscription")
                : kind === "remote-wallet"
                  ? t("remoteSource")
                  : t("unavailable");
          return (
            <SectionGroup
              key={row.source}
              title={`${identity.join(":")} · ${label}`}
            >
              <DetailGrid columns={3}>
                <DetailField
                  label={t("runs")}
                  value={formatNumber.format(row.runs)}
                />
                <DetailField
                  label={t("listValue")}
                  value={money(row.listValueUsd)}
                />
                {kind === "remote-wallet" ? (
                  <DetailField
                    label={t("remoteCost")}
                    value={money(row.remoteWalletUsd)}
                  />
                ) : (
                  <>
                    <DetailField
                      label={t("reported")}
                      value={money(row.reportedUsd)}
                    />
                    <DetailField
                      label={t("estimated")}
                      value={money(row.estimatedUsd)}
                    />
                  </>
                )}
                {row.missingCashCosts > 0 && (
                  <DetailField
                    label={t("missingCash")}
                    value={formatNumber.format(row.missingCashCosts)}
                  />
                )}
                {row.missingListValues > 0 && (
                  <DetailField
                    label={t("missingValue")}
                    value={formatNumber.format(row.missingListValues)}
                  />
                )}
              </DetailGrid>
            </SectionGroup>
          );
        })
      )}
    </WidgetShell>
  );
}

AgentUsageSummaryWidget.cliWidget = true;
