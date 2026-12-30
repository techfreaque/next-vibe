/**
 * CRM Activity List
 * GET: planned calls, emails, meetings and to-dos across the pipeline, with
 * "my overdue", "today" and "this week" presets.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CrmActivityDue,
  CrmActivityDueDB,
  CrmActivityDueOptions,
  CrmActivityKindDB,
  CrmActivityKindOptions,
} from "../../enum";
import { type CrmTranslationKey, scopedTranslation } from "../../i18n";
import opportunityGet from "../../opportunity/[opportunityId]/get/definition";
import {
  CRM_EXAMPLE_IDS,
  crmAllowedRoles,
  crmDayResponseSchema,
  crmErrorTypes,
} from "../../shared/endpoint-basics";
import activityDone from "../[activityId]/done/definition";
import activityUpdate from "../[activityId]/update/definition";
import { CRM_ACTIVITIES_ALIAS } from "./constants";

const ActivityListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CrmActivityListWidget })),
);

const fields = customWidgetObject({
  render: ActivityListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "fields.companyId.label" as const,
      description: "fields.companyId.description" as const,
      placeholder: "fields.companyId.placeholder" as const,
      schema: z.uuid().optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.activitySearch.description" as const,
      placeholder: "fields.activitySearch.placeholder" as const,
      includeInCacheKey: true,
      schema: z.string().trim().min(1).max(200).optional(),
    }),
    due: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.due.label" as const,
      description: "fields.due.description" as const,
      placeholder: "fields.due.placeholder" as const,
      options: CrmActivityDueOptions,
      schema: z.enum(CrmActivityDueDB).optional(),
    }),
    kind: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.kind.label" as const,
      description: "fields.kind.description" as const,
      placeholder: "fields.kind.placeholder" as const,
      options: CrmActivityKindOptions,
      schema: z.enum(CrmActivityKindDB).optional(),
    }),
    mine: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.mine.label" as const,
      description: "fields.mine.description" as const,
      schema: z.boolean().optional(),
    }),
    includeDone: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.includeDone.label" as const,
      description: "fields.includeDone.description" as const,
      schema: z.boolean().optional(),
    }),
    opportunityId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.opportunityId.label" as const,
      description: "fields.opportunityId.description" as const,
      hidden: true,
      schema: z.uuid().optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      schema: z.coerce.number().int().min(1).max(200).default(50),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.total" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.page.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.pageSize.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    activities: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          summary: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.summary" as const,
            schema: z.string(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.kind" as const,
            enumOptions: CrmActivityKindOptions,
            schema: z.enum(CrmActivityKindDB),
          }),
          opportunityId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.opportunity" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          opportunityTitle: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.opportunityTitle" as const,
            schema: z.string(),
          }),
          contactName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.contactName" as const,
            hidden: true,
            schema: z.string().nullable().optional(),
          }),
          phone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.phone" as const,
            hidden: true,
            schema: z.string().nullable().optional(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "response.dueDate" as const,
            schema: crmDayResponseSchema.nullable(),
          }),
          assignedName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.assignedName" as const,
            schema: z.string().nullable(),
          }),
          overdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.nextActivityOverdue" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          doneAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.doneAt" as const,
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
  },
});

type ActivityPreset = NonNullable<
  ResourceViewConfig<CrmTranslationKey, typeof fields>["presets"]
>[number];

const presets: ActivityPreset[] = [
  {
    id: "my-overdue",
    title: "activityList.widget.presetOverdue",
    request: { mine: true, due: CrmActivityDue.OVERDUE },
  },
  {
    id: "today",
    title: "activityList.widget.presetToday",
    request: { due: CrmActivityDue.TODAY },
  },
  {
    id: "this-week",
    title: "activityList.widget.presetWeek",
    request: { due: CrmActivityDue.WEEK },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["crm", "activity", "list"],
  aliases: [CRM_ACTIVITIES_ALIAS] as const,
  title: "activityList.title" as const,
  titleShort: "activityList.titleShort" as const,
  description: "activityList.description" as const,
  category: "crm",
  subCategory: "CRM: Activities",
  icon: "calendar" as const,
  tags: ["tags.crm" as const, "tags.activity" as const],
  allowedRoles: crmAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "crm-activity",
    scope: "company",
    view: {
      rows: "activities",
      identity: "id",
      title: "summary",
      presentation: {
        priority: ["kind", "dueDate", "opportunityTitle", "assignedName"],
      },
      columns: [
        "summary",
        "kind",
        "opportunityTitle",
        "dueDate",
        "assignedName",
        "doneAt",
      ],
      filters: ["search", "due", "kind", "mine", "includeDone"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: { field: "kind", filter: "kind" },
      calendar: { field: "dueDate", basis: "date" },
      savable: ["due", "kind", "mine"],
      presets,
      empty: { title: "activityList.widget.empty" },
      open: resourceViewRef(fields, "activities", opportunityGet.GET, {
        urlPathParams: { opportunityId: "opportunityId" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "activities",
          activityUpdate.PATCH,
          { urlPathParams: { activityId: "id" } },
          { when: { field: "doneAt", in: [null] } },
        ),
        resourceViewRef(
          fields,
          "activities",
          activityDone.POST,
          { urlPathParams: { activityId: "id" } },
          { placement: "button", when: { field: "doneAt", in: [null] } },
        ),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: crmErrorTypes,

  successTypes: {
    title: "activityList.success.title" as const,
    description: "activityList.success.description" as const,
  },

  examples: {
    requests: {
      default: { companyId: CRM_EXAMPLE_IDS.company, page: 1, pageSize: 50 },
    },
    responses: {
      default: {
        selectedCompanyId: CRM_EXAMPLE_IDS.company,
        canWrite: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        activities: [
          {
            id: CRM_EXAMPLE_IDS.activity,
            summary: "Call about the offer",
            kind: "enums.activityKind.call",
            opportunityId: CRM_EXAMPLE_IDS.opportunity,
            opportunityTitle: "20 office chairs",
            dueDate: "2026-12-09",
            assignedName: "Anna",
            overdue: false,
            doneAt: null,
          },
        ],
      },
    },
  },
});

export type CrmActivityListRequestOutput = typeof GET.types.RequestOutput;
export type CrmActivityListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
