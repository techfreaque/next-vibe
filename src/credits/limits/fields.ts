import { dateSchema } from "next-vibe/core/definition/common.schema";
import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { isValidTimeZone } from "next-vibe/core/utils/time-zone";
import { z } from "zod";

import {
  LimitModeDB,
  LimitRequestStatus,
  LimitRequestStatusDB,
  LimitSource,
  LimitSourceDB,
  LimitWindow,
  LimitWindowDB,
} from "./enum";
import { scopedTranslation } from "./i18n";

/** An amount of credits per period. 0 blocks everything that costs credits. */
export const limitAmountSchema = z.coerce.number().min(0).max(1_000_000_000);
export const timeZoneSchema = z.string().refine(isValidTimeZone);

export const limitSettingsSchema = z.object({
  mode: z.enum(LimitModeDB),
  /** Null until an administrator chose one: periods then start in UTC. */
  timeZone: z.string().nullable(),
  day: z.number().nullable(),
  week: z.number().nullable(),
  month: z.number().nullable(),
  /** The platform sells credits and has no limits. */
  locked: z.boolean(),
  openRequests: z.number(),
  /** People with a limit of their own. A missing period follows the default. */
  own: z.array(
    z.object({
      userId: z.uuid(),
      name: z.string(),
      email: z.string(),
      day: z.number().nullable().optional(),
      week: z.number().nullable().optional(),
      month: z.number().nullable().optional(),
    }),
  ),
});
export type LimitSettingsOutput = z.infer<typeof limitSettingsSchema>;

export const limitStateSchema = z.object({
  window: z.enum(LimitWindowDB),
  source: z.enum(LimitSourceDB),
  amount: z.number().nullable(),
  defaultAmount: z.number().nullable(),
  used: z.number(),
  startsAt: dateSchema,
  resetsAt: dateSchema,
});

/** One person: what they used and may use. */
export const personLimitsSchema = z.object({
  name: z.string(),
  /** Administrators are not limited. */
  exempt: z.boolean(),
  locked: z.boolean(),
  timeZone: z.string(),
  limits: z.array(limitStateSchema),
});
export type PersonLimitsOutput = z.infer<typeof personLimitsSchema>;

export const limitRequestSchema = z.object({
  id: z.uuid(),
  window: z.enum(LimitWindowDB),
  amount: z.number(),
  reason: z.string(),
  status: z.enum(LimitRequestStatusDB),
  answer: z.string().nullable(),
  createdAt: dateSchema,
});
export type LimitRequestOutput = z.infer<typeof limitRequestSchema>;

const failure = <T extends string>(
  key: T,
): { readonly title: T; readonly description: T } => ({
  title: key,
  description: key,
});

export const limitEndpointBase = {
  scopedTranslation,
  category: "credits",
  subCategory: "Management",
  icon: "sliders",
  tags: ["tag"],
  successTypes: { title: "success.title", description: "success.description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: failure("errors.validation"),
    [EndpointErrorTypes.NETWORK_ERROR]: failure("errors.network"),
    [EndpointErrorTypes.UNAUTHORIZED]: failure("errors.unauthorized"),
    [EndpointErrorTypes.FORBIDDEN]: failure("errors.forbidden"),
    [EndpointErrorTypes.NOT_FOUND]: failure("errors.notFound"),
    [EndpointErrorTypes.SERVER_ERROR]: failure("errors.server"),
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure("errors.server"),
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure("errors.unsaved"),
    [EndpointErrorTypes.CONFLICT]: failure("errors.conflict"),
  },
} as const;

const limitStateExamples = [
  {
    window: LimitWindow.DAY,
    source: LimitSource.DEFAULT,
    amount: 100,
    defaultAmount: 100,
    used: 12.5,
    startsAt: new Date("2026-12-30T23:00:00.000Z"),
    resetsAt: new Date("2026-12-31T23:00:00.000Z"),
  },
  {
    window: LimitWindow.WEEK,
    source: LimitSource.NONE,
    amount: null,
    defaultAmount: 500,
    used: 80,
    startsAt: new Date("2026-12-27T23:00:00.000Z"),
    resetsAt: new Date("2027-01-03T23:00:00.000Z"),
  },
  {
    window: LimitWindow.MONTH,
    source: LimitSource.OWN,
    amount: 2000,
    defaultAmount: 1500,
    used: 640,
    startsAt: new Date("2026-11-30T23:00:00.000Z"),
    resetsAt: new Date("2026-12-31T23:00:00.000Z"),
  },
];

const limitRequestExample = {
  id: "0b7c0f5e-5d3f-4d0c-9a55-0a7f3f0f6a11",
  window: LimitWindow.DAY,
  amount: 300,
  reason: "I am preparing the documents for the council meeting this week.",
  status: LimitRequestStatus.OPEN,
  answer: null,
  createdAt: new Date("2026-12-31T09:15:00.000Z"),
};

export const limitExamples = {
  limits: limitStateExamples,
  request: limitRequestExample,
  timeZone: "Europe/Berlin",
};
