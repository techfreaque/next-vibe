import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

import {
  PayoutCurrency,
  PayoutCurrencyDB,
  PayoutStatus,
  PayoutStatusDB,
} from "../../enum";

export const payoutSchema = z.object({
  id: z.string(),
  userId: z.string(),
  userEmail: z.string(),
  amountCents: z.coerce.number(),
  currency: z.enum(PayoutCurrencyDB),
  status: z.enum(PayoutStatusDB),
  walletAddress: z.string().nullable(),
  externalReference: z.string().nullable().optional(),
  adminNotes: z.string().nullable(),
  rejectionReason: z.string().nullable(),
  createdAt: z.string(),
  processedAt: z.string().nullable(),
  partnerName: z.string().nullable(),
  /** Other open requests of the partner with the same amount, currency and wallet. */
  duplicateCount: z.coerce.number(),
  partnerCodes: z.array(z.string()),
  partner: z.object({
    confirmedCents: z.coerce.number(),
    pendingCents: z.coerce.number(),
    paidOutCents: z.coerce.number(),
    availableCents: z.coerce.number(),
    freeCents: z.coerce.number(),
    openCents: z.coerce.number(),
    openCount: z.coerce.number(),
    referredUsers: z.coerce.number(),
  }),
});

export type Payout = z.output<typeof payoutSchema>;

export const payoutExample = {
  id: "123e4567-e89b-12d3-a456-426614174101",
  userId: "123e4567-e89b-12d3-a456-426614174000",
  userEmail: "partner@example.test",
  amountCents: 2505,
  currency: PayoutCurrency.USDC,
  status: PayoutStatus.PENDING,
  walletAddress: "0x46836cbe9fc7ec2040a2203149ca7e1a178ad013",
  externalReference: null,
  adminNotes: null,
  rejectionReason: null,
  createdAt: "2026-11-18T15:20:00.000Z",
  processedAt: null,
  partnerName: "MoeMoe AI",
  duplicateCount: 0,
  partnerCodes: ["moemoe"],
  partner: {
    confirmedCents: 12000,
    pendingCents: 1600,
    paidOutCents: 4000,
    availableCents: 8000,
    freeCents: 5495,
    openCents: 2505,
    openCount: 1,
    referredUsers: 41,
  },
};

export const payoutErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.serverError.title" as const,
    description: "errors.serverError.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
} as const;

export const payoutSuccessTypes = {
  title: "success.title",
  description: "success.description",
} as const;
