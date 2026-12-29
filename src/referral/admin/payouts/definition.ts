/**
 * Admin Referral Payouts Endpoint Definition
 * GET: list all payout requests (with optional status filter)
 * POST: admin action (approve / reject / complete)
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  PayoutCurrency,
  PayoutCurrencyDB,
  PayoutCurrencyOptions,
  PayoutStatus,
  PayoutStatusDB,
  PayoutStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { adminPayoutActions } from "../../payout-actions";
import payoutDetail from "./[requestId]/definition";
import {
  payoutErrorTypes,
  payoutExample,
  payoutSchema,
  payoutSuccessTypes,
} from "./shared";

const AdminPayoutsContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AdminPayoutsContainer })),
);

const PayoutCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayoutCollectionControls })),
);

const PayoutActionContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PayoutActionContainer })),
);

const summaryExample = [
  { status: PayoutStatus.PENDING, count: 1, amountCents: 2505 },
  { status: PayoutStatus.APPROVED, count: 1, amountCents: 5030 },
];

const listFields = customWidgetObject({
  render: AdminPayoutsContainer,
  usage: { request: "data", response: true } as const,
  children: {
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      includeInCacheKey: true,
      schema: z.string().trim().max(200).optional(),
      label: "admin.payouts.fields.search.label",
      placeholder: "admin.payouts.widget.searchPlaceholder",
      description: "admin.payouts.fields.search.description",
    }),
    userId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      schema: z.uuid().optional(),
      label: "admin.payouts.fields.userId.label",
      hidden: true,
      includeInCacheKey: true,
    }),
    requestId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      schema: z.uuid().optional(),
      label: "admin.payouts.fields.requestId.label",
      hidden: true,
      includeInCacheKey: true,
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      schema: z.coerce.number().int().min(1).max(10_000_000).default(1),
      label: "admin.payouts.fields.page.label",
      hidden: true,
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      schema: z.coerce.number().int().min(1).max(100).default(20),
      label: "admin.payouts.fields.limit.label",
      hidden: true,
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "admin.payouts.fields.status.label" as const,
      description: "admin.payouts.fields.status.description" as const,
      placeholder: "admin.payouts.fields.status.all",
      includeInCacheKey: true,
      schema: z.enum(PayoutStatusDB).optional(),
      options: PayoutStatusOptions,
    }),
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "admin.payouts.fields.currency.label" as const,
      description: "admin.payouts.fields.currency.description" as const,
      placeholder: "admin.payouts.fields.currency.all",
      includeInCacheKey: true,
      schema: z.enum(PayoutCurrencyDB).optional(),
      options: PayoutCurrencyOptions,
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z.array(
        z.object({
          status: z.enum(PayoutStatusDB),
          count: z.coerce.number(),
          amountCents: z.coerce.number(),
        }),
      ),
    }),
    statusCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.record(z.string(), z.number().int().nonnegative()).optional(),
    }),
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.id,
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "admin.payouts.widget.col.partner",
            schema: payoutSchema.shape.partnerName,
          }),
          userEmail: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "admin.payouts.fields.search.label",
            placeholder: "admin.payouts.widget.searchPlaceholder",
            schema: payoutSchema.shape.userEmail,
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "admin.payouts.widget.col.requested",
            fieldType: FieldDataType.DATE,
            schema: payoutSchema.shape.createdAt,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "admin.payouts.widget.col.method",
            options: PayoutCurrencyOptions,
            schema: payoutSchema.shape.currency,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "admin.payouts.widget.col.status",
            options: PayoutStatusOptions,
            schema: payoutSchema.shape.status,
          }),
          amountCents: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "admin.payouts.widget.col.amount",
            schema: payoutSchema.shape.amountCents,
          }),
          userId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.userId,
          }),
          walletAddress: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.walletAddress,
          }),
          externalReference: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.externalReference,
          }),
          adminNotes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.adminNotes,
          }),
          rejectionReason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.rejectionReason,
          }),
          processedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.processedAt,
          }),
          duplicateCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.duplicateCount,
          }),
          partnerCodes: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.partnerCodes,
          }),
          partner: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: payoutSchema.shape.partner,
          }),
        },
      }),
    }),
    resultPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z.coerce.number(),
    }),
    pageSize: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z.coerce.number(),
    }),
    totalCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      schema: z.coerce.number(),
    }),
  },
});

/**
 * GET: list all payout requests
 */
