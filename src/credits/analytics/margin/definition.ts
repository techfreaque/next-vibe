/**
 * What the used credits are worth, what they cost and who paid for them. The
 * same ledger as the usage report, which says who used what.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  creditReportErrorTypes,
  creditReportExamples,
  creditReportFields,
} from "../usage/definition";
import { scopedTranslation } from "../usage/i18n";
import { CREDIT_MARGIN_REPORT_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits", "analytics", "margin"],
  aliases: [CREDIT_MARGIN_REPORT_ALIAS],
  title: "margin.title",
  titleShort: "margin.title",
  description: "margin.description",
  icon: "trending-up",
  category: "credits",
  subCategory: "Management",
  ui: { kind: "dashboard" },
  tags: ["get.tags.margin"],
  allowedRoles: [UserRole.ADMIN],
  options: { formOptions: { autoSubmit: true, debounceMs: 0 } },
  fields: {
    ...creditReportFields,
    children: {
      ...creditReportFields.children,
      // What the business earns leaves its own administrators out.
      includeInternal: {
        ...creditReportFields.children.includeInternal,
        schema: z.boolean().default(false),
      },
    },
  },
  errorTypes: creditReportErrorTypes,
  successTypes: { title: "margin.title", description: "margin.description" },
  examples: creditReportExamples,
});

const definitions = { GET } as const;
export default definitions;
