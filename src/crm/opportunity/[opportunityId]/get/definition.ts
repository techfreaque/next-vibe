/**
 * CRM Opportunity Get
 * GET: one deal as an Odoo form: stage statusbar, deal and customer groups,
 * the quote smart button and the activities as chatter.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { supportTicketActivitySchema } from "@/crm/shared/support-ticket-activity.schema";

import {
  CrmActivityKindDB,
  OpportunityStatusDB,
  OpportunityStatusOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmDayResponseSchema,
  crmErrorTypes,
} from "../../../shared/definition-shared";

const OpportunityGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmOpportunityGetWidget })),
);

const text = z.string().nullable();

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "opportunity", "[opportunityId]", "get"],
  aliases: ["crm-opportunity"],
  title: "opportunityGet.title" as const,
  titleShort: "opportunityGet.titleShort" as const,
  description: "opportunityGet.description" as const,
  category: "crm",
  subCategory: "CRM: Pipeline",
  icon: "target" as const,
  tags: ["tags.crm" as const, "tags.opportunity" as const],
  allowedRoles: crmAllowedRoles,
  ui: {
    kind: "record",
    job: "get-paid",
    recordOf: "crm-opportunity",
    scope: "company",
  },

  fields: customWidgetObject({
    render: OpportunityGetWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      opportunityId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.opportunityId.label" as const,
        description: "fields.opportunityId.description" as const,
        placeholder: "fields.opportunityId.placeholder" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "title",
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
      title: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.title" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "response.status" as const,
        enumOptions: OpportunityStatusOptions,
        schema: z.enum(OpportunityStatusDB),
      }),
      stageId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.stage" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      stageName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.stageName" as const,
        schema: z.string(),
      }),
      customer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.customer" as const,
        schema: text,
      }),
      partnerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      contactName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.contactName" as const,
        schema: text,
      }),
      companyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.companyName" as const,
        schema: text,
      }),
      email: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.email" as const,
        schema: text,
      }),
      phone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.phone" as const,
        schema: text,
      }),
      expectedRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.expectedRevenue" as const,
        schema: z.number().nullable(),
      }),
      weightedRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.weightedRevenue" as const,
        schema: z.number().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.currency" as const,
        schema: z.string(),
      }),
      probability: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.probability" as const,
        schema: z.number().int(),
      }),
      expectedCloseDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "response.expectedCloseDate" as const,
        schema: crmDayResponseSchema.nullable(),
      }),
      ownerUserId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.ownerUserId.label" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      ownerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.ownerName" as const,
        schema: text,
      }),
      source: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.source" as const,
        schema: text,
      }),
      tags: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.tags" as const,
        schema: z.array(z.string()),
      }),
      description: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.description" as const,
        schema: text,
      }),
      lostReason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.lostReason" as const,
        schema: text,
      }),
      wonAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.wonAt" as const,
        schema: z.string().nullable(),
      }),
      lostAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.lostAt" as const,
        schema: z.string().nullable(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.createdAt" as const,
        schema: z.string(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      estimate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.estimateId" as const,
        hidden: true,
        schema: z
          .object({
            id: z.uuid(),
            estimateNumber: z.string(),
            status: z.string(),
            total: z.number(),
            currency: z.string(),
          })
          .nullable(),
      }),
      stages: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.stages" as const,
        hidden: true,
        schema: z.array(
          z.object({
            id: z.uuid(),
            name: z.string(),
            probability: z.number().int(),
            isWonStage: z.boolean(),
          }),
        ),
      }),
      supportTickets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.activities" as const,
        hidden: true,
        schema: supportTicketActivitySchema,
      }),
      activities: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.activities" as const,
        hidden: true,
        schema: z.array(
          z.object({
            id: z.uuid(),
            kind: z.enum(CrmActivityKindDB),
            summary: z.string(),
            note: z.string().nullable(),
            dueDate: crmDayResponseSchema.nullable(),
            assignedName: z.string().nullable(),
            doneAt: z.string().nullable(),
            overdue: z.boolean(),
          }),
        ),
      }),
    },
  }),

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "opportunityGet.success.title" as const,
    description: "opportunityGet.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { opportunityId: CRM_EXAMPLE_IDS.opportunity } },
    responses: {
      default: {
        id: CRM_EXAMPLE_IDS.opportunity,
        companyId: CRM_EXAMPLE_IDS.company,
        title: "20 office chairs",
        status: "enums.opportunityStatus.open",
        stageId: CRM_EXAMPLE_IDS.stage,
        stageName: "Qualified",
        customer: "Muster GmbH",
        partnerId: null,
        contactName: "Anna Schmidt",
        companyName: "Muster GmbH",
        email: "anna@example.com",
        phone: null,
        expectedRevenue: 4800,
        weightedRevenue: 1200,
        currency: "EUR",
        probability: 25,
        expectedCloseDate: "2026-12-31",
        ownerUserId: CRM_EXAMPLE_IDS.user,
        ownerName: "Anna",
        source: "Website",
        tags: ["furniture"],
        description: null,
        lostReason: null,
        wonAt: null,
        lostAt: null,
        supportTickets: [],
        createdAt: "2026-12-07T09:00:00.000Z",
        canWrite: true,
        estimate: null,
        stages: [
          {
            id: CRM_EXAMPLE_IDS.stage,
            name: "Qualified",
            probability: 25,
            isWonStage: false,
          },
        ],
        activities: [
          {
            id: CRM_EXAMPLE_IDS.activity,
            kind: "enums.activityKind.call",
            summary: "Call about the offer",
            note: null,
            dueDate: "2026-12-09",
            assignedName: "Anna",
            doneAt: null,
            overdue: false,
          },
        ],
      },
    },
  },
});

export type CrmOpportunityGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
