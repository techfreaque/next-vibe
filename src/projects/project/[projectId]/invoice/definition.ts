/**
 * Project Invoice
 * POST: bill a project. HOURS takes the billable hours not yet invoiced (up
 * to a date, or a selection) into ONE draft customer invoice, one line per
 * task or per employee, and marks the hours as billed. MILESTONE bills an
 * amount of a fixed price project. OWNER, ADMIN and ACCOUNTANT.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { parseError } from "next-vibe/core/utils/parse-error";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  InvoiceGrouping,
  InvoiceGroupingDB,
  InvoiceGroupingOptions,
  ProjectInvoiceMode,
  ProjectInvoiceModeDB,
  ProjectInvoiceModeOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  billedPeriodFields,
  billingPeriodFields,
} from "../../../shared/billing-period";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";

const ProjectInvoiceWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ProjectInvoiceWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["projects", "project", "[projectId]", "invoice"],
  aliases: ["projects-project-invoice"],
  title: "projectInvoice.title" as const,
  titleShort: "projectInvoice.titleShort" as const,
  description: "projectInvoice.description" as const,
  category: "projects",
  subCategory: "Projects: Projects",
  icon: "receipt" as const,
  tags: ["tags.projects" as const, "tags.invoicing" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "project", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: ({ logger }) => {
        // Show the saved draft as soon as the write succeeds.
        void projectViewMutationOptions.onSuccess({ logger }).catch((error) => {
          logger.error(
            "Could not refresh project views after saving a draft",
            parseError(error),
          );
        });
      },
    },
  },

  fields: customWidgetObject({
    render: ProjectInvoiceWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      projectId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.projectId.label" as const,
        description: "fields.projectId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.invoiceMode.label" as const,
        description: "fields.invoiceMode.description" as const,
        columns: 6,
        options: ProjectInvoiceModeOptions,
        schema: z.enum(ProjectInvoiceModeDB).default(ProjectInvoiceMode.HOURS),
      }),
      ...billingPeriodFields,
      entryIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.entryIds.label" as const,
        description: "fields.entryIds.description" as const,
        hidden: true,
        schema: z.array(z.uuid()).max(2000).optional(),
      }),
      grouping: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.grouping.label" as const,
        description: "fields.grouping.description" as const,
        columns: 6,
        options: InvoiceGroupingOptions,
        schema: z.enum(InvoiceGroupingDB).default(InvoiceGrouping.PER_TASK),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent",
        label: "fields.taxRate.label" as const,
        description: "fields.taxRate.description" as const,
        placeholder: "fields.taxRate.placeholder" as const,
        columns: 6,
        schema: z.coerce.number().min(0).max(1).optional(),
      }),
      milestoneAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.milestoneAmount.label" as const,
        description: "fields.milestoneAmount.description" as const,
        columns: 6,
        schema: z.coerce.number().positive().max(100_000_000).optional(),
      }),
      milestoneDescription: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.milestoneDescription.label" as const,
        description: "fields.milestoneDescription.description" as const,
        placeholder: "fields.milestoneDescription.placeholder" as const,
        columns: 6,
        schema: z.string().trim().max(400).optional(),
      }),

      invoice: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "response.invoice" as const,
        layoutType: LayoutType.GRID,
        columns: 12,
        usage: { response: true },
        children: {
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceId" as const,
            schema: z.uuid(),
          }),
          number: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceNumber" as const,
            schema: z.string(),
          }),
          mode: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.invoiceMode.label" as const,
            options: ProjectInvoiceModeOptions,
            schema: z.enum(ProjectInvoiceModeDB),
          }),
          hours: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.hours.label" as const,
            schema: z.number(),
          }),
          ...billedPeriodFields,
          entryCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.entryCount" as const,
            schema: z.number(),
          }),
          lineCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.lineCount" as const,
            schema: z.number(),
          }),
          taxRate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.taxRate.label" as const,
            schema: z.number(),
          }),
          netAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.netAmount" as const,
            schema: z.number(),
          }),
          taxAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.taxAmount" as const,
            schema: z.number(),
          }),
          total: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.invoiceTotal" as const,
            schema: z.number(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency.label" as const,
            schema: z.string(),
          }),
        },
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "projectInvoice.success.title" as const,
    description: "projectInvoice.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { projectId: PROJECTS_EXAMPLE_IDS.project } },
    requests: {
      default: {
        mode: ProjectInvoiceMode.HOURS,
        upToDate: "2026-12-31",
        grouping: InvoiceGrouping.PER_TASK,
        taxRate: 0.19,
      },
    },
    responses: {
      default: {
        invoice: {
          invoiceId: PROJECTS_EXAMPLE_IDS.invoice,
          number: "AR-123e4567-000042",
          mode: ProjectInvoiceMode.HOURS,
          hours: 5.5,
          periodStart: "2026-12-29",
          periodEnd: "2026-12-31",
          entryCount: 2,
          lineCount: 2,
          taxRate: 0.19,
          netAmount: 495,
          taxAmount: 94.05,
          total: 589.05,
          currency: "EUR",
        },
      },
    },
  },
});

export type ProjectInvoiceRequestOutput = typeof POST.types.RequestOutput;
export type ProjectInvoiceResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
