import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  reviewEndpointErrors,
  reviewItemDtoSchema,
  ReviewSourceChannelDB,
  ReviewSourceChannelOptions,
  ReviewStatusDB,
  ReviewStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";

const ReviewInboxListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ReviewInboxListWidget })),
);

const reviewInboxCountsSchema = z.object({
  pendingReview: z.number().int().nonnegative(),
  needsClarification: z.number().int().nonnegative(),
  approvedToDraft: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "supplier-evidence", "review", "list"],
  aliases: ["supplier-document-review-inbox"],
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "finance",
  subCategory: "Finance: Suppliers",
  icon: "inbox",
  tags: ["tags.finance", "tags.suppliers", "tags.review", "tags.ubl"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: ReviewInboxListWidgetLazy,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status",
        placeholder: "list.anyStatus",
        options: ReviewStatusOptions,
        schema: z.enum(ReviewStatusDB).optional(),
      }),
      sourceChannel: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.sourceChannel",
        placeholder: "list.anyChannel",
        options: ReviewSourceChannelOptions,
        schema: z.enum(ReviewSourceChannelDB).optional(),
      }),
      search: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.search",
        placeholder: "list.searchPlaceholder",
        schema: z.string().trim().max(120).optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "list.page",
        schema: z.coerce.number().int().min(1).optional(),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.limit",
        schema: z.coerce.number().int().min(1).max(100).default(50),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.title",
        schema: z.array(reviewItemDtoSchema),
      }),
      pagination: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.page",
        schema: z
          .object({
            currentPage: z.number(),
            pageCount: z.number(),
            pageSizeApplied: z.number(),
            totalCount: z.number(),
          })
          .optional(),
      }),
      counts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.title",
        schema: reviewInboxCountsSchema,
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.title",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: reviewEndpointErrors,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        limit: 50,
      },
    },
    responses: {
      default: {
        items: [],
        counts: {
          pendingReview: 0,
          needsClarification: 0,
          approvedToDraft: 0,
          rejected: 0,
          total: 0,
        },
        canManage: true,
      },
    },
  },
});

export type ReviewListRequestOutput = typeof GET.types.RequestOutput;
export type ReviewListResponseOutput = typeof GET.types.ResponseOutput;

const endpoints = { GET };
export default endpoints;
