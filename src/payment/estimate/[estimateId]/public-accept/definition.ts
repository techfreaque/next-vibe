/**
 * Public Quote Accept Endpoint
 * Unauthenticated: the customer accepts the quote on the emailed link with
 * their typed name. Runs the same acceptance as staff (sales order included).
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { EstimateStatus, EstimateStatusDB } from "../../../enum";
import { scopedTranslation } from "./i18n";

const WidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.EstimatePublicAcceptWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "estimate", "[estimateId]", "public-accept"],
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "payments",
  admin: { hidden: true },
  subCategory: "Transactions",
  icon: "check" as const,
  tags: ["tags.payment" as const, "tags.estimate" as const],
  allowedRoles: [UserRole.PUBLIC] as const,

  options: {
    mutationOptions: {
      onSuccess: async (data) => {
        const [{ apiClient }, publicView] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../public-view/definition"),
        ]);
        await apiClient.refetchEndpointVariants(
          publicView.default.GET,
          data.logger,
        );
      },
    },
  },

  fields: customWidgetObject({
    render: WidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      estimateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "estimateId.label" as const,
        description: "estimateId.description" as const,
        schema: z.uuid(),
        hidden: true,
      }),
      token: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "token.label" as const,
        description: "token.description" as const,
        schema: z.string().min(1),
        hidden: true,
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "name.label" as const,
        description: "name.description" as const,
        placeholder: "name.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(2).max(200),
      }),
      confirmTerms: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirmTerms.label" as const,
        description: "confirmTerms.description" as const,
        columns: 12,
        // Must be ticked: the typed name alone does not confirm the terms.
        schema: z.boolean().refine((confirmed) => confirmed),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.status" as const,
        schema: z.enum(EstimateStatusDB),
      }),
      acceptedName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.acceptedName" as const,
        schema: z.string().nullable(),
      }),
      acceptedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.acceptedAt" as const,
        schema: dateSchema.nullable(),
      }),
      orderNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.orderNumber" as const,
        schema: z.string().nullable(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  examples: {
    urlPathParams: {
      default: { estimateId: "456e7890-e89b-12d3-a456-426614174000" },
    },
    requests: {
      default: {
        token: "abc123hmactoken",
        name: "Jane Doe",
        confirmTerms: true,
      },
    },
    responses: {
      default: {
        status: EstimateStatus.ACCEPTED,
        acceptedName: "Jane Doe",
        acceptedAt: "2026-12-07T10:00:00.000Z",
        orderNumber: "SO-2026-0001",
      },
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },
});

export type EstimatePublicAcceptRequestOutput = typeof POST.types.RequestOutput;
export type EstimatePublicAcceptResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