export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["referral", "admin", "payouts"],
  title: "admin.payouts.get.title" as const,
  titleShort: "admin.payouts.get.titleShort" as const,
  description: "admin.payouts.get.description" as const,
  category: "referral" as const,
  subCategory: "Payouts" as const,
  icon: "wallet" as const,
  tags: ["tags.referral", "tags.get"],
  allowedRoles: [UserRole.ADMIN] as const,

  ui: {
    kind: "collection",
    recordOf: "referral-payout",
    scope: "platform",
    view: {
      rows: "items",
      identity: "id",
      title: "partnerName",
      presentation: {
        reference: "userEmail",
        priority: ["amountCents", "status", "currency", "createdAt"],
      },
      columns: [
        "partnerName",
        "userEmail",
        "createdAt",
        "currency",
        "status",
        "amountCents",
      ],
      filters: ["search", "status", "currency", "userId", "requestId"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "limit",
        total: "totalCount",
        appliedPage: "resultPage",
        appliedPageSize: "pageSize",
      },
      group: {
        field: "status",
        filter: "status",
        counts: "statusCounts",
        tabs: true,
      },
      create: false,
      empty: {
        title: "admin.payouts.widget.emptyAll",
        hint: "admin.payouts.widget.emptyAllHint",
      },
      controls: PayoutCollectionControls,
      open: resourceViewRef(listFields, "items", payoutDetail.GET, {
        urlPathParams: { requestId: "id" },
      }),
    },
  },
  fields: listFields,

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300 },
  },

  examples: {
    requests: {
      default: {},
      pending: { status: PayoutStatus.PENDING },
      usdc: { currency: PayoutCurrency.USDC },
      approved: { status: PayoutStatus.APPROVED },
      empty: { search: "no-match@example.test" },
      secondPage: { page: 2, limit: 1 },
    },
    responses: {
      default: {
        items: [
          payoutExample,
          {
            ...payoutExample,
            id: "123e4567-e89b-12d3-a456-426614174102",
            status: PayoutStatus.APPROVED,
            currency: PayoutCurrency.BTC,
            walletAddress: "bc1q2ej7jptwr7x77wa0udhd9ckuwtnsg540jfwhnt",
            amountCents: 5030,
            createdAt: "2026-11-17T09:00:00.000Z",
            processedAt: "2026-11-18T08:00:00.000Z",
          },
        ],
        summary: summaryExample,
        totalCount: 2,
        resultPage: 1,
        pageSize: 20,
      },
      pending: {
        items: [payoutExample],
        summary: summaryExample,
        totalCount: 1,
        resultPage: 1,
        pageSize: 20,
      },
      approved: {
        items: [
          {
            ...payoutExample,
            id: "123e4567-e89b-12d3-a456-426614174102",
            status: PayoutStatus.APPROVED,
            currency: PayoutCurrency.BTC,
            walletAddress: "bc1q2ej7jptwr7x77wa0udhd9ckuwtnsg540jfwhnt",
            amountCents: 5030,
            processedAt: "2026-11-18T08:00:00.000Z",
          },
        ],
        summary: summaryExample,
        totalCount: 1,
        resultPage: 1,
        pageSize: 20,
      },
      usdc: {
        items: [payoutExample],
        summary: summaryExample,
        totalCount: 1,
        resultPage: 1,
        pageSize: 20,
      },
      empty: {
        items: [],
        summary: [],
        totalCount: 0,
        resultPage: 1,
        pageSize: 20,
      },
      secondPage: {
        items: [
          {
            ...payoutExample,
            id: "123e4567-e89b-12d3-a456-426614174103",
            status: PayoutStatus.COMPLETED,
            currency: PayoutCurrency.CREDITS,
            walletAddress: null,
            processedAt: "2026-11-18T16:20:00.000Z",
          },
        ],
        summary: summaryExample,
        totalCount: 2,
        resultPage: 2,
        pageSize: 1,
      },
    },
  },

  errorTypes: payoutErrorTypes,
  successTypes: payoutSuccessTypes,
});

