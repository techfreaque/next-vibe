import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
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

import facility from "../[facilityId]/definition";
import {
  DEBT_FACILITY_STATUSES,
  DEBT_FACILITY_TYPES,
  DebtFacilityStatusOptions,
  DebtFacilityTypeOptions,
} from "../enum";
import { debtErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import { TREASURY_DEBT_LIST_ALIAS } from "./layout";

const DebtListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtListWidget })),
);

const DebtListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DebtListControls })),
);

const currencyTotalSchema = z.object({
  currency: z.string(),
  facilityCount: z.number().int().nonnegative(),
  activeCount: z.number().int().nonnegative(),
  totalPrincipal: z.string(),
  remainingPrincipal: z.string(),
  remainingInterest: z.string(),
  totalScheduledOutflow: z.string(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FACILITY_ID = "00000000-0000-4000-8000-000000000101";

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.currencyTotals",
});

const fields = customWidgetObject({
  render: DebtListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.currencyTotals",
      figures: "fields.currencyTotals",
    }),
    balancesByCurrency: senseFigureField(scopedTranslation, "records", {
      label: "figureNames.balancesByCurrency",
    }),
    facilityCount: senseFigureField(scopedTranslation, "scalar", {
      label: "fields.facilities",
    }),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    facilityType: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.facilityType" as const,
      includeInCacheKey: true,
      options: [...DebtFacilityTypeOptions],
      schema: z.enum(DEBT_FACILITY_TYPES).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: [...DebtFacilityStatusOptions],
      schema: z.enum(DEBT_FACILITY_STATUSES).optional(),
    }),
    scopeCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.total" as const,
      schema: z.number().int().nonnegative(),
    }),
    currencyTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currencyTotals" as const,
      schema: z.array(currencyTotalSchema),
    }),
    facilities: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.facilityNumber" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name" as const,
            schema: z.string(),
          }),
          facilityNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.facilityNumber" as const,
            schema: z.string(),
          }),
          facilityType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.facilityType" as const,
            options: [...DebtFacilityTypeOptions],
            schema: z.enum(DEBT_FACILITY_TYPES),
          }),
          lenderName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.lenderName" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          principalAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.principalAmount" as const,
            schema: z.string(),
          }),
          postedCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.booked" as const,
            schema: z.number().int().nonnegative(),
          }),
          scheduledCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.remainingInstalments" as const,
            schema: z.number().int().nonnegative(),
          }),
          nextDueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.nextDue" as const,
            schema: z.string().nullable(),
          }),
          nextPayment: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.nextPayment" as const,
            schema: z.string().nullable(),
          }),
          remainingPrincipal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.remainingPrincipal" as const,
            schema: z.string(),
          }),
          remainingInterest: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.remainingInterest" as const,
            schema: z.string(),
          }),
          remainingPayments: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.totalScheduledOutflow" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...DebtFacilityStatusOptions],
            schema: z.enum(DEBT_FACILITY_STATUSES),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "treasury", "debt", "list"],
  aliases: [TREASURY_DEBT_LIST_ALIAS],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "wallet" as const,
  tags: [
    "tags.finance" as const,
    "tags.treasury" as const,
    "tags.debt" as const,
    "tags.leases" as const,
  ],
  ui: {
    kind: "collection",
    recordOf: "treasury-debt",
    scope: "company",
    view: {
      rows: "facilities",
      identity: "id",
      title: "name",
      presentation: {
        reference: "facilityNumber",
        priority: [
          "remainingPrincipal",
          "nextDueDate",
          "nextPayment",
          "status",
        ],
      },
      columns: [
        "name",
        "facilityNumber",
        "facilityType",
        "lenderName",
        "principalAmount",
        "nextDueDate",
        "nextPayment",
        "remainingPrincipal",
        "remainingInterest",
        "remainingPayments",
        "status",
      ],
      money: [
        { field: "principalAmount", currency: "currency" },
        { field: "nextPayment", currency: "currency" },
        { field: "remainingPrincipal", currency: "currency" },
        { field: "remainingInterest", currency: "currency" },
        { field: "remainingPayments", currency: "currency" },
      ],
      filters: ["status", "facilityType"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["status", "facilityType"],
      empty: { title: "list.empty", hint: "list.description" },
      controls: DebtListControls,
      open: resourceViewRef(fields, "facilities", facility.GET, {
        urlPathParams: { facilityId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: debtErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        total: 1,
        currencyTotals: [
          {
            currency: "EUR",
            facilityCount: 1,
            activeCount: 1,
            totalPrincipal: "12000.00",
            remainingPrincipal: "12000.00",
            remainingInterest: "393.56",
            totalScheduledOutflow: "12393.56",
          },
        ],
        facilities: [
          {
            id: EXAMPLE_FACILITY_ID,
            name: "Working capital loan 2026",
            facilityNumber: "LOAN-2026-0001",
            facilityType: "BANK_LOAN",
            lenderName: "Example Bank",
            currency: "EUR",
            principalAmount: "12000.00",
            postedCount: 0,
            scheduledCount: 12,
            nextDueDate: "2026-02-01",
            nextPayment: "1060.00",
            remainingPrincipal: "12000.00",
            remainingInterest: "390.00",
            remainingPayments: "12390.00",
            status: "ACTIVE",
          },
        ],
      },
    },
  },
});

export type DebtListRequest = typeof GET.types.RequestOutput;
export type DebtListResponse = typeof GET.types.ResponseOutput;

export default { GET };
