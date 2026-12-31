/**
 * Partner List Endpoint
 * GET: the company's address book, searchable and filterable
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  customColumnFilterSchema,
  customColumnSchema,
  customColumnValuesSchema,
} from "next-vibe/core/definition/custom-columns";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  resourceBulkEdit,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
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

import userDetail from "@/users/user/[id]/definition";

import {
  PartnerAddressTypeDB,
  PartnerAddressTypeOptions,
  PartnerKind,
  PartnerKindDB,
  PartnerKindOptions,
  PartnerRole,
  PartnerRoleDB,
  PartnerRoleFilter,
  PartnerRoleFilterDB,
  PartnerRoleFilterOptions,
  PartnerRoleOptions,
  PartnerStatusFilter,
  PartnerStatusFilterDB,
  PartnerStatusFilterOptions,
  PartnerSubscriptionDB,
  PartnerSubscriptionOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import partnerDetail from "../[partnerId]/get/definition";
import bulkUpdate, { PARTNER_BULK_FIELDS } from "../bulk-update/definition";
import { partnerErrorTypes } from "../shared/errors";
import { CONTACTS_PARTNER_LIST_ALIAS } from "./constants";

const PartnerListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerListWidget })),
);

const PartnerCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PartnerCollectionControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: PartnerListWidget,
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId.label" as const,
      description: "fields.companyId.description" as const,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    role: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.role.label" as const,
      description: "fields.role.description" as const,
      columns: 4,
      options: PartnerRoleFilterOptions,
      schema: z.enum(PartnerRoleFilterDB).default(PartnerRoleFilter.ALL),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status.label" as const,
      description: "fields.status.description" as const,
      columns: 4,
      options: PartnerStatusFilterOptions,
      schema: z.enum(PartnerStatusFilterDB).default(PartnerStatusFilter.ACTIVE),
    }),
    subscription: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.subscription.label" as const,
      description: "fields.subscription.description" as const,
      columns: 4,
      options: PartnerSubscriptionOptions,
      schema: z.enum(PartnerSubscriptionDB).optional(),
    }),
    kind: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.kind.label" as const,
      description: "fields.kind.description" as const,
      columns: 4,
      options: PartnerKindOptions,
      schema: z.enum(PartnerKindDB).optional(),
    }),
    topLevelOnly: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.topLevelOnly.label" as const,
      description: "fields.topLevelOnly.description" as const,
      columns: 4,
      schema: z
        .union([z.boolean(), z.enum(["true", "false"])])
        .transform((value) => value === true || value === "true")
        .optional(),
    }),
    // Pickers need a contact record; accounts without one cannot be chosen.
    recordsOnly: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "list.title" as const,
      hidden: true,
      schema: z
        .union([z.boolean(), z.enum(["true", "false"])])
        .transform((value) => value === true || value === "true")
        .optional(),
    }),
    customFilters: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT_ARRAY,
      label: "fields.customFilters.label" as const,
      hidden: true,
      schema: customColumnFilterSchema.optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).max(200).default(50),
    }),

    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.total" as const,
      schema: z.number(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.currentPage" as const,
      schema: z.number(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.pageSizeApplied" as const,
      schema: z.number(),
    }),
    pageCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.pageCount" as const,
      schema: z.number(),
    }),
    roleCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      label: "response.roleCounts" as const,
      schema: z.object({
        customer: z.number(),
        user: z.number(),
        vendor: z.number(),
        all: z.number(),
      }),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.selectedCompanyId" as const,
      schema: z.string().nullable(),
    }),
    canCreate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    canEditCustomFields: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean().optional(),
    }),
    customFields: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      label: "response.customFields" as const,
      schema: z.array(customColumnSchema),
    }),
    partners: responseArrayField(scopedTranslation, {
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
            // A row is a contact record or a user account: any Postgres
            // uuid, seeded ids included (not only RFC-versioned ones).
            schema: z.guid(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.companyId.label" as const,
            schema: z.uuid(),
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.partnerId" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.userId" as const,
            hidden: true,
            schema: z.guid().nullable(),
          }),
          subscription: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "response.subscription" as const,
            options: PartnerSubscriptionOptions,
            schema: z.enum(PartnerSubscriptionDB).nullable(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name.label" as const,
            schema: z.string(),
          }),
          parentId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.parentId.label" as const,
            schema: z.uuid().nullable(),
          }),
          parentName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.parentName" as const,
            schema: z.string().nullable(),
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.kind.label" as const,
            options: PartnerKindOptions,
            schema: z.enum(PartnerKindDB),
          }),
          role: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.role.label" as const,
            options: PartnerRoleOptions,
            schema: z.enum(PartnerRoleDB),
          }),
          addressType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.addressType.label" as const,
            options: PartnerAddressTypeOptions,
            schema: z.enum(PartnerAddressTypeDB),
          }),
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.code.label" as const,
            schema: z.string().nullable(),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.email.label" as const,
            schema: z.string().nullable(),
          }),
          phone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.phone.label" as const,
            schema: z.string().nullable(),
          }),
          city: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.city.label" as const,
            schema: z.string().nullable(),
          }),
          country: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.country.label" as const,
            schema: z.string().nullable(),
          }),
          vatNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vatNumber.label" as const,
            schema: z.string().nullable(),
          }),
          openBalance: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.unpaidInvoices" as const,
            schema: z.string().optional(),
          }),
          payable: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.payable" as const,
            schema: z.string().optional(),
          }),
          toBill: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.notYetInvoiced" as const,
            schema: z.string().optional(),
          }),
          isCustomer: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isCustomer.label" as const,
            schema: z.boolean(),
          }),
          isVendor: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isVendor.label" as const,
            schema: z.boolean(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive.label" as const,
            schema: z.boolean(),
          }),
          customerPaymentTermsDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.customerPaymentTermsDays.label" as const,
            schema: z.number().nullable(),
          }),
          tags: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.tags.label" as const,
            schema: z.array(z.string()),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.createdAt" as const,
            schema: dateSchema,
          }),
          custom: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            label: "response.custom" as const,
            schema: customColumnValuesSchema,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contacts", "partner", "list"],
  aliases: [CONTACTS_PARTNER_LIST_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "contacts",
  subCategory: "Contacts: Partners",
  icon: "list" as const,
  tags: ["tags.contacts" as const, "tags.partner" as const],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "partner",
    scope: "company",
    view: {
      rows: "partners",
      identity: "id",
      title: "name",
      presentation: {
        reference: "parentName",
        priority: [
          "role",
          "phone",
          "email",
          "openBalance",
          "payable",
          "toBill",
          "city",
          "kind",
        ],
        defaultHidden: ["country", "vatNumber", "kind", "subscription"],
      },
      columns: [
        "name",
        "parentName",
        "role",
        "email",
        "phone",
        "city",
        "openBalance",
        "payable",
        "toBill",
        "country",
        "vatNumber",
        "kind",
        "subscription",
      ],
      filters: ["search", "role", "status", "subscription", "kind"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      // Customers, users and suppliers apart from the first visit: role
      // tabs with counts over the list, role columns on the kanban.
      group: {
        field: "role",
        filter: "role",
        counts: "roleCounts",
        tabs: true,
      },
      savable: ["role", "status", "subscription", "kind"],
      presets: [
        {
          id: "customers",
          title: "enums.partnerRoleFilter.customer",
          request: { role: PartnerRoleFilter.CUSTOMER },
          default: true,
        },
        {
          id: "vendors",
          title: "enums.partnerRoleFilter.vendor",
          request: { role: PartnerRoleFilter.VENDOR },
        },
        {
          id: "users",
          title: "enums.partnerRoleFilter.user",
          request: { role: PartnerRoleFilter.USER },
        },
        {
          id: "archived",
          title: "enums.partnerStatusFilter.archived",
          request: { status: PartnerStatusFilter.ARCHIVED },
        },
      ],
      empty: { title: "widget.empty", hint: "widget.emptyHint" },
      // Platform user rows have no contact record: they open the account.
      open: resourceViewRef(fields, "partners", partnerDetail.GET, {
        urlPathParams: { partnerId: { row: "partnerId" } },
      }),
      related: [
        resourceViewRef(fields, "partners", userDetail.GET, {
          urlPathParams: { id: { row: "userId" } },
        }),
      ],
      bulkEdit: resourceBulkEdit(bulkUpdate.PATCH, {
        ids: "ids",
        fields: PARTNER_BULK_FIELDS,
        results: "results",
      }),
      controls: PartnerCollectionControls,
      custom: {
        fields: "customFields",
        values: "custom",
        filter: "customFilters",
      },
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: partnerErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        role: PartnerRoleFilter.CUSTOMER,
        status: PartnerStatusFilter.ACTIVE,
        page: 1,
        pageSize: 50,
      },
      emptyFilter: {
        companyId: "00000000-0000-4000-8000-000000000001",
        search: "ZZ-NO-MATCH",
        role: PartnerRoleFilter.ALL,
        status: PartnerStatusFilter.ACTIVE,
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
        roleCounts: { customer: 1, user: 0, vendor: 0, all: 1 },
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canCreate: true,
        customFields: [
          {
            key: "region",
            label: "Region",
            kind: "choice",
            options: ["North", "South"],
            column: true,
          },
        ],
        partners: [
          {
            id: "00000000-0000-4000-8000-000000000010",
            companyId: "00000000-0000-4000-8000-000000000001",
            partnerId: "00000000-0000-4000-8000-000000000010",
            userId: null,
            subscription: null,
            name: "Northwind Trading GmbH",
            parentId: null,
            parentName: null,
            kind: PartnerKind.COMPANY,
            role: PartnerRole.CUSTOMER,
            addressType: "enums.partnerAddressType.contact",
            code: "C-1001",
            email: "billing@example.com",
            phone: "+49 30 1234567",
            city: "Berlin",
            country: "DE",
            vatNumber: "DE123456789",
            isCustomer: true,
            isVendor: false,
            isActive: true,
            customerPaymentTermsDays: 14,
            tags: ["wholesale"],
            createdAt: "2026-12-07T10:00:00.000Z",
            custom: { region: "North" },
          },
        ],
      },
      emptyFilter: {
        total: 0,
        currentPage: 1,
        pageSizeApplied: 50,
        pageCount: 1,
        roleCounts: { customer: 0, user: 0, vendor: 0, all: 0 },
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canCreate: true,
        customFields: [],
        partners: [],
      },
    },
  },
});

export type PartnerListRequestOutput = typeof GET.types.RequestOutput;
export type PartnerListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
