import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { ResourceView } from "../../../core/definition/resource-view";
import type { WidgetData } from "../../../core/utils/json";
import { navigationField } from "../../hooks/use-url-nav-stack";
import { type ResourceRecord, writeResourceField } from "./projection";

/** First rows per kanban column and the step of "Load more". */
export const KANBAN_COLUMN_SIZE = 20;

function lastSegment(value: string): string {
  return value.split(".").at(-1) ?? value;
}

function isArraySchema(schema: z.core.$ZodType | undefined): boolean {
  let current = schema;
  while (
    current instanceof z.ZodOptional ||
    current instanceof z.ZodNullable ||
    current instanceof z.ZodDefault ||
    current instanceof z.ZodPrefault
  ) {
    current = current.unwrap();
  }
  return current instanceof z.ZodArray;
}

/**
 * The request value that narrows a list to one group: the filter option with
 * the same value, else the same last dot segment (LeadStatus
 * "enums.leadStatus.new" -> LeadStatusFilter "enums.leadStatusFilter.new").
 * Array filters get the value wrapped.
 */
export function groupFilterValue(
  endpoint: CreateApiEndpointAny,
  filter: string,
  options: readonly { value: string | number | boolean }[],
  value: WidgetData,
): WidgetData | undefined {
  if (
    typeof value !== "string" &&
    typeof value !== "number" &&
    typeof value !== "boolean"
  ) {
    return undefined;
  }
  const match =
    options.length === 0
      ? value
      : (options.find((option) => option.value === value)?.value ??
        options.find(
          (option) =>
            lastSegment(String(option.value)) === lastSegment(String(value)),
        )?.value);
  if (match === undefined) {
    return undefined;
  }
  return isArraySchema(navigationField(endpoint.requestSchema, filter))
    ? [match]
    : match;
}

/** The first page of a group's request with `limit` rows. */
export function kanbanColumnRequest(
  paging: ResourceView["paging"],
  scoped: ResourceRecord,
  limit: number,
): ResourceRecord | undefined {
  switch (paging.kind) {
    case "page":
      return writeResourceField(
        writeResourceField(scoped, paging.page, 1),
        paging.pageSize,
        limit,
      );
    case "offset":
      return writeResourceField(
        writeResourceField(scoped, paging.offset, 0),
        paging.limit,
        limit,
      );
    case "cursor":
    case "complete":
    default:
      return undefined;
  }
}
