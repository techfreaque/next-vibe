/**
 * Store an account's cost behaviour and cost class. "Automatic" clears the
 * stored value so the suggestion from the account subtype applies again.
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

import { accountingAllowedRoles } from "../../shared/allowed-roles";
import {
  costBehaviorErrorTypes,
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_COMPANY_ID,
} from "../definition-shared";
import {
  BreakEvenRoleDB,
  BreakEvenRoleOptions,
  CostBehaviorChoiceDB,
  CostBehaviorChoiceOptions,
  CostClassChoiceDB,
  CostClassChoiceOptions,
  CostClassDB,
  CostClassOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const CostClassifyWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CostClassifyWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "cost-behavior", "classify"],
  aliases: ["coa-cost-classify", "cost-classify"],
  allowedRoles: accountingAllowedRoles,
  title: "classify.title" as const,
  titleShort: "classify.titleShort" as const,
  description: "classify.description" as const,
  category: "accounting",
  subCategory: "Accounts",
  icon: "tag" as const,
  tags: ["tags.accounting" as const, "tags.costs" as const],
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: CostClassifyWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.accountId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../account/list/definition")).default.GET,
        labelField: "name",
      }),
      costBehavior: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.costBehavior" as const,
        description: "fields.costBehaviorHelp" as const,
        options: CostBehaviorChoiceOptions,
        schema: z.enum(CostBehaviorChoiceDB),
      }),
      costClass: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.costClass" as const,
        description: "fields.costClassHelp" as const,
        options: CostClassChoiceOptions,
        schema: z.enum(CostClassChoiceDB),
      }),

      code: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.code" as const,
        schema: z.string(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name" as const,
        schema: z.string(),
      }),
      role: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.role" as const,
        options: BreakEvenRoleOptions,
        schema: z.enum(BreakEvenRoleDB),
      }),
      roleSuggested: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "report.automatic" as const,
        schema: z.boolean(),
      }),
      effectiveCostClass: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.costClass" as const,
        options: CostClassOptions,
        schema: z.enum(CostClassDB).nullable(),
      }),
      costClassSuggested: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "report.automatic" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: costBehaviorErrorTypes,
  successTypes: {
    title: "classify.success" as const,
    description: "classify.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        accountId: EXAMPLE_ACCOUNT_ID,
        costBehavior: "enums.costBehavior.variable",
        costClass: "enums.costClass.direct",
      },
    },
    responses: {
      default: {
        code: "518",
        name: "Payment provider fees",
        role: "enums.costBehavior.variable",
        roleSuggested: false,
        effectiveCostClass: "enums.costClass.direct",
        costClassSuggested: false,
      },
    },
  },
});

export type CostClassifyRequest = typeof POST.types.RequestOutput;
export type CostClassifyResponse = typeof POST.types.ResponseOutput;

export default { POST };
