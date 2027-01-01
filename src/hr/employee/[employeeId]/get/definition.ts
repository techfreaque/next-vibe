/**
 * Employee Record
 * GET: one employee with department, manager, direct reports and time off
 * balances for the year. IBAN, hourly cost and notes only for OWNER, ADMIN
 * and ACCOUNTANT.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  EmploymentType,
  EmploymentTypeDB,
  EmploymentTypeOptions,
  TimeOffUnit,
  WorkWeekdayDB,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { balanceRowsField } from "../../../shared/balance-fields";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";

const EmployeeGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EmployeeGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "employee", "[employeeId]", "get"],
  aliases: ["hr-employee"],
  title: "employeeGet.title" as const,
  titleShort: "employeeGet.titleShort" as const,
  description: "employeeGet.description" as const,
  category: "hr",
  subCategory: "HR: Employees",
  icon: "user" as const,
  tags: ["tags.hr" as const, "tags.employee" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "record", recordOf: "hr-employee", scope: "company" },

  fields: customWidgetObject({
    render: EmployeeGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      employeeId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId.label" as const,
        description: "fields.employeeId.description" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.name.label" as const,
        schema: z.string(),
      }),
      employeeNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.employeeNumber.label" as const,
        schema: z.string().nullable(),
      }),
      jobTitle: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.jobTitle.label" as const,
        schema: z.string().nullable(),
      }),
      workEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.workEmail.label" as const,
        schema: z.string().nullable(),
      }),
      workPhone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.workPhone.label" as const,
        schema: z.string().nullable(),
      }),
      departmentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.departmentId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      departmentName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.departmentId.label" as const,
        schema: z.string().nullable(),
      }),
      managerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.managerId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      managerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.managerId.label" as const,
        schema: z.string().nullable(),
      }),
      employmentType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.employmentType.label" as const,
        options: EmploymentTypeOptions,
        schema: z.enum(EmploymentTypeDB),
      }),
      weeklyHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.weeklyHours.label" as const,
        schema: z.number().nullable(),
      }),
      startDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startDate.label" as const,
        schema: z.string().nullable(),
      }),
      endDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.endDate.label" as const,
        schema: z.string().nullable(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country.label" as const,
        schema: z.string().nullable(),
      }),
      workplace: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country.label" as const,
        hidden: true,
        schema: z.object({
          country: z.string().nullable(),
          region: z.string().nullable(),
        }),
      }),
      workWeek: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.workWeek.label" as const,
        schema: z.array(z.enum(WorkWeekdayDB)).nullable(),
      }),
      extraWorkDays: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.extraWorkDays.label" as const,
        schema: z.array(z.iso.date()),
      }),
      daysOff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.daysOff.label" as const,
        schema: z.array(z.iso.date()),
      }),
      loginEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.loginEmail.label" as const,
        schema: z.string().nullable(),
      }),
      isActive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isActive.label" as const,
        schema: z.boolean(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canRequestTimeOff: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.requestTimeOff" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canSeePrivate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canSeePrivate" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      iban: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.iban.label" as const,
        schema: z.string().nullable(),
      }),
      hourlyCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.hourlyCost.label" as const,
        schema: z.number().nullable(),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.notes.label" as const,
        schema: z.string().nullable(),
      }),
      directReports: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.id" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.name.label" as const,
              schema: z.string(),
            }),
            jobTitle: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.jobTitle.label" as const,
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
      year: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.year.label" as const,
        schema: z.number(),
      }),
      daysTakenThisYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.daysTakenThisYear" as const,
        schema: z.number().nullable(),
      }),
      balances: balanceRowsField,
    },
  }),

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "employeeGet.success.title" as const,
    description: "employeeGet.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { employeeId: HR_EXAMPLE_IDS.employee } },
    responses: {
      default: {
        id: HR_EXAMPLE_IDS.employee,
        companyId: HR_EXAMPLE_IDS.company,
        name: "Anna Weber",
        employeeNumber: "E-0001",
        jobTitle: "Warehouse lead",
        workEmail: "anna.weber@example.com",
        workPhone: null,
        departmentId: HR_EXAMPLE_IDS.department,
        departmentName: "Warehouse",
        managerId: HR_EXAMPLE_IDS.manager,
        managerName: "Jonas Klein",
        employmentType: EmploymentType.FULL_TIME,
        weeklyHours: 40,
        startDate: "2026-01-05",
        endDate: null,
        country: "DE",
        workplace: { country: "DE", region: "Bayern" },
        workWeek: null,
        extraWorkDays: [],
        daysOff: [],
        loginEmail: "anna.weber@example.com",
        isActive: true,
        canWrite: true,
        canRequestTimeOff: true,
        canSeePrivate: true,
        iban: "DE89370400440532013000",
        hourlyCost: 32.5,
        notes: null,
        directReports: [],
        year: 2026,
        daysTakenThisYear: 5,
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

export type EmployeeGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
