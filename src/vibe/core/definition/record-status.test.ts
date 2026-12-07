import { describe, expect, test } from "bun:test";
import { z } from "zod";

import { UserRole } from "../../identity/roles/enum";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "../../unified-ui/_shared/utils";
import { createEndpoint } from "./create";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "./enums";
import { recordStatusRef, recordStatusSchema } from "./record-status";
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
  title: "Ticket",
  titleShort: "Ticket",
  description: "Record status fixtures",
  category,
  icon,
  tags: ["records"],
  allowedRoles: [UserRole.ADMIN],
  successTypes: message,
  errorTypes: errors,
};
const ticketId = "6578470a-e66c-4f39-abe6-41f0c63cba6f";
const stageOptions = [
  { value: "new", label: "New" },
  { value: "working", label: "Working" },
  { value: "done", label: "Done" },
  { value: "lost", label: "Lost" },
];
const fields = objectField({
  type: WidgetType.CONTAINER,
  usage: { request: "urlPathParams", response: true },
  children: {
    ticketId: requestUrlPathParamsField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "Ticket ID",
      schema: z.uuid(),
    }),
    id: responseField({ type: WidgetType.TEXT, schema: z.uuid() }),
    title: responseField({ type: WidgetType.TEXT, schema: z.string() }),
    stage: responseField({
      type: WidgetType.BADGE,
      enumOptions: stageOptions,
      schema: z.enum(["new", "working", "done", "lost"]),
    }),
    entry: objectField({
      type: WidgetType.CONTAINER,
      layoutType: LayoutType.STACKED,
      usage: { response: true },
      children: {
        id: responseField({ type: WidgetType.TEXT, schema: z.uuid() }),
        state: responseField({
          type: WidgetType.BADGE,
          enumOptions: [
            { value: "draft", label: "Draft" },
            { value: "posted", label: "Posted" },
          ],
          schema: z.enum(["draft", "posted"]),
        }),
      },
    }),
  },
});
const { PATCH: update } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  path: ["fixtures", "tickets", "[ticketId]"],
  fields: objectField({
    type: WidgetType.CONTAINER,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      ticketId: requestUrlPathParamsField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "Ticket ID",
        schema: z.uuid(),
      }),
      stage: requestField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "Stage",
        options: stageOptions,
        schema: z.enum(["new", "working", "done", "lost"]),
      }),
      saved: responseField({ type: WidgetType.TEXT, schema: z.boolean() }),
    },
  }),
  examples: {
    requests: { default: { stage: "done" } },
    urlPathParams: { default: { ticketId } },
    responses: { default: { saved: true } },
  },
});
const stageUpdate = recordStatusRef(fields, "stage", update, {
  urlPathParams: { ticketId: "id" },
  data: { stage: "stage" },
});
const read: Methods.GET = Methods.GET;
const working: "working" = "working";
const draft: "draft" = "draft";
const recordConfig = {
  ...base,
  method: read,
  path: ["fixtures", "tickets", "[ticketId]"],
  fields,
  examples: {
    urlPathParams: { default: { ticketId } },
    responses: {
      default: {
        id: ticketId,
        title: "Printer jams",
        stage: working,
        entry: { id: ticketId, state: draft },
      },
    },
  },
};

describe("record statusbar declarations", () => {
  test("a record declares its status field, main stages and update", () => {
    const { GET } = createEndpoint({
      ...recordConfig,
      ui: {
        kind: "record",
        status: {
          field: "stage",
          stages: ["new", "working", "done"],
          update: stageUpdate,
        },
      },
    });
    expect(stageUpdate).toEqual({
      method: "PATCH",
      path: ["fixtures", "tickets", "[ticketId]"],
      bind: { urlPathParams: { ticketId: "id" }, data: { stage: "stage" } },
    });
    const parsed = endpointUiMetaSchema.safeParse(GET.ui);
    expect(parsed.success).toBe(true);
    expect(JSON.parse(JSON.stringify(parsed.data))).toEqual(GET.ui);
  });

  test("a status inside one container binds from that container", () => {
    const { GET } = createEndpoint({
      ...recordConfig,
      ui: { kind: "record", status: { field: "entry.state" } },
    });
    expect(endpointUiMetaSchema.safeParse(GET.ui).success).toBe(true);
  });

  test("only record pages carry a statusbar", () => {
    const status = { field: "stage" };
    expect(
      endpointUiMetaSchema.safeParse({ kind: "record", status }).success,
    ).toBe(true);
    expect(
      endpointUiMetaSchema.safeParse({ kind: "collection", status }).success,
    ).toBe(false);
    expect(endpointUiMetaSchema.safeParse({ status }).success).toBe(false);
  });

  test("an update is a mutation that sends the chosen stage", () => {
    const path = ["fixtures", "tickets", "[ticketId]"];
    const bind = {
      urlPathParams: { ticketId: "id" },
      data: { stage: "stage" },
    };
    expect(
      recordStatusSchema.safeParse({
        field: "stage",
        update: { method: "PATCH", path, bind },
      }).success,
    ).toBe(true);
    expect(
      recordStatusSchema.safeParse({
        field: "stage",
        update: { method: "GET", path, bind },
      }).success,
    ).toBe(false);
    expect(
      recordStatusSchema.safeParse({
        field: "stage",
        update: {
          method: "PATCH",
          path,
          bind: { urlPathParams: { ticketId: "id" } },
        },
      }).success,
    ).toBe(false);
    expect(
      recordStatusSchema.safeParse({
        field: "entry.state",
        update: {
          method: "PATCH",
          path,
          bind: { data: { stage: { row: "state" } } },
        },
      }).success,
    ).toBe(true);
    expect(recordStatusSchema.safeParse({ field: "__proto__" }).success).toBe(
      false,
    );
    expect(recordStatusSchema.safeParse({ field: "a.b.c" }).success).toBe(
      false,
    );
  });
});

// These authoring regressions are checked by the scoped compiler gate.
function invalidDeclarations(): void {
  createEndpoint({
    ...recordConfig,
    // @ts-expect-error A text field without enum options has no stages.
    ui: { kind: "record", status: { field: "title" } },
  });
  createEndpoint({
    ...recordConfig,
    // @ts-expect-error The stage is not one of the field's options.
    ui: { kind: "record", status: { field: "stage", stages: ["closed"] } },
  });
  createEndpoint({
    ...recordConfig,
    // @ts-expect-error Only record pages carry a statusbar.
    ui: { kind: "collection", status: { field: "stage" } },
  });
  // @ts-expect-error The target needs its path parameter bound.
  recordStatusRef(fields, "stage", update, { data: { stage: "stage" } });
  recordStatusRef(fields, "stage", update, {
    urlPathParams: { ticketId: "id" },
    // @ts-expect-error A text field cannot fill the stage enum.
    data: { stage: "title" },
  });
}
void invalidDeclarations;
