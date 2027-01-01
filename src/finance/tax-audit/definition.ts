/** Everything for a tax audit of a business year in one place. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { z } from "zod";

import {
  common,
  companyField,
  exampleCompany,
  output,
  yearField,
} from "./fields";
import { auditCheckSchema } from "./model";

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["finance", "tax-audit"],
  aliases: ["tax-audit"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "file-text",
  successTypes: { title: "title", description: "description" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((module) => ({
        default: module.TaxAuditWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      year: yearField,
      companyName: output("company", z.string()),
      /** False when the tax office of the country wants another format. */
      supported: output("titleShort", z.boolean()),
      fromOut: output("from", z.iso.date()),
      toOut: output("to", z.iso.date()),
      checks: output("checksTitle", z.array(auditCheckSchema)),
    },
  }),
  examples: {
    requests: { default: { companyId: exampleCompany, year: 2026 } },
    responses: {
      default: {
        companyName: "Example GmbH",
        supported: true,
        fromOut: "2026-01-01",
        toOut: "2026-12-31",
        checks: [
          { kind: "invoiceGaps", count: 1, values: ["17"], fix: true },
          { kind: "corrections", count: 3, values: [], fix: false },
        ],
      },
    },
  },
});

export type TaxAuditRequestOutput = typeof GET.types.RequestOutput;
export type TaxAuditResponseOutput = typeof GET.types.ResponseOutput;
export default { GET } as const;
