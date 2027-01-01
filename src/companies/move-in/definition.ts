/**
 * Moving in: customers, suppliers and products from another program.
 * POST reads a file and shows every row before anything is saved; with
 * `apply` it saves them. GET lists the imports that can be taken back.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { MAX_FILE_BASE64 } from "./constants";
import { MoveInKind, MoveInKindDB, MoveInKindOptions } from "./enum";
import { batchSchema, common, reportSchema } from "./fields";
import { scopedTranslation } from "./i18n";

const MoveInWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MoveInWidget })),
);
const MoveInListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MoveInListWidget })),
);

const companyId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "company",
  schema: z.uuid(),
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

const exampleCompany = "00000000-0000-4000-8000-000000000001";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["companies", "move-in"],
  aliases: ["move-in", "data-import"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "upload",
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: MoveInWidget,
    usage: { request: "data", response: true },
    children: {
      companyId,
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "kind",
        options: MoveInKindOptions,
        schema: z.enum(MoveInKindDB).default(MoveInKind.CUSTOMERS),
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "file",
        description: "fileHint",
        hidden: true,
        schema: z.string().min(1, "errors.file").max(MAX_FILE_BASE64),
      }),
      fileName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "file",
        hidden: true,
        schema: z.string().trim().max(255).default("import.csv"),
      }),
      apply: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "apply",
        hidden: true,
        schema: z.boolean().default(false),
      }),
      report: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: reportSchema,
      }),
    },
  }),
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        kind: MoveInKind.CUSTOMERS,
        file: "RmlybWVubmFtZTtPcnQKQmVpc3BpZWwgR21iSDtCb25u",
        fileName: "kunden.csv",
        apply: false,
      },
    },
    responses: {
      default: {
        report: {
          source: "other",
          rows: [
            {
              line: 2,
              name: "Beispiel GmbH",
              status: "ready",
              message: null,
            },
          ],
          ignored: [],
          ready: 1,
          created: 0,
          exists: 0,
          errors: 0,
        },
      },
    },
  },
});

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["companies", "move-in"],
  aliases: ["move-in-list"],
  title: "history",
  titleShort: "history",
  description: "historyDescription",
  icon: "clock",
  ui: { kind: "report", scope: "company" },
  fields: customWidgetObject({
    render: MoveInListWidget,
    usage: { request: "data", response: true },
    children: {
      companyId,
      batches: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "history",
        schema: z.array(batchSchema),
      }),
    },
  }),
  successTypes: { title: "history", description: "historyDescription" },
  examples: {
    requests: { default: { companyId: exampleCompany } },
    responses: { default: { batches: [] } },
  },
});

export default { GET, POST } as const;
