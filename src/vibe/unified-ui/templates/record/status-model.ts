import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { RecordStatus } from "../../../core/definition/record-status";
import type { ResourceViewRef } from "../../../core/definition/resource-view";
import {
  bindResourceViewRef,
  type ResourceViewBindingResult,
} from "../../../core/definition/resource-view-resolver";
import type { WidgetData } from "../../../core/utils/json";
import type { UnifiedField } from "../../_shared/configs";
import { hasChildren } from "../../_shared/type-guards";
import type {
  AnyChildrenConstrain,
  FieldUsageConfig,
} from "../../_shared/types";
import type { RecordStatusOption } from "./statusbar";

const optionListSchema = z.array(
  z.object({ value: z.string().min(1), label: z.string().min(1) }),
);

type FieldNode = CreateApiEndpointAny["fields"];
type ChildNode =
  | UnifiedField<
      string,
      z.ZodTypeAny,
      FieldUsageConfig,
      AnyChildrenConstrain<string, FieldUsageConfig>
    >
  | AnyChildrenConstrain<string, FieldUsageConfig>;

function child(
  node: FieldNode | ChildNode | undefined,
  key: string,
): ChildNode | undefined {
  return node && hasChildren(node) && Object.hasOwn(node.children, key)
    ? node.children[key]
    : undefined;
}

function readRecord(
  value: WidgetData,
): { [key: string]: WidgetData } | undefined {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
    ? value
    : undefined;
}

function own(
  record: { [key: string]: WidgetData } | undefined,
  key: string,
): WidgetData {
  return record && Object.hasOwn(record, key) ? record[key] : undefined;
}

export interface RecordStatusModel {
  /** Stages to draw, in declared order; labels are the endpoint's keys. */
  options: RecordStatusOption[];
  value: string | undefined;
  /** The object holding the status field; update bindings read it. */
  row: { [key: string]: WidgetData } | undefined;
  leaf: string;
}

/**
 * Stages come from the status field's enum options in declared order.
 * Values outside `stages` show only while the record is in them, like
 * Odoo's `statusbar_visible`.
 */
export function readRecordStatus(
  endpoint: Pick<CreateApiEndpointAny, "fields">,
  status: Pick<RecordStatus, "field" | "stages">,
  data: WidgetData,
): RecordStatusModel {
  const [head, tail] = status.field.split(".");
  const leaf = tail ?? head ?? status.field;
  const field = tail
    ? child(child(endpoint.fields, head ?? ""), tail)
    : child(endpoint.fields, leaf);
  const declared =
    field && "enumOptions" in field
      ? field.enumOptions
      : field && "options" in field
        ? field.options
        : undefined;
  const all = optionListSchema.safeParse(declared).data ?? [];
  const response = readRecord(data);
  const row = tail ? readRecord(own(response, head ?? "")) : response;
  const current = own(row, leaf);
  const value = typeof current === "string" ? current : undefined;
  const main = status.stages;
  return {
    options: all.filter(
      (option) =>
        !main || main.includes(option.value) || option.value === value,
    ),
    value,
    row,
    leaf,
  };
}

/** Bind the update with the chosen stage in place of the current one. */
export function bindRecordStatusUpdate(
  update: ResourceViewRef,
  target: Parameters<typeof bindResourceViewRef>[1],
  model: Pick<RecordStatusModel, "row" | "leaf">,
  next: string,
): ResourceViewBindingResult {
  return bindResourceViewRef(
    update,
    target,
    { ...model.row, [model.leaf]: next },
    {},
  );
}
