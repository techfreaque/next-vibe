"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { type JSX, type ReactNode, useEffect, useState } from "react";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { ResourceView } from "../../../core/definition/resource-view";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { WidgetData } from "../../../core/utils/json";
import {
  useWidgetLogger,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { buildKey } from "../../hooks/query-key-builder";
import { useApiQuery } from "../../hooks/use-api-query";
import { scopedTranslation } from "../control-panel/i18n";
import {
  KANBAN_COLUMN_SIZE,
  kanbanColumnRequest,
} from "./kanban-column-request";
import { readResourceRows, type ResourceRecord } from "./projection";

const kanbanWidgetDataSchema = z.custom<WidgetData>(() => true);

/**
 * One kanban column that loads its own rows, like Odoo: the first
 * KANBAN_COLUMN_SIZE records of its group, plus "Load more" while the group
 * total is larger than what is shown.
 */
export function KanbanColumnRows({
  endpoint,
  view,
  request,
  total,
  locale,
  enabled,
  onSettled,
  renderRow,
}: {
  endpoint: CreateApiEndpointAny;
  view: ResourceView;
  /** Workspace request with the group filter set; paging is added here. */
  request: ResourceRecord;
  total: number;
  locale: CountryLanguage;
  /** Throttle: the workspace keeps at most two columns loading at once. */
  enabled: boolean;
  /** Called once the column's request finished (success or error). */
  onSettled: (data: WidgetData) => void;
  renderRow: (record: { id: string; row: ResourceRecord }) => ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [limit, setLimit] = useState(KANBAN_COLUMN_SIZE);
  const requestData =
    kanbanColumnRequest(view.paging, request, limit) ?? request;
  const query = useApiQuery({
    endpoint,
    requestData,
    options: {
      // Under the endpoint's own key, so a mutation that refetches the
      // endpoint's variants (row actions, kanban moves) reloads every column.
      queryKey: `${buildKey("query", endpoint, undefined, logger, undefined)}-kanban:${JSON.stringify(requestData)}`,
      enabled: enabled && total > 0,
      // Failures show an inline Retry instead of hammering the server.
      retry: 0,
    },
    logger,
    user,
  });
  const parsedData = kanbanWidgetDataSchema.safeParse(query.data);
  const data: WidgetData = parsedData.success
    ? (parsedData.data ?? null)
    : null;
  const settled = !query.isFetching && (query.isSuccess || query.isError);
  useEffect(() => {
    if (settled) {
      onSettled(data);
    }
  }, [settled, data, onSettled]);
  const records = readResourceRows(data, view.rows, view.identity) ?? [];
  if (records.length === 0 && query.isError && !query.isFetching) {
    return (
      <Div
        role="alert"
        className="flex flex-col items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-3 text-center text-sm text-destructive"
      >
        {t("columnFailed")}
        <Button
          type="button"
          variant="outline"
          size="unset"
          className="h-8 px-3 text-sm @max-2xl/rw:h-11"
          onClick={() => void query.refetch()}
        >
          {t("retry")}
        </Button>
      </Div>
    );
  }
  if (
    records.length === 0 &&
    (!enabled || query.isLoading || query.isFetching)
  ) {
    return (
      <Div aria-busy="true" className="flex min-w-0 flex-col gap-2">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-20 w-full rounded-md" />
        ))}
      </Div>
    );
  }
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      {records.map(renderRow)}
      {total > records.length && (
        <Button
          type="button"
          variant="ghost"
          size="unset"
          className="h-9 w-full text-sm text-muted-foreground hover:text-foreground @max-2xl/rw:h-11"
          disabled={query.isFetching}
          onClick={() => setLimit((current) => current + KANBAN_COLUMN_SIZE)}
        >
          {t("loadMore")}
        </Button>
      )}
    </Div>
  );
}
