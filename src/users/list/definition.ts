/**
 * Users List API Route Definition
 * Admin user directory: search, business filters, sortable money/activity columns.
 * Every request field is flat and optional so CLI/MCP calls work with zero args.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
  widgetField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import {
  collectionAmountSchema,
  collectionExportSchema,
  collectionQuerySchema,
} from "next-vibe/unified-ui/templates/collection/model";
import { z } from "zod";

import userRecord from "../user/[id]/definition";
import accountView from "../view/definition";
import { USERS_LIST_ALIAS } from "./constants";
import {
  LastActiveFilter,
  ListSortOrder,
  ListSortOrderOptions,
  PayerFilter,
  UserListSortField,
  UserListSortFieldOptions,
  UsersAudience,
  UsersDirectoryAudience,
  UsersDirectoryAudienceOptions,
} from "./enum";
import { userFilterFields } from "./filter-fields";
import { scopedTranslation } from "./i18n";

const UsersListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UsersListWidget })),
);
const UsersListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UsersListControls })),
);

export const USERS_LIST_DEFAULT_LIMIT = 25;
export const USERS_LIST_MAX_LIMIT = 200;

const emptyDirectoryExample = {
  users: [],
  summary: {
    totalCount: 0,
    pageCount: 0,
    page: 1,
    limit: 20,
    payingCount: 0,
    verifiedCount: 0,
    activeMonthCount: 0,
    bannedCount: 0,
    freeBurnCount: 0,
    totalPaidUsd: 0,
    creditBalance: 0,
    creditsSpent: 0,
    creditsSpent30d: 0,
    signupsByWeek: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    signupsThisWeek: 0,
  },
};

const fields = customWidgetObject({
  render: UsersListWidget,
  usage: { request: "data", response: true } as const,
  children: {
    // === SEARCH ===
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "get.fields.search.label" as const,
      description: "get.fields.search.description" as const,
      placeholder: "get.fields.search.placeholder" as const,
      columns: 12,
      schema: z.string().trim().max(200).optional(),
    }),

    // === FILTERS (shared with the signups report) ===
    ...userFilterFields,
    audience: {
      ...userFilterFields.audience,
      options: UsersDirectoryAudienceOptions,
      schema: z.enum(UsersDirectoryAudience).optional(),
    },
    payer: {
      ...userFilterFields.payer,
      includeInCacheKey: true,
    },

    // === SORT + PAGE ===
    sortBy: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "get.fields.sortBy.label" as const,
      description: "get.fields.sortBy.description" as const,
      options: UserListSortFieldOptions,
      columns: 6,
      schema: z.enum(UserListSortField).default(UserListSortField.CREATED_AT),
    }),
    sortOrder: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "get.fields.sortOrder.label" as const,
      description: "get.fields.sortOrder.description" as const,
      options: ListSortOrderOptions,
      columns: 6,
      schema: z.enum(ListSortOrder).default(ListSortOrder.DESC),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.fields.page.label" as const,
      description: "get.fields.page.description" as const,
      columns: 6,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "get.fields.limit.label" as const,
      description: "get.fields.limit.description" as const,
      columns: 6,
      schema: z.coerce
        .number()
        .int()
        .min(1)
        .max(USERS_LIST_MAX_LIMIT)
        .default(USERS_LIST_DEFAULT_LIMIT),
    }),

    formAlert: widgetField(scopedTranslation, {
      type: WidgetType.FORM_ALERT,
      usage: { request: "data" },
    }),

    collection: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.JSON,
      label: "get.response.users",
      hidden: true,
      includeInCacheKey: true,
      schema: collectionQuerySchema,
    }),

    // === RESPONSE ===
    collectionExport: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.users",
      hidden: true,
      schema: collectionExportSchema,
    }),
    collectionScope: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.users",
      hidden: true,
      schema: z.string().optional(),
    }),
    collectionTotals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.summary",
      hidden: true,
      schema: z.array(collectionAmountSchema).optional(),
    }),
    users: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.VERTICAL,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.id",

            schema: z.string(),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: UserListSortField.EMAIL,

            schema: z.string(),
          }),
          privateName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.user",

            schema: z.string(),
          }),
          publicName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.user",
            hidden: true,
            schema: z.string(),
          }),
          roles: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.flags",
            hidden: true,
            schema: z.array(z.string()),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.flags",
            hidden: true,
            schema: z.boolean(),
          }),
          isBanned: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.flags",
            hidden: true,
            schema: z.boolean(),
          }),
          emailVerified: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.flags",
            hidden: true,
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.joined",
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date(),
          }),
          lastActiveAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.lastActive",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().nullable(),
          }),
          creditBalance: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.credits",
            fieldType: FieldDataType.NUMBER,
            schema: z.coerce.number(),
          }),
          creditsSpent: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.spent",
            fieldType: FieldDataType.NUMBER,
            schema: z.coerce.number(),
          }),
          creditsSpent30d: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.spent",
            hidden: true,
            schema: z.coerce.number(),
          }),
          totalPaidUsd: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.kpi.revenueHint",
            fieldType: FieldDataType.NUMBER,
            schema: z.coerce.number(),
          }),
          paymentsCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.paid",
            hidden: true,
            schema: z.coerce.number(),
          }),
          subscriptionStatus: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.subscription",
            hidden: true,
            schema: z.string().nullable(),
          }),
          plan: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.subscription",

            schema: z.string().nullable(),
          }),
          source: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",

            schema: z.string().nullable(),
          }),
          firstRefCode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",
            hidden: true,
            schema: z.string().nullable(),
          }),
          referredByEmail: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",
            hidden: true,
            schema: z.string().nullable(),
          }),
          referredByUserId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",
            hidden: true,
            schema: z.string().nullable(),
          }),
          referralCode: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",
            hidden: true,
            schema: z.string().nullable(),
          }),
          referralsMade: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.columns.source",
            hidden: true,
            schema: z.coerce.number(),
          }),
        },
      }),
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "get.response.summary" as const,
      schema: z.object({
        totalCount: z.coerce.number(),
        pageCount: z.coerce.number(),
        page: z.coerce.number(),
        limit: z.coerce.number(),
        payingCount: z.coerce.number(),
        verifiedCount: z.coerce.number(),
        activeMonthCount: z.coerce.number(),
        bannedCount: z.coerce.number(),
        freeBurnCount: z.coerce.number(),
        totalPaidUsd: z.coerce.number(),
        creditBalance: z.coerce.number(),
        creditsSpent: z.coerce.number(),
        /** Credits spent by the matching users in the last 30 days. */
        creditsSpent30d: z.coerce.number(),
        /** Weekly signups of the matching users, last 12 complete ISO weeks, oldest first. */
        signupsByWeek: z.array(z.coerce.number()),
        /** Signups so far in the running (partial) week. */
        signupsThisWeek: z.coerce.number(),
      }),
    }),
  },
});

