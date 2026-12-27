import { z } from "zod";

/**
 * How much of the user's files an AI conversation has read (T-244). Counted
 * from the reads that ran, never from what the model says.
 */
export const coverageSchema = z.object({
  folder: z.string(),
  /** Files read completely, in the state they are in now. */
  filesRead: z.number().int(),
  filesTotal: z.number().int(),
  filesPartlyRead: z.number().int().optional(),
  /** Read, but changed since: they count as unread. */
  filesChangedSince: z.number().int().optional(),
  unread: z.array(z.string()).optional(),
  /** Roots under the folder that the numbers leave out. */
  notCounted: z.array(z.string()).optional(),
});

export type CortexCoverage = z.infer<typeof coverageSchema>;

/** Which lines of a file one page holds, and where the next one begins. */
export const readPageSchema = z.object({
  firstLine: z.number().int(),
  lastLine: z.number().int(),
  returnedBytes: z.number().int(),
  next: z
    .object({
      startLine: z.number().int(),
      startByte: z.number().int(),
    })
    .optional(),
});
