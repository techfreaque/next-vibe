import { describe, expect, test } from "bun:test";
import { z } from "zod";

import { UserRole } from "../../identity/roles/enum";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "../../unified-ui/_shared/utils";
import { dateSchema } from "./common.schema";
import { createEndpoint } from "./create";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "./enums";
import {
  type LocalResourceView,
  type ResourceView,
  type ResourceViewConfig,
  type ResourceViewRef,
  resourceViewRef,
} from "./resource-view";
import {
  bindResourceViewRef,
  hasCompleteResourceViewPopulation,
  resolveResourceView,
} from "./resource-view-resolver";
import { endpointUiMetaSchema } from "./ui-metadata";

const message = { title: "Test", description: "Test" };
const errors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: message,
  [EndpointErrorTypes.NETWORK_ERROR]: message,
  [EndpointErrorTypes.UNAUTHORIZED]: message,
  [EndpointErrorTypes.FORBIDDEN]: message,
  [EndpointErrorTypes.NOT_FOUND]: message,
  [EndpointErrorTypes.SERVER_ERROR]: message,
  [EndpointErrorTypes.UNKNOWN_ERROR]: message,
  [EndpointErrorTypes.UNSAVED_CHANGES]: message,
  [EndpointErrorTypes.CONFLICT]: message,
};
const category: "payments" = "payments";
const icon: "list" = "list";
const base = {
  title: "Records",
  titleShort: "Records",
  description: "Record view fixtures",
  category,
  icon,
  tags: ["records"],
  allowedRoles: [UserRole.ADMIN],
  successTypes: message,
  errorTypes: errors,
};
const row = objectField({
  type: WidgetType.CONTAINER,
  usage: { response: true },
  children: {
    id: responseField({ type: WidgetType.TEXT, label: "ID", schema: z.uuid() }),
    name: responseField({
      type: WidgetType.TEXT,
      label: "Name",
      schema: z.string().nullable(),
    }),
    secret: responseField({
      type: WidgetType.TEXT,
      label: "Secret",
      hidden: true,
      schema: z.string(),
    }),
    state: responseField({
      type: WidgetType.TEXT,
      label: "State",
      schema: z.enum(["open", "closed"]),
    }),
    count: responseField({
      type: WidgetType.TEXT,
      label: "Count",
      schema: z.number(),
    }),
    due: responseField({
      type: WidgetType.TEXT,
      label: "Due",
      schema: dateSchema,
    }),
    owner: responseField({
      type: WidgetType.TEXT,
      schema: z.string().nullable(),
    }),
    nested: responseField({
      type: WidgetType.TEXT,
      schema: z.object({ id: z.string() }),
    }),
  },
});
const fields = objectField({
  type: WidgetType.CONTAINER,
  usage: { request: "data", response: true },
  children: {
    state: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "State",
      schema: z.enum(["open", "closed"]).optional(),
    }),
    search: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "Search",
      schema: z.string().optional(),
    }),
    companyId: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "Company ID",
      schema: z.uuid().optional(),
    }),
    page: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "Page",
      schema: z.number().default(1),
    }),
    pageSize: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "Page size",
      schema: z.number().default(20),
    }),
    cursor: requestField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "Cursor",
      schema: z.string().optional(),
    }),
    next: responseField({
      type: WidgetType.TEXT,
      schema: z.string().nullable(),
    }),
    applied: responseField({ type: WidgetType.TEXT, schema: z.number() }),
    total: responseField({ type: WidgetType.TEXT, schema: z.number() }),
    records: responseArrayField({ type: WidgetType.CONTAINER, child: row }),
  },
});
const { GET: target } = createEndpoint({
  ...base,
  method: Methods.GET,
  path: ["fixtures", "[recordId]"],
  examples: {
    requests: { found: { state: "open" } },
    urlPathParams: {
      found: { recordId: "6578470a-e66c-4f39-abe6-41f0c63cba6f" },
    },
    responses: { found: { found: true } },
  },
  fields: objectField({
    type: WidgetType.CONTAINER,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      recordId: requestUrlPathParamsField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "Record ID",
        schema: z.uuid(),
      }),
      state: requestField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "State",
        schema: z.enum(["open", "closed"]),
      }),
      found: responseField({ type: WidgetType.TEXT, schema: z.boolean() }),
    },
  }),
});
const open = resourceViewRef(fields, "records", target, {
  urlPathParams: { recordId: "id" },
  data: { state: "state" },
});
const fixtureView = {
  rows: "records",
  identity: "id",
  title: "name",
  filters: ["state", "search", "companyId"],
  savable: ["state"],
  paging: {
    kind: "page",
    page: "page",
    pageSize: "pageSize",
    total: "total",
    appliedPage: "applied",
  },
  company: { request: "companyId" },
  group: { field: "state" },
  calendar: { field: "due", basis: "instant", timezone: "Europe/Vienna" },
  open,
} satisfies ResourceViewConfig<never, typeof fields>;
const sourceConfig = { ...base, path: ["fixtures"], fields };
const { GET: source } = createEndpoint({
  ...sourceConfig,
  method: Methods.GET,
  ui: { kind: "collection", view: fixtureView },
  examples: {
    requests: { empty: { page: 1, pageSize: 20 } },
    responses: { empty: { applied: 1, next: null, records: [], total: 0 } },
  },
});
const findEndpoint = (ref: ResourceViewRef): typeof target | undefined =>
  ref.method === target.method && ref.path.join("/") === target.path.join("/")
    ? target
    : undefined;

