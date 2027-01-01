import { z } from "zod";

const errorGroupSchema = z.object({
  /** The stored message. Shown only as far as our own code wrote it. */
  message: z.string(),
  fingerprint: z.string(),
  hits: z.number(),
  firstSeen: z.string(),
  lastSeen: z.string(),
});

/** Cut in the same second as those of other visitors: our edge or its link. */
export const CUT_TOGETHER = "cut-together";
/** A page from before the cause was counted. */
export const CAUSE_UNSAID = "unsaid";

/** What the app noticed about itself, one shape per case. */
export const systemAlertFactsSchema = z.discriminatedUnion("about", [
  z.object({
    about: z.literal("errors"),
    /** The case ends below this many open groups. */
    calmBelow: z.number(),
    open: z.number(),
    hits: z.number(),
    fresh: z.number(),
    freshBefore: z.number(),
    top: z.array(errorGroupSchema),
  }),
  z.object({
    about: z.literal("recovery"),
    hour: z.string(),
    /** When this process started: a release explains reloaded pages. */
    startedAt: z.string(),
    repairs: z.array(
      z.object({ name: z.string(), count: z.number(), perHour: z.number() }),
    ),
  }),
  z.object({
    about: z.literal("connections"),
    hour: z.string(),
    /** Live connections that pages opened in this hour. */
    opened: z.number(),
    lost: z.array(
      z.object({
        /** A WsDropCause, CUT_TOGETHER or CAUSE_UNSAID. */
        cause: z.string(),
        side: z.enum(["ours", "release", "visitor", "line", "unknown"]),
        count: z.number(),
      }),
    ),
    /** Pages behind these numbers: one bad line can lose dozens. */
    pages: z.number(),
  }),
  z.object({
    about: z.literal("scheduler"),
    lastStart: z.string(),
    startedAt: z.string(),
    /** Set while the standby server starts the tasks. */
    standbyStart: z.string().nullable(),
    at: z.string(),
  }),
  z.object({
    about: z.literal("missed"),
    tasks: z.array(z.object({ taskId: z.string(), due: z.string() })),
  }),
  z.object({
    about: z.literal("mail"),
    provider: z.string(),
    code: z.string(),
    blocked: z.boolean(),
    people: z.number(),
    since: z.string(),
  }),
]);

export type SystemAlertFacts = z.infer<typeof systemAlertFactsSchema>;

/** One open case per key. It is news when it gets worse or has a new cause. */
export interface SystemAlertSignal {
  key: string;
  severity: number;
  causes: readonly string[];
  facts: SystemAlertFacts;
}
