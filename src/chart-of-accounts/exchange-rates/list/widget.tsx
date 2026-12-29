"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import revaluation from "../../revaluation/definition";
import setRate from "../set/definition";
import syncEcb from "../sync-ecb/definition";
import record from "./[id]/definition";
import type definition from "./definition";
import { refreshExchangeRates } from "./shared/refresh";
import { formatExchangeRate } from "./shared/schema";

function RateSource({ source }: { source: string }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={source}
      variant={source === "MANUAL" ? "info" : "muted"}
      label={t(source === "MANUAL" ? "list.sourceManual" : "list.sourceEcb")}
    />
  );
}

function rateSource(source: string): JSX.Element {
  return <RateSource source={source} />;
}

export function ExchangeRateListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const logger = useWidgetLogger();
  const onSuccessCallback = (): void => void refreshExchangeRates(logger);
  const header = data && (
    <Div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <Span>
        {t("list.countLabel")} {data.rates.length}
      </Span>
      {data.latestDate && (
        <Span>
          {t("list.latestDate")} {formatDocDate(data.latestDate, locale)}
        </Span>
      )}
    </Div>
  );
  return (
    <CollectionButtons
      allowed
      main={{
        label: t("list.syncEcbAction"),
        onClick: () =>
          push(syncEcb.POST, { renderInModal: true, onSuccessCallback }),
      }}
      more={[
        {
          label: t("list.setManualAction"),
          onClick: () =>
            push(setRate.POST, { renderInModal: true, onSuccessCallback }),
        },
        {
          label: t("list.revalueAction"),
          onClick: () => push(revaluation.POST, {}),
        },
      ]}
      header={header}
      renderCell={(column, value) => {
        if (column === "source" && typeof value === "string") {
          return rateSource(value);
        }
        return column === "rate" && typeof value === "number"
          ? formatExchangeRate(value, locale)
          : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function ExchangeRateListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint=""
      rows={(data?.rates ?? []).map((row) => ({
        id: row.id,
        title: `${row.baseCurrency} / ${row.quoteCurrency}`,
        facts: [formatDocDate(row.rateDate, locale)],
        meta: formatExchangeRate(row.rate, locale),
        badges: rateSource(row.source),
        onClick: interactive
          ? () => push(record.GET, { urlPathParams: { id: row.id } })
          : undefined,
      }))}
    />
  );
}
