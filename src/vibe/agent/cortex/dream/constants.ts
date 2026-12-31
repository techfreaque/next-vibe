import { z } from "zod";

/** The nightly memory run as a task's route. */
export const CORTEX_DREAM_RUN_ALIAS = "cortex-dream-run";
/** The skill that picks its model when the person picked none. */
export const DREAM_SKILL_ID = "thea-dreamer";

/** Open: only its source says so. Fact: the person said so too. */
export const DREAM_LINE_STATES = ["open", "fact", "deleted"] as const;

/** A line from a mail, a page or an answer, as the receipt shows it. */
const memoryRunLineSchema = z.object({
  id: z.uuid(),
  text: z.string(),
  source: z.string(),
  /** The file `source` names. */
  path: z.string().nullable().optional(),
  /** One of their own notes that stayed: is it still right? */
  doubt: z.boolean().optional(),
  target: z.string(),
  /** Missing in the history of runs, which keeps how it was that night. */
  state: z.enum(DREAM_LINE_STATES).optional(),
});

export type MemoryRunLine = z.infer<typeof memoryRunLineSchema>;

/** A document looked at because of what the person said, and its price. */
const memoryRunDocumentSchema = z.object({
  path: z.string(),
  credits: z.number(),
});

export type MemoryRunDocument = z.infer<typeof memoryRunDocumentSchema>;

/** What a nightly memory run did, as its history shows it. */
export const memoryRunSchema = z.object({
  /** All files it changed, as one change to take back. Null: it changed none. */
  changeId: z.uuid().nullable(),
  /** Read since the run before. */
  messages: z.number(),
  files: z.number(),
  changed: z.array(z.string()),
  /** Set instead of the names for anybody but the owner. */
  changedCount: z.number().optional(),
  /** What others wrote, kept with its source. */
  lines: z.array(memoryRunLineSchema).optional(),
  documents: z.array(memoryRunDocumentSchema).optional(),
  /** Something new is left for the next run. */
  more: z.boolean(),
});