export async function invalidateAdminPayoutLists(
  logger: EndpointLogger,
): Promise<void> {
  const { buildKey } =
    await import("next-vibe/unified-ui/hooks/query-key-builder");
  const { queryClient } = await import("next-vibe/unified-ui/hooks/store");
  const keys = [GET, payoutDetail.GET].map((endpoint) =>
    buildKey<CreateApiEndpointAny>(
      "query",
      endpoint,
      undefined,
      logger,
      undefined,
    ),
  );
  await queryClient.invalidateQueries({
    predicate: ({ queryKey: [query] }) =>
      typeof query === "string" &&
      keys.some((key) => query === key || query.startsWith(`${key}-`)),
  });
}

/**
 * POST: admin action (approve / reject / complete)
 */
export const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["referral", "admin", "payouts"],
  title: "admin.payouts.post.title" as const,
  titleShort: "admin.payouts.post.titleShort" as const,
  description: "admin.payouts.post.description" as const,
  category: "referral" as const,
  subCategory: "Payouts" as const,
  icon: "wallet" as const,
  tags: ["tags.referral"],
  // Never an AI tool: a model can be talked into moving money (prompt
  // injection). Admins run this from the web UI, CLI or MCP.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,

  options: {
    mutationOptions: {
      onSuccess: ({ logger }) => invalidateAdminPayoutLists(logger),
    },
  },

  fields: customWidgetObject({
    render: PayoutActionContainer,
    usage: { request: "data", response: true },
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data" },
      }),
      submitButton: submitButton(scopedTranslation, {
        label: "admin.payouts.widget.confirmAction",
        usage: { request: "data" },
      }),
      requestId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "admin.payouts.fields.requestId.label" as const,
        description: "admin.payouts.fields.requestId.description" as const,
        schema: z.uuid(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "admin.payouts.fields.action.label" as const,
        description: "admin.payouts.fields.action.description" as const,
        options: [
          { value: "approve", label: "admin.payouts.widget.approve" as const },
          { value: "reject", label: "admin.payouts.widget.reject" as const },
          {
            value: "complete",
            label: "admin.payouts.widget.complete" as const,
          },
        ],
        schema: z.enum(adminPayoutActions),
      }),
      adminNotes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "admin.payouts.fields.adminNotes.label" as const,
        description: "admin.payouts.fields.adminNotes.description" as const,
        schema: z.string().optional(),
      }),
      rejectionReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "admin.payouts.fields.rejectionReason.label" as const,
        description:
          "admin.payouts.fields.rejectionReason.description" as const,
        schema: z.string().optional(),
      }),
      success: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
    },
  }),

  examples: {
    requests: {
      default: {
        requestId: payoutExample.id,
        action: "approve" as const,
      },
    },
    responses: {
      default: { success: true, message: "Payout request approved" },
    },
  },

  errorTypes: payoutErrorTypes,
  successTypes: payoutSuccessTypes,
});

export type AdminPayoutsGetResponseOutput = typeof GET.types.ResponseOutput;
export type AdminPayoutsGetRequestOutput = typeof GET.types.RequestOutput;
export type AdminPayoutsPostRequestOutput = typeof POST.types.RequestOutput;
export type AdminPayoutsPostResponseOutput = typeof POST.types.ResponseOutput;

export default { GET, POST } as const;
