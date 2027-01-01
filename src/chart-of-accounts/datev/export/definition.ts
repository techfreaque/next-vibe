import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  common,
  companyField,
  exampleCompany,
  fromField,
  output,
  toField,
} from "../fields";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["chart-of-accounts", "datev", "export"],
  aliases: ["datev-export"],
  title: "exportTitle",
  titleShort: "exportTitle",
  description: "exportDescription",
  icon: "download",
  successTypes: { title: "ready", description: "ready" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((module) => ({
        default: module.DatevExportWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      dateFrom: fromField,
      dateTo: toField,
      filename: output("filename", z.string()),
      bookingCount: output("bookings", z.number().int()),
      partnerCount: output("partners", z.number().int()),
      documentCount: output("documents", z.number().int()),
      /** Base64 of the ZIP. */
      contents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "contents",
        schema: z.string(),
        hidden: true,
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        dateFrom: "2026-11-01",
        dateTo: "2026-11-30",
      },
    },
    responses: {
      default: {
        filename: "DATEV_2026-11-01_2026-11-30.zip",
        bookingCount: 12,
        partnerCount: 4,
        documentCount: 6,
        contents: "UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==",
      },
    },
  },
});

export type DatevExportResponseOutput = typeof POST.types.ResponseOutput;
export default { POST } as const;
