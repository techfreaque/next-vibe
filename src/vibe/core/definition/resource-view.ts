import type { ComponentType, ReactNode } from "react";
import { z } from "zod";

import { senseTimezoneSchema } from "../../dataflow/views/contracts/schema";
import type { CollectionAmount } from "../../unified-ui/templates/collection/model";
import type { WidgetData } from "../utils/json";
import type {
  InferRequestInput,
  InferRequestOutput,
  InferResponseOutput,
} from "./create";
import type { CreateApiEndpointAny } from "./endpoint-base";
import { uiEndpointRefSchema, uiIdSchema, uiReadRefSchema } from "./ui-binding";

const fieldKey = z
  .string()
  .regex(/^[A-Za-z_][A-Za-z0-9_]*$/u)
  .refine(
    (value) => !["__proto__", "constructor", "prototype"].includes(value),
  );
const fieldList = z.array(fieldKey).min(1).max(64);

const bindingValue = z.union([
  fieldKey,
  z.strictObject({ row: fieldKey }),
  z.strictObject({
    request: fieldKey,
    whenPresent: z.literal(true).optional(),
  }),
]);
const bindingMap = z.record(fieldKey, bindingValue);
const bindSchema = z.strictObject({
  data: bindingMap.optional(),
  urlPathParams: bindingMap.optional(),
});

export const resourceViewRefSchema = uiEndpointRefSchema.extend({
  bind: bindSchema,
});
const resourceReadRefSchema = uiReadRefSchema.extend({ bind: bindSchema });

const presetValue = z.union([z.string(), z.number(), z.boolean(), z.null()]);
const presetSchema = z.strictObject({
  id: uiIdSchema,
  title: z
    .string()
    .regex(/^[A-Za-z0-9_][A-Za-z0-9_.-]*$/u)
    .max(240),
  request: z.record(fieldKey, z.union([presetValue, z.array(presetValue)])),
});

const pagingSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("page"),
    page: fieldKey,
    pageSize: fieldKey,
    total: fieldKey,
    appliedPage: fieldKey.optional(),
    appliedPageSize: fieldKey.optional(),
  }),
  z.strictObject({
    kind: z.literal("offset"),
    limit: fieldKey,
    offset: fieldKey,
    total: fieldKey,
    appliedOffset: fieldKey.optional(),
    appliedLimit: fieldKey.optional(),
  }),
  z.strictObject({
    kind: z.literal("cursor"),
    cursor: fieldKey,
    next: fieldKey,
  }),
  z.strictObject({
    kind: z.literal("complete"),
    max: z.number().int().positive(),
  }),
]);

export const resourceViewSchema = z.strictObject({
  rows: fieldKey,
  identity: fieldKey,
  title: fieldKey,
  columns: fieldList.optional(),
  filters: fieldList.optional(),
  sort: fieldList.optional(),
  paging: pagingSchema,
  group: z.strictObject({ field: fieldKey }).optional(),
  calendar: z
    .discriminatedUnion("basis", [
      z.strictObject({ basis: z.literal("date"), field: fieldKey }),
      z.strictObject({
        basis: z.literal("instant"),
        field: fieldKey,
        timezone: senseTimezoneSchema,
      }),
    ])
    .optional(),
  totals: fieldKey.optional(),
  company: z
    .strictObject({ request: fieldKey, response: fieldKey.optional() })
    .optional(),
  measures: z
    .array(
      z.discriminatedUnion("kind", [
        z.strictObject({ kind: z.literal("count") }),
        z.strictObject({
          kind: z.literal("sum"),
          field: fieldKey,
          unit: z.literal("count"),
        }),
      ]),
    )
    .min(1)
    .max(16)
    .optional(),
  savable: fieldList.optional(),
  presets: z.array(presetSchema).max(64).optional(),
  open: resourceReadRefSchema.optional(),
  related: z.array(resourceReadRefSchema).max(32).optional(),
  actions: z.array(resourceViewRefSchema).max(32).optional(),
  activity: resourceReadRefSchema.optional(),
});

export type ResourceView = z.infer<typeof resourceViewSchema>;
export type ResourceViewControls = ComponentType<{ children: ReactNode }>;
export type LocalResourceView = ResourceView & {
  controls?: ResourceViewControls;
};
export type ResourceViewRef = z.infer<typeof resourceViewRefSchema>;
export type ResourceReadRef = z.infer<typeof resourceReadRefSchema>;
type Bind = ResourceViewRef["bind"];
type PresetValue = z.infer<typeof presetValue>;

