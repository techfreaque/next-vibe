"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { formatPercent } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  buildIsoCountryOptions,
  CountryCombobox,
} from "next-vibe/unified-ui/widgets/form-fields/_shared/country-combobox";
import { type JSX, type ReactNode, useId, useMemo } from "react";

import { formatTaxRateLocation } from "../shared/format-location";
import type definition from "./definition";
import type { TaxRateListResponseOutput } from "./definition";

type TaxRate = NonNullable<TaxRateListResponseOutput["rates"]>[number];

function CountryFilter(): JSX.Element {
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const id = useId();
  const countries = useMemo(() => buildIsoCountryOptions(locale), [locale]);
  return (
    <Div className="flex flex-col gap-1">
      <Label htmlFor={id}>{t("rate.list.response.rate.country")}</Label>
      <CountryCombobox
        id={id}
        locale={locale}
        options={[
          { value: "XX", label: t("rate.list.widget.anyCountry") },
          ...countries,
        ]}
        value={form.watch("country")}
        onChange={(country) => {
          form.setValue("country", country, { shouldDirty: true });
        }}
      />
    </Div>
  );
}

/** "Standard" and "compound" say how a rate behaves on a document. */
function RateMarks({ rate }: { rate: TaxRate }): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  if (!rate.isDefault && !rate.isCompound) {
    return null;
  }
  return (
    <Span className="inline-flex flex-wrap gap-1">
      {rate.isDefault && (
        <Badge variant="secondary">{t("rate.list.widget.labelDefault")}</Badge>
      )}
      {rate.isCompound && (
        <Badge variant="outline">{t("rate.list.widget.labelCompound")}</Badge>
      )}
    </Span>
  );
}

export function TaxRateListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const rates = new Map((data?.rates ?? []).map((rate) => [rate.id, rate]));
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        data: { companyId: form.getValues("companyId") },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const country = <CountryFilter />;
  return (
    <CollectionButtons
      allowed={Boolean(data)}
      main={{ label: t("rate.list.widget.addRate"), onClick: create }}
      filterFields={{ country }}
      header={
        data?.salesExemptionNotice ? (
          <Span className="text-sm text-muted-foreground">
            {data.salesExemptionNotice}
          </Span>
        ) : undefined
      }
      renderCell={(...[column, , { id }]) => {
        const rate = typeof id === "string" ? rates.get(id) : undefined;
        if (!rate) {
          return undefined;
        }
        switch (column) {
          case "rate":
            return formatPercent(rate.rate, locale);
          case "country":
            return formatTaxRateLocation(
              rate.country,
              rate.region,
              locale,
              t("rate.list.widget.anyCountry"),
            );
          case "isDefault":
            return <RateMarks rate={rate} />;
          default:
            return undefined;
        }
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The rates in a chat and in a picker; the app shows the shared list. */
export function TaxRateListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<TaxRate>();
  const marks = (rate: TaxRate): JSX.Element => <RateMarks rate={rate} />;
  const companyId = useWidgetForm<typeof definition.GET>()?.watch("companyId");
  return (
    <CollectionResult
      title={t("rate.list.titleShort")}
      description={t("rate.list.description")}
      empty={t("rate.list.widget.empty")}
      emptyHint={data?.salesExemptionNotice || t("rate.list.widget.emptySetup")}
      rows={(data?.rates ?? []).map((rate) => ({
        id: rate.id,
        title: rate.name,
        facts: [
          companyId ? null : rate.companyName,
          t(rate.type),
          formatTaxRateLocation(
            rate.country,
            rate.region,
            locale,
            t("rate.list.widget.anyCountry"),
          ),
        ],
        meta: formatPercent(rate.rate, locale),
        badges: marks(rate),
        onClick: interactive && onPick ? (): void => onPick(rate) : undefined,
      }))}
    />
  );
}
