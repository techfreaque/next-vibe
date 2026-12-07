"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Nav } from "next-vibe/ui/components/nav";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { WidgetType } from "../../../core/definition/enums";
import {
  hasCompleteResourceViewPopulation,
  readResourceViewRowFields,
  type ResourceViewMode,
  type ResourceViewPlan,
} from "../../../core/definition/resource-view-resolver";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import type { WidgetData } from "../../../core/utils/json";
import type { SenseTableQuery } from "../../../dataflow/views/table/schema";
import type { SenseTableProps } from "../../../dataflow/views/table/widget";
import { Platform } from "../../../platforms/platforms";
import { cn } from "../../_shared/cn";
import {
  extractAllFields,
  type ExtractedField,
  readFieldVisibility,
  withValueNonStrict,
} from "../../_shared/field-helpers";
import { isRequestField } from "../../_shared/type-guards";
import { useWidgetUser } from "../../_shared/use-widget-context";
import { LazyWidgetRenderer } from "../../renderers/web/LazyWidgetRenderer";
import { scopedTranslation } from "./i18n";
import { collectionAmountSchema, collectionScopeKey } from "./model";
import {
  completeResourceGroups,
  readResourceField,
  readResourceRecord,
  readResourceRows,
  resourceCalendarDay,
  type ResourceRecord,
} from "./projection";
import { ResourceCalendar } from "./resource-calendar";
import { resourceReferenceKey, useResourceLinks } from "./resource-links";
import { resourcePage, resourcePagePatch } from "./resource-pagination";
import {
  collectionRequestKeys,
  type ResourceReadController,
  restoreResourceFilters,
  reusableFilters,
} from "./resource-request";
import { ResourceAggregate } from "./resource-views";
import { useCollectionSlots } from "./slots";
import {
  type CollectionRow,
  CollectionWorkspace,
  type CollectionWorkspaceProps,
} from "./workspace";

const tableModes = {
  list: "listView",
  cards: "cardsView",
  group: "groupView",
  calendar: "calendarView",
  pivot: "pivotView",
  graph: "graphView",
} satisfies Record<
  ResourceViewMode,
  (typeof scopedTranslation)["ScopedTranslationKey"]
>;

export interface DefinitionWorkspaceProps {
  endpoint: CreateApiEndpointAny;
  plan: ResourceViewPlan;
  title: string;
  locale: CountryLanguage;
  data: WidgetData;
  read: ResourceReadController;
  loading?: boolean;
  instanceId?: string;
}

function readLabels(
  field: ExtractedField<string> | undefined,
): string | undefined {
  if (!field) {
    return undefined;
  }
  if ("label" in field && typeof field.label === "string") {
    return field.label;
  }
  if ("text" in field && typeof field.text === "string") {
    return field.text;
  }
  return "content" in field && typeof field.content === "string"
    ? field.content
    : undefined;
}

function scalarCell(value: WidgetData): string | number | boolean | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return typeof value === "string" || typeof value === "boolean" ? value : null;
}

function CollectionFields({
  fields,
  keys,
  slots,
  onApply,
  translate,
  applyLabel,
  disabled,
}: {
  fields: ReadonlyMap<string, ExtractedField<string>>;
  keys: readonly string[];
  slots: Readonly<Record<string, ReactNode>> | undefined;
  onApply: () => void;
  translate: (key: string) => string;
  applyLabel: string;
  disabled: boolean | undefined;
}): JSX.Element | null {
  if (!keys.length) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-wrap items-end gap-3">
      {keys.map((key) => {
        if (slots && Object.hasOwn(slots, key)) {
          return (
            <Div key={key} className="min-w-0">
              {slots[key]}
            </Div>
          );
        }
        const field = fields.get(key);
        if (!field) {
          return null;
        }
        const label = readLabels(field);
        return (
          <Div key={key} className="min-w-0 max-w-full flex-1 basis-44">
            <LazyWidgetRenderer
              fieldName={key}
              field={withValueNonStrict(field, undefined, null)}
              loadingFallback={
                <Div aria-busy="true" className="space-y-2">
                  {label && (
                    <P className="text-sm font-medium">{translate(label)}</P>
                  )}
                  <Skeleton className="h-10 w-full" />
                </Div>
              }
            />
          </Div>
        );
      })}
      <Button
        type="button"
        onClick={onApply}
        size="sm"
        className="min-h-11"
        disabled={disabled}
      >
        {applyLabel}
      </Button>
    </Div>
  );
}