describe("resource view contract", () => {
  test("normalizes visible fields in declaration order and preserves explicit column order", () => {
    const Controls = (): null => null;
    const result = resolveResourceView(
      source,
      { ...fixtureView, controls: Controls, presentation: { defaultHidden: ["id"] } },
      findEndpoint,
    );
    expect(result.ok ? [] : result.issues).toEqual([]);
    if (!result.ok) {
      return;
    }
    expect(result.plan.columns.map(({ key }) => key)).toEqual([
      "id",
      "name",
      "state",
      "count",
      "due",
    ]);
    expect(result.plan.view.presentation?.defaultHidden).toEqual(["id"]);
    expect(result.plan.controls).toBe(Controls);
    expect(result.plan.population).toBe("page");
    expect(result.plan.modes).toEqual(["list", "cards", "group", "calendar"]);
    expect(
      endpointUiMetaSchema.parse({
        kind: "collection",
        view: result.plan.view,
      }),
    ).toEqual({
      kind: "collection",
      view: result.plan.view,
    });
    expect(
      Object.getOwnPropertySymbols(result.plan.view.open ?? {}),
    ).toHaveLength(0);
    expect("controls" in result.plan.view).toBe(false);
    expect(
      endpointUiMetaSchema.safeParse({
        kind: "collection",
        view: { ...result.plan.view, controls: Controls },
      }).success,
    ).toBe(false);

    const reordered = resolveResourceView(source, {
      ...fixtureView,
      columns: ["state", "name"],
    });
    expect(
      reordered.ok && reordered.plan.columns.map(({ key }) => key),
    ).toEqual(["state", "name"]);
  });

  test("fails malformed fields, paging, presets and unregistered targets", () => {
    const invalid: LocalResourceView[] = [
      { ...fixtureView, columns: ["secret"] },
      { ...fixtureView, columns: ["name", "name"] },
      { ...fixtureView, rows: "total" },
      { ...fixtureView, rows: "records.owner" },
      { ...fixtureView, identity: "owner" },
      { ...fixtureView, paging: { ...fixtureView.paging, total: "records" } },
      { ...fixtureView, filters: ["page"] },
      { ...fixtureView, savable: ["search"] },
      { ...fixtureView, savable: ["companyId"] },
      {
        ...fixtureView,
        presets: [
          { id: "open", title: "views.open", request: { state: "missing" } },
        ],
      },
      {
        ...fixtureView,
        presets: [{ id: "open", title: "views.open", request: { page: 1 } }],
      },
      {
        ...fixtureView,
        calendar: { basis: "instant", field: "due", timezone: "Invalid/Zone" },
      },
      { ...fixtureView, totals: "records" },
      { ...fixtureView, sums: [{ field: "due" }] },
      { ...fixtureView, sums: [{ field: "count" }, { field: "count" }] },
      { ...fixtureView, sums: [{ field: "secret" }] },
      { ...fixtureView, sums: [{ field: "count", currency: "count" }] },
      { ...fixtureView, sums: [{ field: "count", total: "total" }] },
      { ...fixtureView, open: { ...open, path: ["elsewhere", "[recordId]"] } },
      { ...fixtureView, open: { ...open, bind: { data: { state: "state" } } } },
      {
        ...fixtureView,
        open: {
          ...open,
          bind: {
            urlPathParams: { recordId: "count" },
            data: { state: "state" },
          },
        },
      },
      {
        ...fixtureView,
        open: {
          ...open,
          bind: {
            urlPathParams: { recordId: "owner" },
            data: { state: "state" },
          },
        },
      },
    ];
    for (const view of invalid) {
      const result = resolveResourceView(source, view, findEndpoint);
      expect(result.ok).toBe(false);
    }
    const wrongMethod = resolveResourceView(
      source,
      { ...fixtureView, open: { ...open, method: "POST" } },
      findEndpoint,
    );
    expect(wrongMethod.ok).toBe(false);
    expect(resolveResourceView(source, fixtureView, () => undefined).ok).toBe(
      false,
    );
  });

  test("accepts list sums on number and decimal columns", () => {
    const summed = {
      ...fixtureView,
      sums: [{ field: "count" }, { field: "name", currency: "owner" }],
    } satisfies ResourceViewConfig<never, typeof fields>;
    const result = resolveResourceView(source, summed, findEndpoint);
    expect(result.ok ? [] : result.issues).toEqual([]);
    expect(result.ok && result.plan.view.sums).toEqual([
      { field: "count" },
      { field: "name", currency: "owner" },
    ]);
  });

  test("keeps offset and cursor paging distinct from complete populations", () => {
    const offset = resolveResourceView(source, {
      ...fixtureView,
      paging: {
        kind: "offset",
        limit: "pageSize",
        offset: "page",
        total: "total",
        appliedOffset: "applied",
      },
    });
    const cursor = resolveResourceView(source, {
      ...fixtureView,
      paging: { kind: "cursor", cursor: "cursor", next: "next" },
    });
    expect(offset.ok && offset.plan.population).toBe("page");
    expect(cursor.ok && cursor.plan.population).toBe("page");
    expect(
      cursor.ok && hasCompleteResourceViewPopulation(cursor.plan, []),
    ).toBe(false);
    expect(
      resolveResourceView(source, {
        ...fixtureView,
        paging: { kind: "cursor", cursor: "page", next: "next" },
      }).ok,
    ).toBe(false);
  });

  test("allows only complete declared populations to drive aggregate modes", () => {
    const measures = [
      { kind: "sum", field: "count", unit: "count" },
    ] satisfies ResourceView["measures"];
    expect(resolveResourceView(source, { ...fixtureView, measures }).ok).toBe(
      false,
    );
    const complete = resolveResourceView(source, {
      ...fixtureView,
      paging: { kind: "complete", max: 2 },
      measures,
    });
    expect(complete.ok).toBe(true);
    if (!complete.ok) {
      return;
    }
    expect(complete.plan.population).toBe("complete");
    expect(complete.plan.modes).toContain("pivot");
    expect(complete.plan.modes).toContain("graph");
    expect(
      hasCompleteResourceViewPopulation(complete.plan, [
        { id: "a" },
        { id: "b" },
      ]),
    ).toBe(true);
    expect(
      hasCompleteResourceViewPopulation(complete.plan, [
        { id: "a" },
        { id: "a" },
      ]),
    ).toBe(false);
    expect(
      hasCompleteResourceViewPopulation(complete.plan, [
        { id: 1 },
        { id: 2 },
        { id: 3 },
      ]),
    ).toBe(false);
  });

  test("validates the runtime target and guarded/current values before navigation", () => {
    const id = "40c930a4-c89b-4c70-9098-a5423d89dc93";
    expect(
      bindResourceViewRef(open, target, { id, state: "open" }, {}),
    ).toEqual({
      ok: true,
      args: { data: { state: "open" }, urlPathParams: { recordId: id } },
    });
    expect(
      bindResourceViewRef(open, target, { id: 42, state: "open" }, {}).ok,
    ).toBe(false);
    expect(bindResourceViewRef(open, target, { id, state: "no" }, {}).ok).toBe(
      false,
    );
    const guarded = resourceViewRef(fields, "records", target, {
      urlPathParams: { recordId: { row: "owner" } },
      data: { state: { request: "state", whenPresent: true } },
    });
    expect(
      resolveResourceView(
        source,
        { ...fixtureView, open: guarded },
        findEndpoint,
      ).ok,
    ).toBe(true);
    expect(
      bindResourceViewRef(guarded, target, { owner: id }, { state: "closed" })
        .ok,
    ).toBe(true);
    expect(
      bindResourceViewRef(guarded, target, { owner: null }, { state: "closed" })
        .ok,
    ).toBe(false);
    expect(bindResourceViewRef(guarded, target, { owner: id }, {}).ok).toBe(
      false,
    );
  });
});