type StringKey<T> = [T] extends [never] ? never : Extract<keyof T, string>;
type MatchingKey<T, TValue> = {
  [K in StringKey<T>]-?: [NonNullable<T[K]>] extends [never]
    ? never
    : [T[K]] extends [TValue]
      ? K
      : never;
}[StringKey<T>];

type RowListKey<T> = {
  [K in StringKey<T>]-?: NonNullable<T[K]> extends readonly (infer TRow)[]
    ? TRow extends Record<string, WidgetData>
      ? K
      : never
    : never;
}[StringKey<T>];

type RowFieldChildren<TFields, TRows> = TFields extends {
  children: infer TChildren;
}
  ? TRows extends keyof TChildren
    ? TChildren[TRows] extends { child: { children: infer TRowFields } }
      ? TRowFields
      : never
    : never
  : never;

type ResourceRowsKey<TFields, TResponse> = {
  [K in RowListKey<TResponse>]: [RowFieldChildren<TFields, K>] extends [never]
    ? never
    : K;
}[RowListKey<TResponse>];

type VisibleColumnKey<
  TFields,
  TRows,
  TRow,
  TWidgets = RowFieldChildren<TFields, TRows>,
> = {
  [
    K in Extract<MatchingKey<TRow, ViewScalar>, StringKey<TWidgets>>
  ]-?: TWidgets[K] extends
    | { hidden: true | ((data: WidgetData) => boolean) }
    | { visibleFor: readonly [] }
    ? never
    : TWidgets[K] extends
          | { label: string }
          | { text: string }
          | { content: string }
      ? K
      : never;
}[Extract<MatchingKey<TRow, ViewScalar>, StringKey<TWidgets>>];

type RowAt<T, K extends keyof T> =
  NonNullable<T[K]> extends readonly (infer TRow)[] ? TRow : never;
type ViewScalar = string | number | boolean | Date | null | undefined;
type OptionalNumber = number | undefined;
type PresetInput = PresetValue | PresetValue[] | undefined;
type AllBindings<TFields, TRow> =
  | StringKey<TRow>
  | { row: StringKey<TRow> }
  | { request: StringKey<InferRequestOutput<TFields>>; whenPresent?: true };
type BindingsFrom<TFields, TRow> = {
  data?: Record<string, AllBindings<TFields, TRow>>;
  urlPathParams?: Record<string, AllBindings<TFields, TRow>>;
};

const sourceRows = Symbol("resourceViewSourceRows");
type AuthoredRef<TMethod extends ResourceViewRef["method"], TRows, TBind> = {
  method: TMethod;
  path: string[];
  bind: TBind;
  [sourceRows]: TRows;
};

type Paging<TRequest, TResponse> =
  | {
      kind: "page";
      page: MatchingKey<TRequest, OptionalNumber>;
      pageSize: MatchingKey<TRequest, OptionalNumber>;
      total: MatchingKey<TResponse, number>;
      appliedPage?: MatchingKey<TResponse, number>;
      appliedPageSize?: MatchingKey<TResponse, number>;
    }
  | {
      kind: "offset";
      limit: MatchingKey<TRequest, OptionalNumber>;
      offset: MatchingKey<TRequest, OptionalNumber>;
      total: MatchingKey<TResponse, number>;
      appliedOffset?: MatchingKey<TResponse, number>;
      appliedLimit?: MatchingKey<TResponse, number>;
    }
  | {
      kind: "cursor";
      cursor: MatchingKey<TRequest, string | null | undefined>;
      next: MatchingKey<TResponse, string | null | undefined>;
    }
  | { kind: "complete"; max: number };

type AuthoredView<
  TKey extends string,
  TFields,
  TRequest,
  TResponse,
  TRows extends keyof TResponse,
  TRow = RowAt<TResponse, TRows>,
  TRead = AuthoredRef<"GET", TRows, BindingsFrom<TFields, TRow>>,
  TAction = AuthoredRef<
    ResourceViewRef["method"],
    TRows,
    BindingsFrom<TFields, TRow>
  >,
> = {
  rows: TRows;
  identity: MatchingKey<TRow, string | number>;
  title: MatchingKey<TRow, string | number | null | undefined>;
  columns?: VisibleColumnKey<TFields, TRows, TRow>[];
  filters?: StringKey<TRequest>[];
  sort?: StringKey<TRequest>[];
  paging: Paging<InferRequestOutput<TFields>, TResponse>;
  group?: {
    field: MatchingKey<TRow, string | number | boolean | null | undefined>;
  };
  calendar?:
    | {
        basis: "date";
        field: MatchingKey<TRow, string | Date | null | undefined>;
      }
    | {
        basis: "instant";
        field: MatchingKey<TRow, string | Date | null | undefined>;
        timezone: string;
      };
  totals?: MatchingKey<TResponse, readonly CollectionAmount[] | undefined>;
  company?: {
    request: MatchingKey<
      InferRequestOutput<TFields>,
      string | null | undefined
    >;
    response?: MatchingKey<TResponse, string | null | undefined>;
  };
  measures?: (
    | { kind: "count" }
    | { kind: "sum"; field: MatchingKey<TRow, number>; unit: "count" }
  )[];
  controls?: ResourceViewControls;
  savable?: MatchingKey<TRequest, PresetInput>[];
  presets?: {
    id: string;
    title: TKey;
    request: Partial<Pick<TRequest, MatchingKey<TRequest, PresetInput>>>;
  }[];
  open?: TRead;
  related?: TRead[];
  actions?: TAction[];
  activity?: TRead;
};

