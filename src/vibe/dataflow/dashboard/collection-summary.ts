import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { z } from "zod";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { type ResponseType, success } from "../../core/route/response.schema";
import type { WidgetData } from "../../core/utils/json";
import type { EndpointLogger } from "../../logger/types";
import { toDayKey } from "../../unified-ui/analytics/window";
import { scopedTranslation } from "../../unified-ui/templates/collection/i18n";
import {
  type ResourceColumnSum,
  type ResourceFooterCell,
  type ResourceFooterTotals,
  resourceFooterTotals,
  type ResourceSumValue,
  toResourceDecimal,
} from "../../unified-ui/templates/collection/list-totals";
import type { SenseActor } from "../engine/executor";
import type { GraphNodeConfig } from "../graph/schema";
import type { TimeRange } from "../shared/fields";
import type { SenseLink, SenseResult } from "../views/contracts/schema";
import { context, numberColumn, statusColumn, textColumn } from "./figures";
import { SenseDashboardRepository } from "./repository";
import type { DashboardView, SensePeriod } from "./schema";

type Records = Extract<SenseResult, { kind: "records" }>;

export interface CollectionSummaryRequest {
  companyId?: string;
  figures?: string[];
  inheritCollection?: boolean;
  range?: TimeRange;
  period?: SensePeriod;
  editing?: boolean;
}

interface InheritedCollectionSummary {
  alias: string;
  companyId: string | null;
  actorId: string | undefined;
  report: Record<string, WidgetData>;
  summary: Records;
}

declare global {
  var __vibeCollectionSummary:
    | AsyncLocalStorage<InheritedCollectionSummary>
    | undefined;
}

function inheritedSummary(): AsyncLocalStorage<InheritedCollectionSummary> {
  globalThis.__vibeCollectionSummary ??= new AsyncLocalStorage();
  return globalThis.__vibeCollectionSummary;
}

/** The stock view's filters are inherited until someone chooses a block period. */
export function collectionSummaryPeriod(
  request: CollectionSummaryRequest,
): TimeRange | undefined {
  return request.figures?.length && !request.inheritCollection
    ? request.range
    : undefined;
}

/** Legacy list filters use inclusive calendar days. */
export function collectionSummaryDays(range: TimeRange): {
  from: string;
  to: string;
} {
  return {
    from: toDayKey(range.from),
    to: toDayKey(new Date(range.to.getTime() - 1)),
  };
}

export interface CollectionSummaryResponse {
  collectionSummary?: Records;
  dashboardView?: DashboardView;
}

export function collectionSummaryResult({
  amounts,
  counts = [],
  labels,
  currencyLink,
  currencyPrecision,
  locale,
  range,
  supportsPeriod,
}: {
  amounts?: ResourceFooterTotals;
  counts?: readonly {
    key: string;
    label: string;
    value: number;
    tone?: Records["rows"][number]["tone"];
  }[];
  labels?: Readonly<Record<string, string>>;
  currencyLink?: (currency: string) => SenseLink | undefined;
  currencyPrecision?: number;
  locale: CountryLanguage;
  range?: TimeRange;
  supportsPeriod?: true;
}): Records {
  const { t } = scopedTranslation.scopedT(locale);
  const sums = Object.entries(amounts?.cells ?? {});
  const byCurrency = new Map<string, Records["rows"][number]>();
  const showScope = amounts?.scope === "mixed" || amounts?.scope === "page";
  const withCurrency = sums.some(([, { sums: values }]) =>
    values.some(({ currency }) => currency),
  );
  for (const [metric, { scope, sums: values }] of sums) {
    for (const { amount, currency } of values) {
      const key = `${scope}:${currency ?? "number"}`;
      const row: Records["rows"][number] = byCurrency.get(key) ?? {
        key,
        cells: {
          label: currency ?? t("filteredTotal"),
          currency: currency ?? null,
          scope: showScope
            ? t(scope === "page" ? "totalPage" : "totalAll")
            : null,
        },
        link: currency ? currencyLink?.(currency) : undefined,
      };
      row.cells[`sum.${metric}`] = amount;
      byCurrency.set(key, row);
    }
  }
  // A lone count belongs beside the amounts it stands for, not in a row of dashes.
  const [amountRow] = byCurrency.values();
  const besideAmounts =
    counts.length === 1 && !counts[0].tone && byCurrency.size === 1;
  if (besideAmounts) {
    amountRow.cells.count = counts[0].value;
  }
  const rows: Records["rows"] = [
    ...(besideAmounts ? [] : counts).map(({ key, label, value, tone }) => ({
      key,
      cells: { label, count: value },
      tone,
    })),
    ...byCurrency.values(),
  ];
  return {
    kind: "records",
    columns: [
      textColumn(
        "label",
        withCurrency && (counts.length === 0 || besideAmounts)
          ? t("currency")
          : t("filteredTotal"),
      ),
      ...(showScope ? [textColumn("scope", t("totalAll"))] : []),
      ...sums.map(([metric, { sums: values }]) => ({
        ...numberColumn(`sum.${metric}`, labels?.[metric] ?? metric),
        ...(values.some(({ currency }) => currency)
          ? {
              currencyColumn: "currency",
              ...(currencyPrecision === undefined
                ? {}
                : {
                    unit: {
                      kind: "money" as const,
                      currency: "USD",
                      precision: currencyPrecision,
                      scale: "decimal" as const,
                    },
                  }),
            }
          : {}),
      })),
      ...(withCurrency ? [textColumn("currency", "")] : []),
      ...(counts.length
        ? [
            counts.some(({ tone }) => tone)
              ? statusColumn("count", t("recordCount"), { kind: "count" })
              : numberColumn("count", t("recordCount")),
          ]
        : []),
    ],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    ...(supportsPeriod ? { supportsPeriod } : {}),
    ...context({ range }),
  };
}

