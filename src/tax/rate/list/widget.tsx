"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Label } from "next-vibe/ui/components/label";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatPercent } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import {
  buildIsoCountryOptions,
  CountryCombobox,
} from "next-vibe/unified-ui/widgets/form-fields/_shared/country-combobox";
import { pickerDateFromUtcDay } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { isoDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/text-field/iso-date";
import { type JSX, useId, useMemo } from "react";

import { ReportCompanyPicker } from "@/chart-of-accounts/reports/balance-sheet/report-controls";

import { TaxTypeDB } from "../../enum";
import { formatTaxRateLocation } from "../format-location";
import type definition from "./definition";
import type { TaxRateListResponseOutput } from "./definition";

type TaxRate = NonNullable<TaxRateListResponseOutput["rates"]>[number];

export function TaxRateListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const companyId = form.watch("companyId");
  const [countryFilter, typeFilter, validOn] = form.watch([
    "country",
    "type",
    "validOn",
  ]);
  const page = form.watch("page") ?? 1;
  const pageSize = form.watch("pageSize") ?? 20;
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: panelT } = panelTranslation.scopedT(locale);
  const datesId = useId();
  const countryId = useId();
  const typeId = useId();
  const countries = useMemo(() => buildIsoCountryOptions(locale), [locale]);
  const onPick = usePickerCallback<TaxRate>();
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const refresh = (): void => {
    void read?.refetch();
  };
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: { companyId },
        popNavigationOnSuccess: 1,
        onSuccessCallback: refresh,
      }),
    );
  };
  const edit = (rate: TaxRate): void => {
    if (onPick) {
      onPick(rate);
      return;
    }
    void import("../[rateId]/update/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.PATCH, {
        urlPathParams: { rateId: rate.id },
        popNavigationOnSuccess: 1,
        onSuccessCallback: refresh,
      }),
    );
  };
  const remove = (rate: TaxRate): void => {
    void import("../[rateId]/delete/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        urlPathParams: { rateId: rate.id },
        popNavigationOnSuccess: 1,
        onSuccessCallback: refresh,
      }),
    );
  };
  const title = t("rate.list.titleShort");
  const showCompany = !companyId;
  const columns = [
    { id: "name", label: t("rate.list.response.rate.name") },
    ...(showCompany
      ? [{ id: "company", label: t("rate.list.response.rate.company") }]
      : []),
    { id: "location", label: t("rate.list.response.rate.country") },
    { id: "type", label: t("rate.list.response.rate.type") },
    { id: "rate", label: t("rate.list.response.rate.rate"), numeric: true },
    ...(!onPick && interactive
      ? [{ id: "actions", label: t("rate.list.widget.actions") }]
      : []),
  ];
  const rates = data?.rates ?? [];
  const companyIdsByName = new Map<string, Set<string>>();
  for (const { companyName, companyId: rateCompanyId } of rates) {
    const ids = companyIdsByName.get(companyName) ?? new Set<string>();
    ids.add(rateCompanyId);
    companyIdsByName.set(companyName, ids);
  }
  const rows = rates.map((row) => {
    const type = TaxTypeDB.find((value) => value === row.type);
    const name = (
      <Div className="flex flex-wrap items-center gap-2">
        {interactive ? (
          <Button
            type="button"
            variant="link"
            className="h-auto whitespace-normal p-0 text-left"
            onClick={() => edit(row)}
          >
            {row.name}
          </Button>
        ) : (
          row.name
        )}
        {row.isDefault && (
          <Badge variant="secondary">
            {t("rate.list.widget.labelDefault")}
          </Badge>
        )}
        {row.isCompound && (
          <Badge variant="outline">{t("rate.list.widget.labelCompound")}</Badge>
        )}
      </Div>
    );
    const actions = interactive && !onPick && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-label={t("rate.list.widget.actions")}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" collisionPadding={12}>
          <DropdownMenuItem onSelect={() => edit(row)}>
            {t("rate.list.widget.labelEdit")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onSelect={() => remove(row)}
          >
            {t("rate.list.widget.labelDelete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    const companyLabel =
      (companyIdsByName.get(row.companyName)?.size ?? 0) > 1
        ? `${row.companyName} · ${row.companyId.slice(0, 8)}`
        : row.companyName;
    return {
      id: row.id,
      cells: {
        name,
        actions,
        company: companyLabel,
        location: formatTaxRateLocation(
          row.country,
          row.region,
          locale,
          t("rate.list.widget.anyCountry"),
        ),
        type: type ? t(type) : row.type,
        rate: formatPercent(row.rate, locale),
      },
    };
  });
  const pages = Math.ceil((data?.total ?? 0) / pageSize);
  const resetPage = (): void => {
    form.setValue("page", 1, { shouldDirty: true });
  };
  const clearFilters = (): void => {
    form.setValue("country", undefined, { shouldDirty: true });
    form.setValue("type", undefined, { shouldDirty: true });
    form.setValue("validOn", undefined, { shouldDirty: true });
    resetPage();
  };
  const hasFilters = Boolean(countryFilter || typeFilter || validOn);
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        actions={
          !onPick &&
          interactive && (
            <Button type="button" onClick={create}>
              {t("rate.list.widget.addRate")}
            </Button>
          )
        }
      />
      {interactive && (
        <ReportCompanyPicker
          selectedId={companyId}
          onChange={(id) => {
            form.setValue("page", 1);
            form.setValue("companyId", id, { shouldDirty: true });
          }}
        />
      )}
      {interactive && !onPick && (
        <Div className="grid items-end gap-3 @xl:grid-cols-3">
          <Div className="flex flex-col gap-1">
            <Label htmlFor={countryId}>{t("rate.list.country.label")}</Label>
            <CountryCombobox
              id={countryId}
              locale={locale}
              options={[
                { value: "XX", label: t("rate.list.widget.anyCountry") },
                ...countries,
              ]}
              value={countryFilter}
              onChange={(next) => {
                form.setValue("country", next, { shouldDirty: true });
                resetPage();
              }}
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label htmlFor={typeId}>{t("rate.list.type.label")}</Label>
            <Select
              value={typeFilter ?? ""}
              onValueChange={(next) => {
                form.setValue(
                  "type",
                  TaxTypeDB.find((value) => value === next),
                  { shouldDirty: true },
                );
                resetPage();
              }}
            >
              <SelectTrigger id={typeId}>
                <SelectValue placeholder={t("rate.list.type.placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {TaxTypeDB.map((value) => (
                  <SelectItem key={value} value={value}>
                    {t(value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <Div className="flex flex-col gap-1">
            <Label htmlFor={datesId}>{t("rate.list.validOn.label")}</Label>
            <DatePicker
              id={datesId}
              locale={locale}
              value={pickerDateFromUtcDay(validOn)}
              onChange={(date) => {
                form.setValue("validOn", isoDayFromPickerDate(date), {
                  shouldDirty: true,
                });
                resetPage();
              }}
            />
          </Div>
          {hasFilters && (
            <Button
              type="button"
              className="w-fit"
              variant="ghost"
              onClick={clearFilters}
            >
              {panelT("clearAll")}
            </Button>
          )}
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            read && interactive
              ? { label: t("rate.list.widget.retry"), onClick: refresh }
              : undefined
          }
        />
      ) : !data || read?.isLoadingFresh || read?.isFetching ? (
        <Skeleton className="h-28 w-full" />
      ) : !rows.length ? (
        <EmptyBlock
          title={t("rate.list.widget.empty")}
          action={
            interactive && !onPick && hasFilters
              ? { label: panelT("clearAll"), onClick: clearFilters }
              : undefined
          }
          message={
            data.salesExemptionNotice || t("rate.list.widget.emptySetup")
          }
        />
      ) : (
        <RecordTable
          label={title}
          columns={columns}
          rows={rows}
          compact={
            <Div className="divide-y rounded-lg border bg-card">
              {rows.map(({ id, cells }) => (
                <Div key={id} className="flex min-w-0 flex-col gap-2 px-3 py-3">
                  <Div className="flex flex-wrap items-center justify-between gap-2">
                    {cells.name}
                    <Div className="flex items-center gap-2">
                      <Span className="tabular-nums font-semibold">
                        {cells.rate}
                      </Span>
                      {cells.actions}
                    </Div>
                  </Div>
                  <Span className="text-sm text-muted-foreground">
                    {[
                      showCompany ? cells.company : undefined,
                      cells.type,
                      cells.location,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Span>
                </Div>
              ))}
            </Div>
          }
        />
      )}
      {pages > 1 && interactive && (
        <Div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() =>
              form.setValue("page", page - 1, { shouldDirty: true })
            }
          >
            {t("rate.list.widget.previous")}
          </Button>
          <Span className="text-sm tabular-nums">{`${page} / ${pages}`}</Span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page >= pages}
            onClick={() =>
              form.setValue("page", page + 1, { shouldDirty: true })
            }
          >
            {t("rate.list.widget.next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}
