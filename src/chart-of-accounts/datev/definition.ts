import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { z } from "zod";

import {
  common,
  companyField,
  exampleCompany,
  fromField,
  output,
  toField,
} from "./fields";
import {
  accountSchema,
  findingSchema,
  handoverSchema,
  settingsSchema,
} from "./model";

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["chart-of-accounts", "datev"],
  aliases: ["tax-adviser-handover", "datev"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  icon: "send",
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },
  successTypes: { title: "title", description: "description" },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((module) => ({
        default: module.DatevHandoverWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      dateFrom: fromField,
      dateTo: toField,
      companyName: output("company", z.string()),
      fromOut: output("from", z.iso.date()),
      toOut: output("to", z.iso.date()),
      /** False when the company's chart is not one of DATEV's. */
      supported: output("titleShort", z.boolean()),
      settings: output("numbersTitle", settingsSchema),
      findings: output("missingTitle", z.array(findingSchema)),
      accounts: output("accountsTitle", z.array(accountSchema)),
      bookingCount: output("bookings", z.number().int()),
      partnerCount: output("partners", z.number().int()),
      documentCount: output("documents", z.number().int()),
      handovers: output("historyTitle", z.array(handoverSchema)),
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
        companyName: "Example company",
        fromOut: "2026-11-01",
        toOut: "2026-11-30",
        supported: true,
        settings: {
          consultantNumber: null,
          clientNumber: null,
          accountLength: 4,
        },
        findings: [{ kind: "missingNumbers", blocking: true, count: 2 }],
        accounts: [],
        bookingCount: 12,
        partnerCount: 4,
        documentCount: 6,
        handovers: [],
      },
    },
  },
});

export type DatevRequestOutput = typeof GET.types.RequestOutput;
export type DatevResponseOutput = typeof GET.types.ResponseOutput;
export default { GET } as const;