/** Checked only at the two authoring entry points. Consumers see the serializable shape. */
export type ResourceViewConfig<
  TKey extends string,
  TFields,
  TResponse = InferResponseOutput<TFields>,
> = {
  [K in ResourceRowsKey<TFields, TResponse>]: AuthoredView<
    TKey,
    TFields,
    InferRequestInput<TFields>,
    TResponse,
    K
  >;
}[ResourceRowsKey<TFields, TResponse>];

type RequiredKey<T> = {
  [K in StringKey<T>]-?: undefined extends T[K] ? never : K;
}[StringKey<T>];

type CompatibleKey<TSource, TValue> = {
  [K in MatchingKey<TSource, ViewScalar>]-?: [NonNullable<TSource[K]>] extends [
    never,
  ]
    ? never
    : [Exclude<TSource[K], undefined>] extends [TValue]
      ? undefined extends TSource[K]
        ? undefined extends TValue
          ? K
          : never
        : K
      : never;
}[MatchingKey<TSource, ViewScalar>];
type BindingSource<TRow, TRequest, TValue> =
  | CompatibleKey<TRow, TValue>
  | {
      row: CompatibleKey<{ [K in keyof TRow]-?: NonNullable<TRow[K]> }, TValue>;
    }
  | { request: CompatibleKey<TRequest, TValue>; whenPresent?: never }
  | {
      request: CompatibleKey<
        { [K in keyof TRequest]-?: NonNullable<TRequest[K]> },
        TValue
      >;
      whenPresent: true;
    };

type BindingFields<TTarget, TRow, TRequest> = [StringKey<TTarget>] extends [
  never,
]
  ? Record<string, never>
  : {
      [K in RequiredKey<TTarget>]: BindingSource<TRow, TRequest, TTarget[K]>;
    } & {
      [K in Exclude<StringKey<TTarget>, RequiredKey<TTarget>>]?: BindingSource<
        TRow,
        TRequest,
        TTarget[K]
      >;
    };
type BindingSlot<TName extends string, TTarget, TRow, TRequest> = [
  RequiredKey<TTarget>,
] extends [never]
  ? { [K in TName]?: BindingFields<TTarget, TRow, TRequest> }
  : { [K in TName]: BindingFields<TTarget, TRow, TRequest> };
type TargetBind<
  TTarget extends CreateApiEndpointAny,
  TRow,
  TRequest,
> = BindingSlot<"data", TTarget["types"]["RequestInput"], TRow, TRequest> &
  BindingSlot<
    "urlPathParams",
    TTarget["types"]["UrlVariablesOutput"],
    TRow,
    TRequest
  >;

/** Values are read from the selected row or the active request. No endpoint is executed here. */
export function resourceViewRef<
  const TFields,
  const TRows extends ResourceRowsKey<
    NoInfer<TFields>,
    InferResponseOutput<NoInfer<TFields>>
  >,
  const TTarget extends CreateApiEndpointAny,
  const TBind extends Bind,
>(
  fields: TFields,
  rows: TRows,
  endpoint: TTarget,
  bind: TBind &
    TargetBind<
      NoInfer<TTarget>,
      RowAt<InferResponseOutput<NoInfer<TFields>>, TRows>,
      InferRequestOutput<NoInfer<TFields>>
    > & {
      data?: Record<
        Exclude<
          keyof NonNullable<TBind["data"]>,
          StringKey<TTarget["types"]["RequestInput"]>
        >,
        never
      >;
      urlPathParams?: Record<
        Exclude<
          keyof NonNullable<TBind["urlPathParams"]>,
          StringKey<TTarget["types"]["UrlVariablesOutput"]>
        >,
        never
      >;
    },
): AuthoredRef<TTarget["method"], TRows, TBind> {
  // The field tree supplies the source binding types.
  void fields;
  return {
    method: endpoint.method,
    path: [...endpoint.path],
    bind,
    [sourceRows]: rows,
  };
}
