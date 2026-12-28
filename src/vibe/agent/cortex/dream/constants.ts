import { z } from "zod";

/** What a nightly memory run did, as its history shows it. */
export const memoryRunSchema = z.object({
  /** All files it changed, as one change to take back. Null: it changed none. */
  changeId: z.uuid().nullable(),
  /** Read since the run before. */
  messages: z.number(),
  files: z.number(),
  changed: z.array(z.string()),
  /** Something new is left for the next run. */
  more: z.boolean(),
});
