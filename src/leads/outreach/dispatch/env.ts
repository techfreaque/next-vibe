import "server-only";

import { isAbsolute } from "node:path";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

export const {
  env: outreachDispatchEnv,
  schema: outreachDispatchEnvSchema,
  examples: outreachDispatchEnvExamples,
} = defineEnv({
  OUTREACH_ROOT: {
    schema: z.string().refine(isAbsolute).optional(),
    example: "/var/lib/outreach",
    comment:
      "Path to the private outreach queues and authoritative sent log on the runner host.",
    commented: true,
  },
  OUTREACH_SENT_LOG: {
    schema: z.string().min(1).optional(),
    example: false,
    comment: "Legacy override for the authoritative outreach sent log path.",
  },
  OUTREACH_DEFERRED_DIR: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Legacy override for the deferred queue directory and shared flock path.",
  },
  OUTREACH_LEGACY_SENT_ARCHIVE: {
    schema: z.string().refine(isAbsolute).optional(),
    example: "/var/lib/outreach-archive/sent-emails-all.txt",
    comment:
      "Private historical cold-send corpus, if legacy runners use a separate archive.",
    commented: true,
  },
  OUTREACH_DAILY_CAP: {
    schema: z.coerce.number().int().min(0).optional().default(300),
    example: false,
    comment: "Maximum cold sends per UTC day.",
  },
  OUTREACH_FOLLOWUP_CAP: {
    schema: z.coerce.number().int().min(0).optional().default(150),
    example: false,
    comment: "Maximum follow-up sends per UTC day.",
  },
  OUTREACH_BOUNCE_WINDOW_DAYS: {
    schema: z.coerce.number().int().min(1).optional().default(3),
    example: false,
    comment: "UTC days in the rolling outreach bounce window.",
  },
  OUTREACH_BOUNCE_PCT: {
    schema: z.coerce.number().min(0).max(100).optional().default(3),
    example: false,
    comment: "Verified bounce percentage above which the cold wave trickles.",
  },
  OUTREACH_BOUNCE_MIN_SENT: {
    schema: z.coerce.number().int().min(1).optional().default(30),
    example: false,
    comment: "Minimum verified sends before the soft bounce gate applies.",
  },
  OUTREACH_BOUNCE_HARD_PCT: {
    schema: z.coerce.number().min(0).max(100).optional().default(6),
    example: false,
    comment: "Verified bounce percentage above which cold sends stop.",
  },
  OUTREACH_BOUNCE_HARD_MIN_SENT: {
    schema: z.coerce.number().int().min(1).optional().default(20),
    example: false,
    comment: "Minimum verified sends before the hard bounce gate applies.",
  },
  OUTREACH_UNVERIFIED_BOUNCE_PCT: {
    schema: z.coerce.number().min(0).max(100).optional().default(10),
    example: false,
    comment:
      "Unverified bounce percentage above which cold sends require verification.",
  },
  OUTREACH_TRICKLE_PER_WAVE: {
    schema: z.coerce.number().int().min(0).optional().default(20),
    example: false,
    comment: "Maximum cold sends per wave during a soft bounce pause.",
  },
});
