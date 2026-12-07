import { expect, test } from "bun:test";
import { z } from "zod";

import { createEndpoint } from "../../../core/definition/create";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { recordStatusRef } from "../../../core/definition/record-status";
import { UserRole } from "../../../identity/roles/enum";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "../../_shared/utils";
import { bindRecordStatusUpdate, readRecordStatus } from "./status-model";

const message = { title: "Test", description: "Test" };
const category: "payments" = "payments";
const icon: "list" = "list";
const base = {
  title: "Bill",
  titleShort: "Bill",
  description: "Statusbar fixtures",
  category,
  icon,
  tags: ["records"],
  allowedRoles: [UserRole.ADMIN],
  successTypes: message,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: message,
    [EndpointErrorTypes.NETWORK_ERROR]: message,
    [EndpointErrorTypes.UNAUTHORIZED]: message,
    [EndpointErrorTypes.FORBIDDEN]: message,
    [EndpointErrorTypes.NOT_FOUND]: message,
    [EndpointErrorTypes.SERVER_ERROR]: message,
    [EndpointErrorTypes.UNKNOWN_ERROR]: message,
    [EndpointErrorTypes.UNSAVED_CHANGES]: message,
    [EndpointErrorTypes.CONFLICT]: message,
  },
};
const id = "6578470a-e66c-4f39-abe6-41f0c63cba6f";
const statuses = ["draft", "approved", "paid", "disputed"] as const;
const options = [
  { value: "draft", label: "enums.draft" },
  { value: "approved", label: "enums.approved" },
  { value: "paid", label: "enums.paid" },
  { value: "disputed", label: "enums.disputed" },
];
const fields = objectField({
  type: WidgetType.CONTAINER,
  usage: { request: "urlPathParams", response: true },
  children: {
    billId: requestUrlPathParamsField({
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "Bill ID",
      schema: z.uuid(),
    }),
    id: responseField({ type: WidgetType.TEXT, schema: z.uuid() }),
    status: responseField({
      type: WidgetType.BADGE,
      enumOptions: options,
      schema: z.enum(statuses),
    }),
    journal: objectField({
      type: WidgetType.CONTAINER,
      usage: { response: true },
      children: {
        state: responseField({
          type: WidgetType.TEXT,
          schema: z.string(),
        }),
        phase: responseField({
          type: WidgetType.BADGE,
          enumOptions: [
            { value: "open", label: "Open" },
            { value: "closed", label: "Closed" },
          ],
          schema: z.enum(["open", "closed"]),
        }),
      },
    }),
  },
});
const { GET: record } = createEndpoint({
  ...base,
  method: Methods.GET,
  path: ["fixtures", "bills", "[billId]"],
  fields,
  examples: {
    urlPathParams: { default: { billId: id } },
    responses: {
      default: {
        id,
        status: "approved",
        journal: { state: "booked", phase: "open" },
      },
    },
  },
});
const { PATCH: update } = createEndpoint({
  ...base,
  method: Methods.PATCH,
  path: ["fixtures", "bills", "[billId]"],
  fields: objectField({
    type: WidgetType.CONTAINER,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      billId: requestUrlPathParamsField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "Bill ID",
        schema: z.uuid(),
      }),
      status: requestField({
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "Status",
        options,
        schema: z.enum(statuses),
      }),
      saved: responseField({ type: WidgetType.TEXT, schema: z.boolean() }),
    },
  }),
  examples: {
    requests: { default: { status: "approved" } },
    urlPathParams: { default: { billId: id } },
    responses: { default: { saved: true } },
  },
});

test("stages follow the enum options in declared order", () => {
  const model = readRecordStatus(
    record,
    { field: "status" },
    { id, status: "approved" },
  );
  expect(model.options.map((option) => option.value)).toEqual([...statuses]);
  expect(model.options[1]?.label).toBe("enums.approved");
  expect(model.value).toBe("approved");
});

test("off-path states show only while the record is in them", () => {
  const stages = ["draft", "approved", "paid"];
  expect(
    readRecordStatus(record, { field: "status", stages }, { status: "paid" })
      .options.length,
  ).toBe(3);
  expect(
    readRecordStatus(
      record,
      { field: "status", stages },
      { status: "disputed" },
    ).options.map((option) => option.value),
  ).toEqual(["draft", "approved", "paid", "disputed"]);
});

test("a status one container deep reads its container", () => {
  const model = readRecordStatus(
    record,
    { field: "journal.phase" },
    { journal: { phase: "closed", state: "x" } },
  );
  expect(model.options.map((option) => option.label)).toEqual([
    "Open",
    "Closed",
  ]);
  expect(model.value).toBe("closed");
  expect(model.row).toEqual({ phase: "closed", state: "x" });
});

test("fields without options and missing data draw nothing", () => {
  expect(
    readRecordStatus(record, { field: "journal.state" }, {}).options,
  ).toEqual([]);
  expect(readRecordStatus(record, { field: "status" }, undefined).value).toBe(
    undefined,
  );
});

test("a click binds the chosen stage and the record's identity", () => {
  const ref = recordStatusRef(fields, "status", update, {
    urlPathParams: { billId: "id" },
    data: { status: "status" },
  });
  const model = readRecordStatus(
    record,
    { field: "status" },
    { id, status: "draft" },
  );
  expect(bindRecordStatusUpdate(ref, update, model, "approved")).toEqual({
    ok: true,
    args: { data: { status: "approved" }, urlPathParams: { billId: id } },
  });
  expect(bindRecordStatusUpdate(ref, update, model, "unknown").ok).toBe(false);
  expect(
    bindRecordStatusUpdate(
      ref,
      update,
      { row: { status: "draft" }, leaf: "status" },
      "paid",
    ).ok,
  ).toBe(false);
  expect(bindRecordStatusUpdate(ref, record, model, "paid").ok).toBe(false);
});
