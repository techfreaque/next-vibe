/**
 * Project Record
 * GET: one project with smart counts (open tasks, hours against budget, to
 * invoice, invoiced), its invoices and, for OWNER, ADMIN and ACCOUNTANT,
 * profitability: earned net revenue (open and paid invoices minus credit
 * notes, in the company currency) minus hours times employee cost.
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
  objectOptionalField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { InvoiceStatusDB } from "@/payment/enum";

import {
  ProjectBillingMode,
  ProjectBillingModeDB,
  ProjectBillingModeOptions,
  ProjectStatus,
  ProjectStatusDB,
  ProjectStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { billedPeriodFields } from "../../../shared/billing-period";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";

const ProjectGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["projects", "project", "[projectId]", "get"],
  aliases: ["projects-project"],
  title: "projectGet.title" as const,
  titleShort: "projectGet.titleShort" as const,
  description: "projectGet.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "briefcase" as const,
  tags: ["tags.projects" as const, "tags.project" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "record", recordOf: "project", scope: "company" },

  fields: customWidgetObject({
    render: ProjectGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      projectId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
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
      code: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.code.label" as const,
        schema: z.string().nullable(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.status.label" as const,
        options: ProjectStatusOptions,
        schema: z.enum(ProjectStatusDB),
      }),
      partnerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      partnerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerId.label" as const,
        schema: z.string().nullable(),
      }),
      managerEmployeeId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.managerEmployeeId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      managerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.managerEmployeeId.label" as const,
        schema: z.string().nullable(),
      }),
      billingMode: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "fields.billingMode.label" as const,
        options: ProjectBillingModeOptions,
        schema: z.enum(ProjectBillingModeDB),
      }),
      hourlyRate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.hourlyRate.label" as const,
        schema: z.number().nullable(),
      }),
      fixedPrice: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.fixedPrice.label" as const,
        schema: z.number().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency.label" as const,
        schema: z.string(),
      }),
      budgetHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.budgetHours.label" as const,
        schema: z.number().nullable(),
      }),
      dimensionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.dimensionId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      startDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.startDate.label" as const,
        schema: z.string().nullable(),
      }),
      overdue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "enums.inbox.overdue" as const,
        hidden: true,
        schema: z.boolean().optional(),
      }),
      endDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.endDate.label" as const,
        schema: z.string().nullable(),
      }),
      description: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.description.label" as const,
        schema: z.string().nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canInvoice: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canInvoice" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      tasksOpen: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.tasksOpen" as const,
        schema: z.number(),
      }),
      tasksTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.tasksTotal" as const,
        schema: z.number(),
      }),
      hoursLogged: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.hoursLogged" as const,
        schema: z.number(),
      }),
      billableHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.billableHours" as const,
        schema: z.number(),
      }),
      toInvoiceHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.toInvoiceHours" as const,
        schema: z.number(),
      }),
      toInvoiceAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.toInvoiceAmount" as const,
        schema: z.number(),
      }),
      invoicedHours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.invoicedHours" as const,
        schema: z.number(),
      }),
      invoicedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.invoicedAmount" as const,
        schema: z.number(),
      }),
      invoices: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            invoiceId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.invoiceId" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            number: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.invoiceNumber" as const,
              schema: z.string(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.invoiceStatus" as const,
              schema: z.enum(InvoiceStatusDB),
            }),
            hours: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.hours.label" as const,
              schema: z.number(),
            }),
            ...billedPeriodFields,
            createdAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "response.createdAt" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      profitability: objectOptionalField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "response.profitability" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          revenue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.revenue" as const,
            schema: z.number(),
          }),
          cost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.cost" as const,
            schema: z.number(),
          }),
          margin: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.margin" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency.label" as const,
            schema: z.string(),
          }),
          costUnknownHours: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.costUnknownHours" as const,
            schema: z.number(),
          }),
        },
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectGet.success.title" as const,
    description: "projectGet.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { projectId: PROJECTS_EXAMPLE_IDS.project } },
    responses: {
      default: {
        id: PROJECTS_EXAMPLE_IDS.project,
        companyId: PROJECTS_EXAMPLE_IDS.company,
        name: "Website relaunch",
        code: "WEB-26",
        status: ProjectStatus.ACTIVE,
        partnerId: PROJECTS_EXAMPLE_IDS.partner,
        partnerName: "Nordlicht GmbH",
        managerEmployeeId: PROJECTS_EXAMPLE_IDS.employee,
        managerName: "Anna Weber",
        billingMode: ProjectBillingMode.TIME_AND_MATERIALS,
        hourlyRate: 90,
        fixedPrice: null,
        currency: "EUR",
        budgetHours: 120,
        dimensionId: PROJECTS_EXAMPLE_IDS.dimension,
        startDate: "2026-12-01",
        endDate: "2027-03-31",
        description: null,
        canWrite: true,
        canInvoice: true,
        tasksOpen: 4,
        tasksTotal: 9,
        hoursLogged: 42.5,
        billableHours: 40,
        toInvoiceHours: 15,
        toInvoiceAmount: 1350,
        invoicedHours: 25,
        invoicedAmount: 2250,
        invoices: [
          {
            invoiceId: PROJECTS_EXAMPLE_IDS.invoice,
            number: "AR-123e4567-000042",
            status: "enums.invoiceStatus.draft",
            hours: 25,
            periodStart: "2026-12-29",
            periodEnd: "2026-12-31",
            createdAt: "2026-12-31T10:00:00.000Z",
          },
        ],
        profitability: {
          revenue: 2250,
          cost: 1700,
          margin: 550,
          currency: "EUR",
          costUnknownHours: 0,
        },
      },
    },
  },
});

export type ProjectGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
