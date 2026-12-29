/**
 * Time Off Type List
 * GET: the kinds of time off a company uses. Paid leave, sick leave and
 * unpaid leave are created on the first look.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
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
  HrStatusFilter,
  TimeOffUnit,
  TimeOffUnitDB,
  TimeOffUnitOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrErrorTypes,
} from "../../../shared/definition-shared";
import {
  HR_COMPANY_BINDING,
  HR_PAGING,
  hrCompanyFilterField,
  hrListResponseFields,
  hrPagingFields,
  hrStatusFilterField,
} from "../../../shared/list-fields";
import editDefinition from "../[typeId]/update/definition";
import { HR_TIME_OFF_TYPES_ALIAS } from "./constants";

const TypeListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffTypeListWidget })),
);

const fields = customWidgetObject({
  render: TypeListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: hrCompanyFilterField,
    status: hrStatusFilterField,
    choicesOnly: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.typeId.label",
      hidden: true,
      schema: z.boolean().optional(),
    }),
    ...hrPagingFields,

    ...hrListResponseFields,
    types: responseArrayField(scopedTranslation, {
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
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name.label" as const,
            schema: z.string(),
          }),
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.code.label" as const,
            schema: z.string(),
          }),
          unit: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.unit.label" as const,
            options: TimeOffUnitOptions,
            schema: z.enum(TimeOffUnitDB),
          }),
          isPaid: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isPaid.label" as const,
            schema: z.boolean(),
          }),
          requiresApproval: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requiresApproval.label" as const,
            schema: z.boolean(),
          }),
          requiresAllocation: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.requiresAllocation.label" as const,
            schema: z.boolean(),
          }),
          sortOrder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.sortOrder.label" as const,
            hidden: true,
            schema: z.number(),
          }),
          canEdit: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.edit" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive.label" as const,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "time-off", "type", "list"],
  aliases: [HR_TIME_OFF_TYPES_ALIAS] as const,
  title: "typeList.title" as const,
  titleShort: "typeList.titleShort" as const,
  description: "typeList.description" as const,
  category: "hr",
  subCategory: "HR: Configuration",
  icon: "list" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    recordOf: "hr-time-off-type",
    scope: "company",
    view: {
      rows: "types",
      identity: "id",
      title: "name",
      columns: [
        "name",
        "unit",
        "isPaid",
        "requiresApproval",
        "requiresAllocation",
      ],
      filters: ["status"],
      paging: HR_PAGING,
      company: HR_COMPANY_BINDING,
      actions: [
        resourceViewRef(
          fields,
          "types",
          editDefinition.PATCH,
          { urlPathParams: { typeId: "id" } },
          { placement: "button", when: { field: "canEdit", in: [true] } },
        ),
      ],
      savable: ["status"],
      empty: { title: "widget.emptyTypes" },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "typeList.success.title" as const,
    description: "typeList.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        status: HrStatusFilter.ACTIVE,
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
        types: [
          {
            id: HR_EXAMPLE_IDS.type,
            name: "Paid leave",
            code: "PAID_LEAVE",
            unit: TimeOffUnit.DAYS,
            isPaid: true,
            requiresApproval: true,
            requiresAllocation: true,
            sortOrder: 10,
            isActive: true,
            canEdit: true,
          },
        ],
      },
    },
  },
});

export type TimeOffTypeListRequestOutput = typeof GET.types.RequestOutput;
export type TimeOffTypeListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
