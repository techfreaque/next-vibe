/**
 * Shape of an account's API unlock status: returned by the unlock endpoint
 * and embedded in the API keys list. Client-safe.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { z } from "zod";

import {
  ApiUnlockSourceDB,
  ApiVerificationRejectReasonDB,
  ApiVerificationStatusDB,
  IdDocumentTypeDB,
} from "./enum";

export const apiUnlockVerificationSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(ApiVerificationStatusDB),
  documentType: z.enum(IdDocumentTypeDB),
  submittedAt: dateSchema,
  decidedAt: dateSchema.nullable(),
  rejectReason: z.enum(ApiVerificationRejectReasonDB).nullable(),
});

export const apiUnlockStatusSchema = z.object({
  /** True = /v1 is not limited by the unlock rules. */
  unlocked: z.boolean(),
  source: z.enum(ApiUnlockSourceDB),
  /** When the waiting period unlocks the account; null = it will not. */
  unlocksAt: dateSchema.nullable(),
  /** Whole hours until unlocksAt (at least 1); null = no automatic unlock. */
  unlocksInHours: z.number().nullable(),
  /** Days a first card purchase waits before the API unlocks. */
  waitDays: z.number(),
  /** Credits a locked account may bill through /v1 per UTC day. */
  dailyCap: z.number(),
  /** Credits billed through /v1 today (UTC). */
  spentToday: z.number(),
  /** Crypto-paid or granted credits still usable on /v1 while locked. */
  trustedCreditsLeft: z.number(),
  /** Newest ID check; null = none submitted. */
  verification: apiUnlockVerificationSchema.nullable(),
});

export type ApiUnlockStatus = z.infer<typeof apiUnlockStatusSchema>;
