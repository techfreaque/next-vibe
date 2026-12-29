/**
 * Set or remove a commission plan: a rate and basis for one salesperson, or
 * the company default when no salesperson is given.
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

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import {
  CommissionBasis,
  CommissionBasisDB,
  CommissionBasisOptions,
  PlanAction,
  PlanActionDB,
  PlanActionOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  commissionErrorTypes,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_USER_ID,
} from "../shared/endpoint-basics";

const CommissionPlanWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CommissionPlanWidget })),
);

const planSchema = z.object({
  salespersonUserId: z.uuid().nullable(),
  salespersonName: z.string().nullable(),
  ratePercent: z.number(),
  basis: z.enum(CommissionBasisDB),
  updatedAt: z.string(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["sales", "commission", "plan"],
  aliases: ["sales-commission-plan", "commission-plan"],
  allowedRoles: accountingAllowedRoles,
  title: "plan.title" as const,
  titleShort: "plan.titleShort" as const,
  description: "plan.description" as const,
  category: "sales",
  subCategory: "Sales: Commissions" as const,
  icon: "coins" as const,
  tags: ["tags.sales" as const, "tags.commission" as const],
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: CommissionPlanWidgetLazy,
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
      salespersonUserId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.salespersonUserId" as const,
        description: "fields.salespersonHelp" as const,
        schema: z.uuid().optional(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: PlanActionOptions,
        schema: z.enum(PlanActionDB).default(PlanAction.SAVE),
      }),
      ratePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.ratePercent" as const,
        description: "fields.ratePercentHelp" as const,
        schema: z.coerce.number().min(0).max(100).optional(),
      }),
      basis: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.basis" as const,
        description: "fields.basisHelp" as const,
        options: CommissionBasisOptions,
        schema: z.enum(CommissionBasisDB).default(CommissionBasis.INVOICED),
      }),

      plans: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plans" as const,
        schema: z.array(planSchema),
      }),
    },
  }),
  errorTypes: commissionErrorTypes,
  successTypes: {
    title: "plan.success" as const,
    description: "plan.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        salespersonUserId: EXAMPLE_USER_ID,
        action: "enums.action.save",
        ratePercent: 5,
        basis: "enums.basis.invoiced",
      },
    },
    responses: {
      default: {
        plans: [
          {
            salespersonUserId: EXAMPLE_USER_ID,
            salespersonName: "Jana",
            ratePercent: 5,
            basis: "enums.basis.invoiced",
            updatedAt: "2026-12-11T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type CommissionPlanRequest = typeof POST.types.RequestOutput;
export type CommissionPlanResponse = typeof POST.types.ResponseOutput;

export default { POST };