export function DefinitionWorkspace({
  endpoint,
  plan,
  title,
  locale,
  data,
  read,
  loading,
  instanceId,
}: DefinitionWorkspaceProps): JSX.Element {
  const { view } = plan;
  const slots = useCollectionSlots();
  const user = useWidgetUser();
  const resolveLink = useResourceLinks(view, locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: ownerT } = endpoint.scopedTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));
  const result = readResourceRecord(data);
  const records = readResourceRows(data, view.rows, view.identity) ?? [];
  const page = resourcePage(view.paging, read.request, result, records.length);
  const viewId = [endpoint.method, ...endpoint.path].join("/");
  const companyValue = view.company
    ? (readResourceField(result, view.company.response ?? "") ??
      readResourceField(read.request, view.company.request))
    : undefined;
  const companyId = typeof companyValue === "string" ? companyValue : undefined;
  const boundRequest =
    view.company && companyId
      ? { ...read.request, [view.company.request]: companyId }
      : read.request;
  const scopeKey = JSON.stringify([
    user.id,
    companyId,
    collectionScopeKey(read.request, []),
  ]);
  const actorScope = JSON.stringify([user.id, companyId, instanceId]);
  const [configuration, setConfiguration] = useState<{
    scope: string;
    columns?: string[];
    mode?: ResourceViewMode;
  }>({ scope: actorScope });
  if (configuration.scope !== actorScope) {
    setConfiguration({ scope: actorScope });
  }
  const [cursorHistory, setCursorHistory] = useState<readonly WidgetData[]>([]);
  const declaredFields = extractAllFields(endpoint.fields);
  const collectionField = declaredFields.find(
    ([key]) => key === view.rows,
  )?.[1];
  const rowFields = readResourceViewRowFields(collectionField);
  const visibleField = (field: ExtractedField<string> | undefined): boolean => {
    if (!field) {
      return false;
    }
    const { hidden, hiddenForPlatforms, visibleFor } =
      readFieldVisibility(field);
    return (
      !hidden &&
      !hiddenForPlatforms?.includes(Platform.NEXT_PAGE) &&
      (!visibleFor ||
        (!user.isPublic &&
          visibleFor.some((role) => user.roles.includes(role))))
    );
  };

  const groupField = view.group && rowFields?.get(view.group.field);
  const group = visibleField(groupField) ? view.group : undefined;
  const groupOptions = z
    .array(
      z.object({
        value: z.union([z.string(), z.number(), z.boolean()]),
        label: z.string(),
      }),
    )
    .safeParse(
      groupField && "options" in groupField ? groupField.options : undefined,
    );
  const groupLabel = (value: WidgetData): string => {
    if (value === undefined || value === null || value === "") {
      return t("noGroup");
    }
    const groupOption = groupOptions.data?.find(
      (option) => option.value === value,
    );
    if (groupOption) {
      return ownerT(groupOption.label);
    }
    if (typeof value === "number") {
      return number.format(value);
    }
    if (typeof value === "boolean") {
      return t(value ? "yes" : "no");
    }
    return typeof value === "string" ? ownerT(value) : t("noGroup");
  };
  const calendar =
    view.calendar && visibleField(rowFields?.get(view.calendar.field))
      ? view.calendar
      : undefined;
  const aggregate =
    group &&
    view.measures &&
    view.paging.kind === "complete" &&
    view.measures.every(
      (measure) =>
        measure.kind === "count" || visibleField(rowFields?.get(measure.field)),
    ) &&
    hasCompleteResourceViewPopulation(
      plan,
      readResourceField(result, view.rows),
    )
      ? completeResourceGroups(
          view.paging,
          records.map(({ row }) => row),
          group.field,
          view.measures,
        )
      : undefined;
  const modes = plan.modes.filter(
    (mode) =>
      (mode !== "group" || group) &&
      (mode !== "calendar" || calendar) &&
      ((mode !== "pivot" && mode !== "graph") || aggregate),
  );
  const mode =
    configuration.mode && modes.includes(configuration.mode)
      ? configuration.mode
      : "list";
  const formFields = new Map(
    declaredFields.filter(
      ([, field]) => visibleField(field) && isRequestField(field),
    ),
  );
  const sizeKey =
    view.paging.kind === "page"
      ? view.paging.pageSize
      : view.paging.kind === "offset"
        ? view.paging.limit
        : undefined;
  const controlKeys = [
    ...(view.company ? [view.company.request] : []),
    ...collectionRequestKeys(view),
    ...(sizeKey ? [sizeKey] : []),
  ].filter(
    (field) =>
      formFields.has(field) ||
      Boolean(slots.filterFields && Object.hasOwn(slots.filterFields, field)),
  );
  const search = controlKeys.find((key) => key === "search" || key === "query");
  const filterKeys = controlKeys.filter((key) => key !== search);
  const saveKeys = (view.savable ?? []).filter((key) => formFields.has(key));
  const apply = (patch?: ResourceRecord): void => {
    setCursorHistory([]);
    read.apply(patch);
  };
  const rowMap = new Map(records.map(({ id, row }) => [id, row]));
  const columns = plan.columns.map(({ key, field }) => {
    const label = readLabels(field);
    return { id: key, label: label ? ownerT(label) : key, sortable: false };
  });
  const cell = (key: string, row: ResourceRecord): ReactNode => {
    const value = readResourceField(row, key);
    const override = slots.renderCell?.(key, value, row);
    if (override !== undefined) {
      return override;
    }
    const field = plan.columns.find((column) => column.key === key)?.field;
    if (!field || value === undefined || value === null || value === "") {
      return t("emptyValue");
    }
    if (field.type === WidgetType.TEXT) {
      if (typeof value === "boolean") {
        return t(value ? "yes" : "no");
      }
      if (typeof value === "number") {
        return number.format(value);
      }
    }
    return (
      <LazyWidgetRenderer
        fieldName={key}
        loadingFallback={<Skeleton className="h-4 w-16 max-w-full" />}
        field={withValueNonStrict(
          field.type === WidgetType.TEXT
            ? { ...field, label: undefined }
            : field,
          value,
          row,
        )}
      />
    );
  };
  const titleField = visibleField(rowFields?.get(view.title))
    ? view.title
    : columns[0]?.id;
  const orderedRecords =
    mode === "group" && group
      ? [
          ...Map.groupBy(records, ({ row }) =>
            scalarCell(readResourceField(row, group.field)),
          ).values(),
        ].flat()
      : mode === "calendar" && calendar
        ? [
            ...Map.groupBy(records, ({ row }) =>
              resourceCalendarDay(
                readResourceField(row, calendar.field),
                calendar,
              ),
            ),
          ]
            .toSorted(([left], [right]) =>
              (left ?? "\uffff").localeCompare(right ?? "\uffff"),
            )
            .flatMap(([, entries]) => entries)
        : records;
  const rows: CollectionRow[] = orderedRecords.map(({ id, row }) => {
    const first = titleField
      ? scalarCell(readResourceField(row, titleField))
      : undefined;
    const name =
      slots.rowTitle?.(row) ??
      (typeof first === "string" && first
        ? first
        : typeof first === "number"
          ? number.format(first)
          : id);
    const open = view.open && resolveLink(view.open, row, boundRequest);
    const references = [
      ...(view.related ?? []),
      ...(view.actions ?? []),
      ...(view.activity ? [view.activity] : []),
    ];
    const actions = references.flatMap((ref, index) => {
      const link = resolveLink(ref, row, boundRequest);
      return link
        ? [
            <Button
              key={`${resourceReferenceKey(ref)}-${index}`}
              type="button"
              variant="outline"
              size="sm"
              className="min-h-11 whitespace-normal"
              onClick={link.open}
            >
              {link.title}
            </Button>,
          ]
        : [];
    });
    const details = columns
      .filter(({ id: key }) => key !== titleField)
      .map(({ id: key, label }) => ({ key, label, value: cell(key, row) }));
    const compactSummary = (
      <Div className="grid w-full min-w-0 grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {details.slice(0, 4).map(({ key, label, value }) => (
          <Div key={key} className="min-w-0 [overflow-wrap:anywhere]">
            <P className="text-xs text-muted-foreground">{label}</P>
            {value}
          </Div>
        ))}
      </Div>
    );
    const rowActions =
      actions.length || slots.rowActions ? (
        <>
          {actions}
          {slots.rowActions?.(row)}
        </>
      ) : undefined;
    return {
      record: { recordOf: endpoint.ui?.recordOf ?? viewId, id },
      title: name,
      detail: slots.rowDetail?.(row),
      compactSummary,
      facts: details,
      table: {
        key: id,
        cells: Object.fromEntries(
          columns.map(({ id: key }) => [
            key,
            scalarCell(readResourceField(row, key)),
          ]),
        ),
      },
      open: open?.open,
      actions: rowActions,
    };
  });

  // CollectionWorkspace's SenseTable uses the stable resource/record pair as its key.
  const tableRows = new Map(
    rows.map((row) => [
      JSON.stringify([row.record.recordOf, row.record.id]),
      rowMap.get(row.record.id),
    ]),
  );
  const rowValue = (key: string, field: string): WidgetData =>
    readResourceField(tableRows.get(key), field);
  const renderRows: SenseTableProps["renderRows"] = (items, render) => {
    if (mode === "cards") {
      return render(items, true);
    }
    if (mode === "group" && group) {
      const groups = Map.groupBy(items, ({ key }) =>
        scalarCell(rowValue(key, group.field)),
      );
      return (
        <Div className="flex min-w-0 flex-col gap-3">
          {plan.population === "page" && (
            <P className="text-sm text-muted-foreground">{t("groupsOnPage")}</P>
          )}
          {[...groups].map(([value, entries]) => (
            <SectionGroup key={JSON.stringify(value)} title={groupLabel(value)}>
              {render(entries)}
            </SectionGroup>
          ))}
        </Div>
      );
    }
    if (mode === "calendar" && calendar) {
      return (
        <ResourceCalendar
          rows={items}
          day={(key) =>
            resourceCalendarDay(rowValue(key, calendar.field), calendar)
          }
          render={render}
          locale={locale}
          partial={plan.population === "page"}
        />
      );
    }
    if ((mode === "pivot" || mode === "graph") && aggregate && group) {
      const groupKey = readLabels(groupField);
      return (
        <ResourceAggregate
          groups={aggregate}
          mode={mode}
          label={groupKey ? ownerT(groupKey) : t("groupView")}
          locale={locale}
          groupLabel={groupLabel}
          measures={(view.measures ?? []).map((measure) => {
            const key =
              measure.kind === "sum"
                ? readLabels(rowFields?.get(measure.field))
                : undefined;
            return {
              id: measure.kind === "count" ? "count" : `sum:${measure.field}`,
              label: key ? ownerT(key) : t("recordCount"),
            };
          })}
        />
      );
    }
    return render(items);
  };

  const query: SenseTableQuery = {
    columns: configuration.columns,
    page: page.page,
  };
  const paginate: CollectionWorkspaceProps["onQueryChange"] = (next) => {
    setConfiguration((current) => ({ ...current, columns: next.columns }));
    if (next.page && next.page !== page.page) {
      read.apply(
        resourcePagePatch(view.paging, next.page, page.pageSize),
        true,
      );
    }
  };
  const cursorField =
    view.paging.kind === "cursor" ? view.paging.cursor : undefined;
  const paging =
    cursorField && (page.next || cursorHistory.length > 0) ? (
      <Div className="mt-2 flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-11"
          disabled={loading || !cursorHistory.length}
          onClick={() => {
            read.apply({ [cursorField]: cursorHistory.at(-1) }, true);
            setCursorHistory((previous) => previous.slice(0, -1));
          }}
        >
          {t("previous")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-11"
          disabled={loading || !page.next}
          onClick={() => {
            read.apply({ [cursorField]: page.next }, true);
            setCursorHistory((previous) => [
              ...previous,
              readResourceField(read.request, cursorField),
            ]);
          }}
        >
          {t("next")}
        </Button>
      </Div>
    ) : undefined;
  const totals = view.totals
    ? z
        .array(collectionAmountSchema)
        .safeParse(readResourceField(result, view.totals))
    : undefined;
  const presetKeys = new Set(
    (view.presets ?? []).flatMap((preset) => Object.keys(preset.request)),
  );
  const presetBase = Object.fromEntries(
    [...presetKeys]
      .filter((key) => formFields.has(key))
      .map((key) => [key, undefined]),
  );
  const setMode = (next: ResourceViewMode): void =>
    setConfiguration((current) => ({ ...current, mode: next }));
  return (
    <CollectionWorkspace
      viewId={viewId}
      scopeKey={scopeKey}
      companyId={companyId}
      instanceId={instanceId}
      locale={locale}
      question={title}
      summary={t(page.total === undefined ? "pageCount" : "recordTotal", {
        count: number.format(page.total ?? records.length),
      })}
      scope={slots.scope ?? []}
      totals={
        totals?.success
          ? { label: t("filteredTotal"), values: totals.data }
          : undefined
      }
      views={(view.presets ?? [])
        .filter((preset) =>
          Object.keys(preset.request).every((key) => formFields.has(key)),
        )
        .map((preset) => ({
          id: preset.id,
          label: ownerT(preset.title),
          active: Object.entries(preset.request).every(
            ([key, value]) =>
              JSON.stringify(readResourceField(read.request, key)) ===
              JSON.stringify(value),
          ),
          apply: () => apply({ ...presetBase, ...preset.request }),
        }))}
      rows={rows}
      columns={columns}
      identityColumn={
        columns.some(({ id }) => id === titleField)
          ? titleField
          : columns[0]?.id
      }
      capabilities={{
        export: false,
        sort: false,
        pagination: page.total !== undefined && plan.population === "page",
      }}
      result={{ total: page.total ?? records.length }}
      pageSize={page.pageSize}
      query={query}
      onQueryChange={paginate}
      searchField={false}
      filters={
        filterKeys.length > 0 && (
          <CollectionFields
            fields={formFields}
            keys={filterKeys}
            slots={slots.filterFields}
            onApply={() => apply()}
            translate={ownerT}
            applyLabel={t("applyFilters")}
            disabled={loading}
          />
        )
      }
      layoutOptions={
        modes.length > 1 && (
          <Nav
            aria-label={t("layout")}
            className="flex min-w-0 gap-1 overflow-x-auto border-b px-1"
          >
            {modes.map((candidate) => (
              <Button
                key={candidate}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={candidate === mode}
                className={cn(
                  "min-h-11 shrink-0 rounded-none border-b-2 border-transparent px-3 text-muted-foreground",
                  candidate === mode &&
                    "border-primary font-semibold text-foreground",
                )}
                onClick={() => setMode(candidate)}
              >
                {t(tableModes[candidate])}
              </Button>
            ))}
          </Nav>
        )
      }
      toolbarLeading={
        <>
          {slots.toolbarLeading}
          {search && (
            <CollectionFields
              fields={formFields}
              keys={[search]}
              slots={slots.filterFields}
              onApply={() => apply()}
              translate={ownerT}
              applyLabel={t("search")}
              disabled={loading}
            />
          )}
        </>
      }
      buttons={slots.buttons}
      loading={loading}
      paging={paging}
      renderCell={({ key }, { id }) => {
        const row = tableRows.get(key);
        return row ? cell(id, row) : undefined;
      }}
      renderRows={renderRows}
      preferenceControls={{
        layout: mode,
        readFilters: () => reusableFilters(endpoint, saveKeys, read.request),
        apply: (saved, next) => {
          const savedMode = modes.find(
            (candidate) => candidate === saved.layout,
          );
          setConfiguration({
            scope: actorScope,
            columns: next.columns,
            mode: savedMode,
          });
          apply(
            restoreResourceFilters(endpoint, saveKeys, saved.filters ?? {}),
          );
        },
      }}
      footer={slots.footer}
      returnFocus
    />
  );
}
