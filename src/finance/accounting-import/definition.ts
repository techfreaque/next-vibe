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

import { common, exampleCompany } from "./fields";
import { scopedTranslation } from "./i18n";
import { MAX_SOURCE_BASE64 } from "./limits";
import { currencySchema, format, reviewSchema } from "./model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "accounting-import"],
  aliases: ["accounting-import-review"],
  title: "title",
  titleShort: "title",
  description: "description",
  admin: { role: "create" },
  ui: { kind: "report", scope: "company" },
  icon: "upload",
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "company",
        schema: z.uuid(),
      }),
      sourceCurrency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "currency",
        description: "currencyHelp",
        schema: currencySchema,
      }),
      source: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "base64",
        schema: z.string().min(1).max(MAX_SOURCE_BASE64),
      }),
      review: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "review",
        schema: reviewSchema,
      }),
    },
  }),
  successTypes: { title: "review", description: "reviewHelp" },
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        sourceCurrency: "EUR",
        source:
          "PHA6ZGF0YVBhY2sgeG1sbnM6cD0iaHR0cDovL3d3dy5zdG9ybXdhcmUuY3ovc2NoZW1hL3ZlcnNpb25fMi9kYXRhLnhzZCIgeG1sbnM6aT0iaHR0cDovL3d3dy5zdG9ybXdhcmUuY3ovc2NoZW1hL3ZlcnNpb25fMi9pbnZvaWNlLnhzZCIgdmVyc2lvbj0iMi4wIiBpZD0iZXhwb3J0LTEiIGljbz0iMTIzNDU2NzgiIGFwcGxpY2F0aW9uPSJQT0hPREEiPjxwOmRhdGFQYWNrSXRlbSBpZD0iaW52b2ljZXMiIHZlcnNpb249IjIuMCI+PGk6aW52b2ljZSB2ZXJzaW9uPSIyLjAiPjxpOmludm9pY2VIZWFkZXI+PGk6aW52b2ljZVR5cGU+aXNzdWVkSW52b2ljZTwvaTppbnZvaWNlVHlwZT48L2k6aW52b2ljZUhlYWRlcj48L2k6aW52b2ljZT48L3A6ZGF0YVBhY2tJdGVtPjwvcDpkYXRhUGFjaz4=",
      },
    },
    responses: {
      default: {
        review: {
          companyId: exampleCompany,
          companyName: "Example",
          currency: "EUR",
          provenance: {
            format,
            sha256:
              "3c9df73d58c27a62ee43f8312cebe0d8744260aeba80b50128e602a5e425b5a2",
            sourceUnit: "12345678",
            packId: "export-1",
            envelope: "dataPack",
            encoding: "utf-8",
            programVersion: null,
          },
          rows: [
            {
              row: 1,
              sourceItemId: "invoices",
              document: null,
              issue: "kind",
              vendorName: null,
              token: null,
              billId: null,
            },
          ],
          sourceCount: 1,
          reconciledCount: 0,
          readyCount: 0,
          appliedCount: 0,
          reconciledTotals: { net: 0, tax: 0, gross: 0 },
        },
      },
    },
  },
});

export type PreviewInput = typeof POST.types.RequestOutput;

export default { POST } as const;
