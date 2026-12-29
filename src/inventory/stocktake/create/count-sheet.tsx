"use client";

import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { parseDecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-value";
import { type JSX, useId, useMemo, useState } from "react";
import { z } from "zod";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";
import productList from "@/products/catalog/list/definition";

import stockList from "../../stock/list/definition";
import type definitions from "./definition";

const pickedProductSchema = z.object({ id: z.uuid(), name: z.string() });

interface SheetRow {
  productId: string;
  name: string;
  sku: string | null;
  expected: number;
  unitCost: number;
}

/** From this many products on a search is quicker than scrolling. */
const SEARCH_FROM = 12;

/** The day the count is for; today unless the shelf was counted earlier. */
export function CountDate(): JSX.Element {
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const id = useId();
  const value = form.watch("asOfDate");
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{t("fields.asOfDate")}</Label>
      <DatePicker
        id={id}
        value={value ? new Date(`${value}T00:00:00`) : undefined}
        onChange={(date) => {
          const day = formatAccountingDateInput(date);
          if (day) {
            form.setValue("asOfDate", day, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }
        }}
        locale={locale}
      />
    </Div>
  );
}

/** Every product of the warehouse with what should be there and what is. */
export function CountSheet({
  companyId,
  warehouseId,
}: {
  companyId: string;
  warehouseId: string;
}): JSX.Element {
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const [counts, setCounts] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [found, setFound] = useState<SheetRow[]>([]);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<string>();
  const [uncountedOnly, setUncountedOnly] = useState(false);

  const options = useMemo(
    () => ({ read: { initialState: { companyId, warehouseId } } }),
    [companyId, warehouseId],
  );
  const read = useEndpoint(stockList, options, logger, user).read;
  const levels = (read?.data?.stockLevels ?? []).filter(
    (level) => level.warehouseId === warehouseId,
  );
  const currency = form.watch("currency") ?? levels[0]?.currency ?? "EUR";
  const stocked: SheetRow[] = levels.map((level) => ({
    productId: level.productId,
    name: level.productName ?? level.sku ?? level.productId,
    sku: level.sku ?? null,
    expected: level.quantityOnHand,
    unitCost: level.unitCost ?? 0,
  }));
  const rows = [
    ...stocked,
    ...found.filter(
      (row) => !stocked.some((item) => item.productId === row.productId),
    ),
  ];
  const countOf = (raw: string | undefined): number | undefined => {
    const value = raw ? parseDecimalInput(raw, locale, "quantity") : undefined;
    return typeof value === "number" && value >= 0 ? value : undefined;
  };
  const save = (
    nextCounts: Record<string, string>,
    nextReasons: Record<string, string>,
  ): void => {
    setCounts(nextCounts);
    setReasons(nextReasons);
    form.setValue(
      "lines",
      rows.flatMap((row) => {
        const countedQty = countOf(nextCounts[row.productId]);
        return countedQty === undefined
          ? []
          : [
              {
                productId: row.productId,
                countedQty,
                reason: nextReasons[row.productId]?.trim() || undefined,
              },
            ];
      }),
      { shouldDirty: true },
    );
  };

  const counted = rows.flatMap((row) => {
    const value = countOf(counts[row.productId]);
    return value === undefined ? [] : [{ row, value }];
  });
  const difference = counted.reduce(
    (sum, { row, value }) => sum + (value - row.expected) * row.unitCost,
    0,
  );
  const needle = search.trim().toLowerCase();
  const visible = rows.filter(
    (row) =>
      (!uncountedOnly ||
        row.productId === editingProduct ||
        countOf(counts[row.productId]) === undefined) &&
      (!needle || [row.name, row.sku].join(" ").toLowerCase().includes(needle)),
  );
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });

  const addProduct = (): void => {
    navigation.push(productList.GET, {
      data: { filters: { companyId } },
      renderInModal: true,
      pickerLabelField: "name",
      pickerCallback: (selection) => {
        const picked = pickedProductSchema.safeParse(selection);
        if (picked.success) {
          setFound((current) => [
            ...current.filter((row) => row.productId !== picked.data.id),
            {
              productId: picked.data.id,
              name: picked.data.name,
              sku: null,
              expected: 0,
              unitCost: 0,
            },
          ]);
        }
      },
    });
  };

  if (!read?.data) {
    return <LoadingBlock />;
  }

  return (
    <Div className="flex min-w-0 flex-col gap-3">
      <Div className="flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between">
        <P className="text-sm text-muted-foreground">
          {t(rows.length > 0 ? "create.countHint" : "create.noStock")}
        </P>
        {rows.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() =>
              save(
                Object.fromEntries(
                  rows.map((row) => [
                    row.productId,
                    counts[row.productId] || number.format(row.expected),
                  ]),
                ),
                reasons,
              )
            }
          >
            {t("create.allMatch")}
          </Button>
        )}
      </Div>
      {rows.length > 0 && (
        <Button
          type="button"
          variant={uncountedOnly ? "secondary" : "outline"}
          aria-pressed={uncountedOnly}
          size="sm"
          className="self-start"
          onClick={() => {
            setEditingProduct(undefined);
            setUncountedOnly((current) => !current);
          }}
        >
          {t("create.uncountedOnly")}
        </Button>
      )}
      {rows.length >= SEARCH_FROM && (
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder={t("create.searchProducts")}
          aria-label={t("create.searchProducts")}
        />
      )}
      {rows.length > 0 && visible.length === 0 && (
        <EmptyBlock size="compact" title={t("create.noMatchingRows")} />
      )}
      {visible.length > 0 && (
        <Div className="divide-y rounded-lg border">
          {visible.map((row) => {
            const value = countOf(counts[row.productId]);
            const gap = value === undefined ? 0 : value - row.expected;
            return (
              <Div
                key={row.productId}
                className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-4 gap-y-2 px-4 py-3 @2xl:grid-cols-[minmax(0,2fr)_7rem_7rem_minmax(0,1.5fr)]"
              >
                <Div className="min-w-0">
                  <P className="text-sm font-medium [overflow-wrap:anywhere]">
                    {row.name}
                  </P>
                  <P className="text-xs text-muted-foreground">
                    {[
                      row.sku,
                      `${t("fields.systemQty")}: ${number.format(row.expected)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </P>
                </Div>
                <Input
                  value={counts[row.productId] ?? ""}
                  keyboardType="decimal-pad"
                  onFocus={() => setEditingProduct(row.productId)}
                  aria-invalid={
                    Boolean(counts[row.productId]) && value === undefined
                  }
                  className={
                    counts[row.productId] && value === undefined
                      ? "border-destructive text-right tabular-nums"
                      : "text-right tabular-nums"
                  }
                  placeholder={t("fields.countedQty")}
                  aria-label={`${t("fields.countedQty")}: ${row.name}`}
                  onChangeText={(next) =>
                    save({ ...counts, [row.productId]: next }, reasons)
                  }
                />
                {gap !== 0 && (
                  <>
                    <Span
                      className={
                        gap < 0
                          ? "text-sm font-medium tabular-nums text-destructive"
                          : "text-sm font-medium tabular-nums text-success"
                      }
                    >
                      {`${gap > 0 ? "+" : ""}${number.format(gap)}`}
                    </Span>
                    <Input
                      value={reasons[row.productId] ?? ""}
                      placeholder={t("placeholders.reason")}
                      aria-label={`${t("fields.reason")}: ${row.name}`}
                      onChangeText={(next) =>
                        save(counts, { ...reasons, [row.productId]: next })
                      }
                    />
                  </>
                )}
              </Div>
            );
          })}
        </Div>
      )}
      <Div className="flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={addProduct}
        >
          <Plus className="mr-1 h-4 w-4" />
          {t("create.addLine")}
        </Button>
        {counted.length > 0 && (
          <P className="text-sm font-medium tabular-nums">
            {t("create.summary", {
              count: String(counted.length),
              total: String(rows.length),
              value: formatMoney(difference, currency, locale),
            })}
          </P>
        )}
      </Div>
    </Div>
  );
}