// These authoring regressions are checked by the scoped compiler gate.
function invalidDeclarations(): void {
  const ui = { kind: "collection" satisfies "collection" };
  const get = { ...sourceConfig, method: Methods.GET };
  const badRows = { ...fixtureView, rows: "total" satisfies "total" };
  const badIdentity = { ...fixtureView, identity: "name" satisfies "name" };
  const badColumns = {
    ...fixtureView,
    columns: ["missing"] satisfies ["missing"],
  };
  const hiddenColumns = {
    ...fixtureView,
    columns: ["secret"] satisfies ["secret"],
  };
  const badFilters = { ...fixtureView, filters: ["total"] satisfies ["total"] };
  const badPaging = {
    ...fixtureView,
    paging: { ...fixtureView.paging, total: "records" satisfies "records" },
  };
  // @ts-expect-error The selected field is not an array of rows.
  createEndpoint({ ...get, ui: { ...ui, view: badRows } });
  // @ts-expect-error A nullable value cannot identify a row.
  createEndpoint({ ...get, ui: { ...ui, view: badIdentity } });
  // @ts-expect-error Unknown row column.
  createEndpoint({ ...get, ui: { ...ui, view: badColumns } });
  // @ts-expect-error A hidden response widget is not an allowed column.
  createEndpoint({ ...get, ui: { ...ui, view: hiddenColumns } });
  // @ts-expect-error Only request fields may supply filters.
  createEndpoint({ ...get, ui: { ...ui, view: badFilters } });
  // @ts-expect-error Paging total must be a numeric response field.
  createEndpoint({ ...get, ui: { ...ui, view: badPaging } });
  const scopedPreset: ResourceViewConfig<"views.open", typeof fields> = {
    ...fixtureView,
    presets: [
      // @ts-expect-error Preset values are constrained to the source request type.
      { id: "open", title: "views.open", request: { state: "missing" } },
      // @ts-expect-error Preset copy is constrained to the endpoint's translation scope.
      { id: "open", title: "views.other", request: { state: "open" } },
    ],
  };
  void scopedPreset;

  const noUrl = { data: { state: "state" } } satisfies ResourceViewRef["bind"];
  const noData = {
    urlPathParams: { recordId: "id" },
  } satisfies ResourceViewRef["bind"];
  const badKey = {
    ...noUrl,
    urlPathParams: { recordId: "id", extra: "id" },
  } satisfies ResourceViewRef["bind"];
  const badType = {
    ...noUrl,
    urlPathParams: { recordId: "count" },
  } satisfies ResourceViewRef["bind"];
  const absent = {
    ...noUrl,
    urlPathParams: { recordId: "owner" },
  } satisfies ResourceViewRef["bind"];
  // @ts-expect-error Required path parameters cannot be omitted.
  resourceViewRef(fields, "records", target, noUrl);
  // @ts-expect-error Required request data cannot be omitted.
  resourceViewRef(fields, "records", target, noData);
  // @ts-expect-error The target exports recordId and no other path key.
  resourceViewRef(fields, "records", target, badKey);
  // @ts-expect-error A numeric row key cannot supply the UUID path argument.
  resourceViewRef(fields, "records", target, badType);
  // @ts-expect-error A nullable source must be guarded for a required string target.
  resourceViewRef(fields, "records", target, absent);
}
void invalidDeclarations;
