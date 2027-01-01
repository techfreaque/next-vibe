/**
 * Time Off Balance
 * GET: per employee and type for one year: allocated, taken (approved),
 * pending (submitted) and remaining.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TimeOffUnit } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { balanceRowsField } from "../../shared/balance-fields";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../shared/definition-shared";
import {
  hrCompanyFilterField,
  hrPagingFields,
  hrSearchField,
} from "../../shared/list-fields";
import {
  FIRST_BALANCE_YEAR,
  LAST_BALANCE_YEAR,
  TIME_OFF_BALANCE_ALIAS,
} from "./layout";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.year.label",
});
const BalanceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffBalanceWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "time-off", "balance"],
  aliases: [TIME_OFF_BALANCE_ALIAS],
  title: "balance.title" as const,
  titleShort: "balance.titleShort" as const,
  description: "balance.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "bar-chart" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "report", scope: "company" },

  fields: customWidgetObject({
    render: BalanceWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      ...senseSourceRequestFields(scopedTranslation, {
        range: "fields.year.label",
        figures: "balance.title",
      }),
      page: {
        ...hrPagingFields.page,
        hidden: true,
        includeInCacheKey: true,
        schema: hrPagingFields.page.schema.optional(),
      },
      leaveBalances: senseFigureField(scopedTranslation, "records", {
        label: "balance.title",
      }),
      companyId: { ...hrCompanyFilterField, includeInCacheKey: true },
      search: {
        ...hrSearchField,
        description: "balance.search",
        placeholder: "balance.search",
        includeInCacheKey: true,
      },
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        description: "fields.employeeFilter.description" as const,
        columns: 6,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../employee/list/definition")).default.GET,
        labelField: "name",
      }),
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "year",
        label: "fields.year.label" as const,
        description: "fields.balanceYear.description" as const,
        columns: 6,
        includeInCacheKey: true,
        schema: z.coerce
          .number()
          .int()
          .min(FIRST_BALANCE_YEAR)
          .max(LAST_BALANCE_YEAR)
          .optional(),
      }),

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.selectedCompanyId" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      yearApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.year.label" as const,
        schema: z.number(),
      }),
      balances: balanceRowsField,
    },
  }),

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "balance.success.title" as const,
    description: "balance.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: HR_EXAMPLE_IDS.company, year: 2026 },
    },
    responses: {
      default: {
        selectedCompanyId: HR_EXAMPLE_IDS.company,
        yearApplied: 2026,
        balances: [
          {
            employeeId: HR_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            typeId: HR_EXAMPLE_IDS.type,
            typeName: "Paid leave",
            unit: TimeOffUnit.DAYS,
            allocated: 25,
            taken: 5,
            pending: 0,
            remaining: 20,
            left: "20 days",
            allowanceEntered: true,
            carriedIn: 0,
            carriedOut: 0,
            lastYearLeft: 0,
            why: "25 days allowance, 5 days approved (3 – 7 Aug)",
          },
        ],
      },
    },
  },
});

export type TimeOffBalanceRequestOutput = typeof GET.types.RequestOutput;
export type TimeOffBalanceResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