/**
 * Get Users List Endpoint (GET)
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["users", "list"],
  aliases: [USERS_LIST_ALIAS, "customer-find"],
  allowedRoles: [UserRole.ADMIN] as const,
  defaultWebPinned: [UserRole.ADMIN] as const,
  cli: { firstCliArgKey: "search" },

  title: "get.title" as const,
  titleShort: "get.titleShort",
  description: "get.description" as const,
  icon: "users",
  category: "account",
  subCategory: "manageUsers",
  tags: ["tag" as const],
  ui: {
    kind: "collection",
    job: "help-customer",
    recordOf: "customer",
    scope: "platform",
    view: {
      rows: "users" as const,
      identity: "id",
      title: "privateName",
      presentation: {
        reference: "email",
        priority: ["totalPaidUsd", "createdAt", "plan", "creditBalance"],
        defaultHidden: ["creditsSpent", "source", "id"],
      },
      columns: [
        "privateName",
        "email",
        "createdAt",
        "lastActiveAt",
        "creditBalance",
        "creditsSpent",
        "totalPaidUsd",
        "plan",
        "source",
        "id",
      ],
      filters: [
        "search",
        "audience",
        "channel",
        "channelType",
        "refCode",
        "plan",
        "accountState",
        "hasSpentCredits",
        "requiredState",
        "accountLocale",
        "attributedRefCode",
        "roles",
        "subscription",
        "lastActive",
        "signupFrom",
        "signupTo",
        "activeFrom",
        "activeTo",
        "paidFrom",
        "paidTo",
        "spentMin",
        "creditsMin",
        "creditsMax",
        "source",
        "referralActivity",
        "payer",
      ],
      sort: ["sortBy", "sortOrder"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "limit",
        total: "summary.totalCount",
        appliedPage: "summary.page",
        appliedPageSize: "summary.limit",
      },
      savable: [
        "audience",
        "hasSpentCredits",
        "channelType",
        "plan",
        "accountState",
        "requiredState",
        "roles",
        "subscription",
        "lastActive",
        "referralActivity",
        "sortBy",
        "sortOrder",
      ],
      presets: [
        {
          id: "directory",
          title: UsersDirectoryAudience.DEFAULT,
          request: { audience: UsersDirectoryAudience.DEFAULT },
          default: true,
        },
        {
          id: "humans",
          title: UsersAudience.HUMANS,
          request: { audience: UsersAudience.HUMANS },
        },
        {
          id: "paid",
          title: PayerFilter.PAID,
          request: {
            audience: UsersAudience.ALL,
            payer: PayerFilter.PAID,
            sortBy: UserListSortField.TOTAL_PAID,
            sortOrder: ListSortOrder.DESC,
          },
        },
      ],
      totals: "collectionTotals",
      create: false,
      empty: { title: "widget.empty.none", hint: "widget.empty.filteredHint" },
      controls: UsersListControls,
      open: resourceViewRef(fields, "users", userRecord.GET, {
        urlPathParams: { id: "id" },
      }),
      related: [
        resourceViewRef(fields, "users", accountView.GET, {
          data: { userId: "id" },
        }),
      ],
      actions: [
        resourceViewRef(
          fields,
          "users",
          userRecord.PUT,
          {
            urlPathParams: { id: "id" },
          },
          { openForm: true },
        ),
      ],
    },
  },
  fields,

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      default: {},
      empty: { search: "no-matching-account-example", limit: 20 },
      payingActive: {
        audience: UsersAudience.HUMANS,
        payer: PayerFilter.PAID,
        lastActive: LastActiveFilter.WEEK,
        sortBy: UserListSortField.TOTAL_PAID,
        sortOrder: ListSortOrder.DESC,
        limit: 20,
      },
    },
    responses: {
      default: {
        users: [
          {
            id: "123e4567-e89b-12d3-a456-426614174000",
            email: "user@example.com",
            privateName: "Jane Doe",
            publicName: "jane",
            roles: ["enums.userRole.customer"],
            isActive: true,
            isBanned: false,
            emailVerified: true,
            createdAt: "2026-10-01T10:00:00.000Z",
            lastActiveAt: "2026-11-10T09:00:00.000Z",
            creditBalance: 420.5,
            creditsSpent: 1300,
            creditsSpent30d: 120,
            totalPaidUsd: 17.28,
            paymentsCount: 2,
            subscriptionStatus: "enums.status.active",
            plan: "enums.plan.plus",
            source: "google.com",
            firstRefCode: null,
            referredByEmail: null,
            referredByUserId: null,
            referralCode: null,
            referralsMade: 0,
          },
        ],
        summary: {
          totalCount: 1,
          pageCount: 1,
          page: 1,
          limit: 25,
          payingCount: 1,
          verifiedCount: 1,
          activeMonthCount: 1,
          bannedCount: 0,
          freeBurnCount: 0,
          totalPaidUsd: 17.28,
          creditBalance: 420.5,
          creditsSpent: 1300,
          creditsSpent30d: 300,
          signupsByWeek: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
          signupsThisWeek: 0,
        },
      },
      empty: emptyDirectoryExample,
      payingActive: emptyDirectoryExample,
    },
  },
});

// Extract types
export type UserListRequestInput = typeof GET.types.RequestInput;
export type UserListRequestOutput = typeof GET.types.RequestOutput;
export type UserListResponseInput = typeof GET.types.ResponseInput;
export type UserListResponseOutput = typeof GET.types.ResponseOutput;
export type UserListRow = UserListResponseOutput["users"][number];

const definitions = { GET } as const;
export default definitions;
