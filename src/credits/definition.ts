/**
 * Credits Balance API Route Definition
 * Defines endpoint for retrieving user credit balance
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { FreeCreditsStatus, FreeCreditsStatusOptions } from "./enum";
import { scopedTranslation } from "./i18n";

const CreditsBalanceContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CreditsBalanceContainer })),
);

/**
 * Get Credit Balance Endpoint (GET)
 * Retrieves current user's credit balance with breakdown
 */
const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["credits"],
  aliases: ["credits-balance", "credits"] as const,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "credits" as const,
  subCategory: "Management" as const,
  tags: ["tags.credits" as const, "tags.balance" as const],
  icon: "coins" as const,
  allowedRoles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultWebPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  fields: customWidgetObject({
    render: CreditsBalanceContainer,
    usage: { response: true } as const,
    children: {
      // Total credits available
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.total.content" as const,
        schema: z.coerce.number(),
      }),

      expiring: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.expiring.content" as const,
        schema: z.coerce.number(),
      }),

      permanent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.permanent.content" as const,
        schema: z.coerce.number(),
      }),

      earned: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.earned.content" as const,
        schema: z.coerce.number(),
      }),

      free: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.free.content" as const,
        schema: z.coerce.number(),
      }),

      expiresAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.expiresAt.content" as const,
        schema: dateSchema.nullable(),
      }),

      capacity: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.capacity.content" as const,
        schema: z.coerce.number(),
      }),

      monthlyFreeAllowance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "historyLabels.monthlyAccount",
        schema: z.number().optional(),
      }),

      newsletterBonusApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "historyLabels.newsletterBonus",
        schema: z.boolean().optional(),
      }),

      freeStatus: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "get.freeStatus.content" as const,
        enumOptions: FreeCreditsStatusOptions,
        schema: z.enum(FreeCreditsStatus).optional(),
      }),
    },
  }),

  // === SUCCESS HANDLING ===
  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
  },

  // === WS EVENTS ===
  // Emitted by CreditRepository after every deduction - carries actual server balance.
  // Framework merges partial into GET response cache. No client-side math needed.
  channel: { scope: "user" } as const,
  events: {
    "credits-balance-updated": {
      responseFields: [
        "total",
        "expiring",
        "permanent",
        "earned",
        "free",
        "expiresAt",
        "capacity",
        "freeStatus",
        "monthlyFreeAllowance",
        "newsletterBonusApplied",
      ] as const,
      operation: "merge" as const,
    },
  },

  // === EXAMPLES ===
  examples: {
    responses: {
      default: {
        total: 1500,
        expiring: 1000,
        permanent: 500,
        earned: 0,
        free: 0,
        expiresAt: "2025-11-16T00:00:00.000Z",
        capacity: 1820,
        freeStatus: FreeCreditsStatus.ACTIVE,
      },
    },
  },
});

const definitions = { GET } as const;
export default definitions;

export type CreditsGetResponseOutput = typeof GET.types.ResponseOutput;
