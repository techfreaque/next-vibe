/**
 * Time Off Request List
 * GET: time off requests by status, on a calendar, with "to approve" and
 * "my requests" views.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import type { ResourceViewConfig } from "next-vibe/core/definition/resource-view";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import employeeDetail from "../../../employee/[employeeId]/get/definition";
import {
  TimeOffRequestScope,
  TimeOffRequestScopeDB,
  TimeOffRequestScopeOptions,
  TimeOffRequestStatus,
  TimeOffRequestStatusDB,
  TimeOffRequestStatusOptions,
  TimeOffUnit,
  TimeOffUnitDB,
  TimeOffUnitOptions,
} from "../../../enum";
import { type HrTranslationKey, scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrDateSchema,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import {
  HR_COMPANY_BINDING,
  HR_PAGING,
  hrCompanyFilterField,
  hrListResponseFields,
  hrPagingFields,
  hrSearchField,
} from "../../../shared/list-fields";
import { FIRST_BALANCE_YEAR, LAST_BALANCE_YEAR } from "../../balance/layout";
import requestApprove from "../[requestId]/approve/definition";
import requestCancel from "../[requestId]/cancel/definition";
import requestRefuse from "../[requestId]/refuse/definition";
import requestSubmit from "../[requestId]/submit/definition";
import { HR_TIME_OFF_ALIAS } from "./constants";

const RequestListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffRequestListWidget })),
);

const TimeOffColumns = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffListControls })),
);

const fields = customWidgetObject({
  render: RequestListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: { ...hrCompanyFilterField, includeInCacheKey: true },
    search: hrSearchField,
    requestId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.requestId.label",
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),
    scope: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.scope.label" as const,
      description: "fields.scope.description" as const,
      columns: 4,
      options: TimeOffRequestScopeOptions,
      schema: z.enum(TimeOffRequestScopeDB).default(TimeOffRequestScope.ALL),
    }),
    fromDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "fields.startDate.label",
      includeInCacheKey: true,
      schema: hrDateSchema.optional(),
    }),
    year: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.year.label",
      includeInCacheKey: true,
      schema: z
        .string()
        .regex(/^\d{4}$/)
        .refine(
          (year) =>
            Number(year) >= FIRST_BALANCE_YEAR &&
            Number(year) <= LAST_BALANCE_YEAR,
        )
        .optional(),
    }),
    onDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "workflow.coverDate",
      hidden: true,
      includeInCacheKey: true,
      schema: hrDateSchema.optional(),
    }),
    departmentId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.departmentId.label",
      description: "fields.departmentFilter.description",
      hidden: true,
      columns: 4,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../../department/list/definition")).default.GET,
      labelField: "name",
    }),
    nextWeek: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "workflow.nextWeek",
      schema: z.boolean().optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.requestStatus.label" as const,
      description: "fields.requestStatus.description" as const,
      columns: 4,
      options: TimeOffRequestStatusOptions,
      includeInCacheKey: true,
      schema: z.enum(TimeOffRequestStatusDB).optional(),
    }),
    employeeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.employeeId.label" as const,
      includeInCacheKey: true,
      description: "fields.employeeFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../../employee/list/definition")).default.GET,
      labelField: "name",
    }),
    typeId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.typeId.label" as const,
      description: "fields.typeFilter.description" as const,
      columns: 4,
      schema: z.uuid().optional(),
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("../../type/list/definition")).default.GET,
      labelField: "name",
    }),
    ...hrPagingFields,

    ...hrListResponseFields,
    department: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.departmentId.label",
      hidden: true,
      schema: z
        .object({ total: z.number().int(), notAway: z.array(z.string()) })
        .optional(),
    }),
    requests: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      columns: 12,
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
          employeeId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.employeeId.label" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          employeeName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.employeeId.label" as const,
            schema: z.string(),
          }),
          departmentId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.departmentId.label",
            hidden: true,
            schema: z.uuid().nullable().optional(),
          }),
          departmentName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.departmentId.label",
            schema: z.string().nullable().optional(),
          }),
          typeName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.typeId.label" as const,
            schema: z.string(),
          }),
          unit: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.unit.label" as const,
            options: TimeOffUnitOptions,
            schema: z.enum(TimeOffUnitDB),
          }),
          startDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.startDate.label" as const,
            schema: z.string(),
          }),
          endDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.endDate.label" as const,
            schema: z.string(),
          }),
          amount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.amount.label" as const,
            schema: z.number(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.requestStatus.label" as const,
            options: TimeOffRequestStatusOptions,
            schema: z.enum(TimeOffRequestStatusDB),
          }),
          reason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.reason.label" as const,
            schema: z.string().nullable(),
          }),
          decisionNote: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.decisionNote.label" as const,
            schema: z.string().nullable(),
          }),
          canSubmit: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.canSubmit" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          canDecide: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.canDecide" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          canCancel: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.canCancel" as const,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

type RequestListPreset = NonNullable<
  ResourceViewConfig<HrTranslationKey, typeof fields>["presets"]
>[number];

const presets: RequestListPreset[] = [
  {
    id: "next-week",
    title: "workflow.nextWeek",
    request: { nextWeek: true },
  },
  {
    id: "to-approve",
    title: "enums.requestScope.toApprove",
    request: { scope: TimeOffRequestScope.TO_APPROVE },
  },
  {
    id: "mine",
    title: "enums.requestScope.mine",
    request: { scope: TimeOffRequestScope.MINE },
  },
  {
    id: "approved",
    title: "enums.timeOffStatus.approved",
    request: { status: TimeOffRequestStatus.APPROVED },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "time-off", "request", "list"],
  aliases: [HR_TIME_OFF_ALIAS] as const,
  title: "requestList.title" as const,
  titleShort: "requestList.titleShort" as const,
  description: "requestList.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "calendar" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "hr-time-off-request",
    scope: "company",
    view: {
      controls: TimeOffColumns,
      rows: "requests",
      identity: "id",
      title: "employeeName",
      presentation: {
        priority: ["status", "amount", "typeName"],
      },
      columns: [
        "employeeName",
        "typeName",
        "startDate",
        "endDate",
        "amount",
        "status",
      ],
      filters: [
        "search",
        "scope",
        "status",
        "employeeId",
        "typeId",
        "departmentId",
        "year",
        "onDate",
        "nextWeek",
      ],
      paging: HR_PAGING,
      company: HR_COMPANY_BINDING,
      group: { field: "status", filter: "status" },
      calendar: { basis: "date", field: "startDate", endField: "endDate" },
      related: [
        resourceViewRef(fields, "requests", employeeDetail.GET, {
          urlPathParams: { employeeId: "employeeId" },
        }),
      ],
      actions: [
        resourceViewRef(
          fields,
          "requests",
          requestSubmit.POST,
          { urlPathParams: { requestId: "id" } },
          {
            openForm: true,
            placement: "button",
            showOnPhone: true,
            when: { field: "canSubmit", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "requests",
          requestApprove.POST,
          { urlPathParams: { requestId: "id" } },
          {
            openForm: true,
            placement: "button",
            showOnPhone: true,
            when: { field: "canDecide", in: [true] },
          },
        ),
        resourceViewRef(
          fields,
          "requests",
          requestRefuse.POST,
          { urlPathParams: { requestId: "id" } },
          { openForm: true, when: { field: "canDecide", in: [true] } },
        ),
        resourceViewRef(
          fields,
          "requests",
          requestCancel.POST,
          { urlPathParams: { requestId: "id" } },
          { openForm: true, when: { field: "canCancel", in: [true] } },
        ),
      ],
      savable: ["scope", "status"],
      empty: { title: "widget.emptyRequests" },
      presets,
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "requestList.success.title" as const,
    description: "requestList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        scope: TimeOffRequestScope.TO_APPROVE,
        page: 1,
        pageSize: 50,
      },
    },
    responses: {
      default: {
        total: 1,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        selectedCompanyId: HR_EXAMPLE_IDS.company,
        canWrite: true,
        requests: [
          {
            id: HR_EXAMPLE_IDS.request,
            employeeId: HR_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            typeName: "Paid leave",
            unit: TimeOffUnit.DAYS,
            startDate: "2026-08-03",
            endDate: "2026-08-07",
            amount: 5,
            status: TimeOffRequestStatus.SUBMITTED,
            reason: "Summer holiday",
            decisionNote: null,
            canSubmit: false,
            canDecide: true,
            canCancel: true,
          },
        ],
      },
    },
  },
});

export type TimeOffRequestListRequestOutput = typeof GET.types.RequestOutput;
export type TimeOffRequestListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