/** A collection's own filtered result supplies its one editable summary block. */
export async function openCollectionSummary<
  T extends Record<string, WidgetData>,
>({
  read,
  responseSchema,
  request,
  alias,
  title,
  actor,
  companyId,
  canShare = false,
  sourceParams,
  logger,
  result,
}: {
  read: () => Promise<ResponseType<T>>;
  responseSchema: z.ZodType<T>;
  request: CollectionSummaryRequest;
  alias: string;
  title: string;
  actor: SenseActor;
  companyId: (data: T) => string | null;
  /** Whether the viewer may set the layout for the whole company. */
  canShare?: boolean | ((data: T) => boolean | Promise<boolean>);
  sourceParams?: GraphNodeConfig["params"];
  logger: EndpointLogger;
  result: (data: T) => Records;
}): Promise<ResponseType<T & CollectionSummaryResponse>> {
  const inherited = request.inheritCollection && inheritedSummary().getStore();
  if (
    request.figures?.includes("collectionSummary") &&
    inherited &&
    inherited.alias === alias &&
    actor.user.id &&
    inherited.actorId === actor.user.id &&
    inherited.companyId === (request.companyId ?? null)
  ) {
    const data = responseSchema.safeParse(inherited.report);
    if (data.success) {
      return success({ ...data.data, collectionSummary: inherited.summary });
    }
  }

  const report = await read();
  if (!report.success) {
    return report;
  }
  if (request.figures?.length) {
    return success({
      ...report.data,
      collectionSummary: request.figures.includes("collectionSummary")
        ? result(report.data)
        : undefined,
    });
  }

  const scope = companyId(report.data);
  const view = await inheritedSummary().run(
    {
      alias,
      companyId: scope,
      actorId: actor.user.id,
      report: report.data,
      summary: result(report.data),
    },
    async () =>
      SenseDashboardRepository.open({
        shipped: {
          dashboard: alias,
          sources: [alias],
          blocks: [
            {
              id: "collectionSummary",
              source: { tool: alias, figure: "collectionSummary" },
              display: "table",
              width: 12,
            },
          ],
        },
        title,
        actor,
        companyId: scope,
        canShare:
          typeof canShare === "function"
            ? await canShare(report.data)
            : canShare,
        period: request.period,
        editing: request.editing,
        sourceParams,
        defaultSourceParams: { inheritCollection: true },
        logger,
      }),
  );
  return view.success
    ? success({ ...report.data, dashboardView: view.data.view })
    : view;
}

/** Apply the same full-filter or page scope and decimal sums as the record footer. */
export function collectionSummaryAmounts<
  Row extends Record<string, WidgetData>,
>(
  rows: readonly Row[],
  total: number,
  columns: readonly {
    id: keyof Row & string;
    key?: string;
    pageOnly?: true;
    currency: keyof Row & string;
    server?: readonly ResourceColumnSum[];
  }[],
): ResourceFooterTotals | undefined {
  const sums = resourceFooterTotals({
    columns: columns.map(({ id, key, server }) => ({ id: key ?? id, server })),
    rows: rows.map((row, index) => ({
      key: String(index),
      sums: Object.fromEntries(
        columns.flatMap<[string, ResourceSumValue]>(({ id, key, currency }) => {
          const amount = toResourceDecimal(row[id]);
          const code = row[currency];
          return amount !== undefined && typeof code === "string"
            ? [[key ?? id, { amount, currency: code }]]
            : [];
        }),
      ),
    })),
    selected: new Set<string>(),
    complete: rows.length === total,
  });
  if (!sums) {
    return undefined;
  }
  const pages = new Set(
    columns.filter(({ pageOnly }) => pageOnly).map(({ id, key }) => key ?? id),
  );
  const cells = Object.fromEntries<ResourceFooterCell>(
    Object.entries(sums.cells).map(([id, cell]) => [
      id,
      pages.has(id) ? { ...cell, scope: "page" as const } : cell,
    ]),
  );
  const scopes = new Set(Object.values(cells).map(({ scope }) => scope));
  return {
    scope: scopes.size === 1 ? ([...scopes][0] ?? sums.scope) : "mixed",
    cells,
  };
}
