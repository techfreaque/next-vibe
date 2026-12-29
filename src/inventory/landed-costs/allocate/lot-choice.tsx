"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useState } from "react";

import lotsDefinition from "../../lots/list/definition";
import { parseLotRefs } from "../allocation";
import { scopedTranslation } from "../i18n";
import { lotRefsText } from "./lot-text";

/** The received batches of a company, ticked instead of typed. */
export function LotChoice({
  companyId,
  byWeight,
  value,
  onChange,
}: {
  companyId?: string;
  byWeight: boolean;
  value?: string;
  onChange: (text: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const [search, setSearch] = useState("");
  const chosen = Object.fromEntries(
    (parseLotRefs(value) ?? []).map(({ ref, weight }) => [ref, weight]),
  );
  const [prefilled] = useState(() => new Set(Object.keys(chosen)));
  const query = useApiQuery({
    endpoint: lotsDefinition.GET,
    requestData: { companyId },
    options: { enabled: Boolean(companyId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const result = query.response;
  const lots =
    result?.success && result.data.scopeCompanyId === companyId
      ? result.data.lots
      : undefined;
  const save = (next: Record<string, number | null>): void =>
    onChange(lotRefsText(next));
  const words = search.trim().toLowerCase();
  const shown = (lots ?? [])
    .filter(
      (lot) =>
        Object.hasOwn(chosen, lot.id) ||
        `${lot.lotNumber} ${lot.productName} ${lot.sourceReference ?? ""}`
          .toLowerCase()
          .includes(words),
    )
    .toSorted(
      (left, right) =>
        Number(prefilled.has(right.id)) - Number(prefilled.has(left.id)),
    );
  return (
    <Div className="flex flex-col gap-2 @lg:col-span-2">
      <Label
        htmlFor={lots && lots.length > 6 ? "landed-lots-search" : undefined}
      >
        {t("allocate.lotsQuestion")}
      </Label>
      {lots && lots.length > 6 && (
        <Input
          id="landed-lots-search"
          type="text"
          value={search}
          placeholder={t("allocate.lotsSearch")}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
      {companyId && query.isFetching && !lots && <LoadingBlock />}
      {result?.success === false && (
        <ResultBanner
          variant="danger"
          title={t("errors.server.title")}
          message={result.message}
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void query.refetch();
            }}
          >
            {t("allocate.retry")}
          </Button>
        </ResultBanner>
      )}
      {lots?.length === 0 && <EmptyBlock title={t("allocate.noLotsYet")} />}
      {lots && lots.length > 0 && shown.length === 0 && (
        <EmptyBlock title={t("allocate.noMatchingLots")} />
      )}

      <Div className="flex max-h-80 flex-col divide-y overflow-y-auto rounded-lg border empty:hidden">
        {shown.map((lot) => {
          const on = Object.hasOwn(chosen, lot.id);
          const id = `landed-lot-${lot.id}`;
          return (
            <Div key={lot.id} className="flex items-center gap-3 px-3 py-2">
              <Checkbox
                id={id}
                checked={on}
                onCheckedChange={(checked) => {
                  const { [lot.id]: before, ...rest } = chosen;
                  save(checked ? { ...rest, [lot.id]: before ?? null } : rest);
                }}
              />
              <Label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                <Span className="block break-words text-sm font-medium">
                  {lot.productName}
                </Span>
                <Span className="block break-words text-xs font-normal text-muted-foreground">
                  {t("allocate.lotLine", {
                    lot: lot.lotNumber,
                    date: formatDocDate(lot.receivedAt, locale),
                    left: lot.remainingQty,
                    received: lot.initialQty,
                    value: formatMoney(lot.totalValue, lot.currency, locale),
                  })}
                </Span>
              </Label>
              {on && byWeight && (
                <DecimalInput
                  aria-label={t("allocate.weight", { lot: lot.lotNumber })}
                  className="w-28"
                  placeholder={t("enums.method.weight")}
                  presentation="quantity"
                  locale={locale}
                  value={chosen[lot.id]}
                  onChange={(weight) => save({ ...chosen, [lot.id]: weight })}
                  onClear={() => save({ ...chosen, [lot.id]: null })}
                />
              )}
            </Div>
          );
        })}
      </Div>
    </Div>
  );
}
