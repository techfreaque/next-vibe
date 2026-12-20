import { z } from "zod";

import {
  CanonKindDB,
  StoryDetail,
  StoryDetailDB,
  StoryRetentionDB,
} from "./enum";

const canonChangeInput = z.object({
  kind: z.enum(CanonKindDB),
  key: z.string().trim().min(1).max(120),
  after: z.string().trim().min(1).max(4000).nullable(),
});

export const canonChangeSchema = canonChangeInput.extend({
  before: z.string().nullable(),
  revision: z.number().int().positive().nullable(),
});

export type CanonChange = z.infer<typeof canonChangeSchema>;

const SUMMARY_LIMITS = {
  [StoryDetail.BRIEF]: 800,
  [StoryDetail.DETAILED]: 6000,
};

export function canonKey(change: Pick<CanonChange, "kind" | "key">): string {
  return `${change.kind}\n${change.key}`;
}

export const proposalFields = {
  threadId: z.uuid(),
  messageId: z.uuid().optional(),
  detail: z.enum(StoryDetailDB),
  retention: z.enum(StoryRetentionDB),
  summary: z.string().trim().min(1).max(SUMMARY_LIMITS[StoryDetail.DETAILED]),
  changes: z.array(canonChangeInput).max(32),
};

export const storyProposalSchema = z
  .object(proposalFields)
  .refine(
    ({ detail, summary, changes }) =>
      summary.length <= SUMMARY_LIMITS[detail] &&
      new Set(changes.map(canonKey)).size === changes.length,
  );

const reviewFields = {
  storyId: z.uuid(),
  accepted: z.array(z.number().int().min(0).max(31)).max(32),
  sequence: z.number().int().positive(),
};

export const reviewSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("review"),
    storyId: reviewFields.storyId,
    accepted: reviewFields.accepted,
  }),
  z.object({
    action: z.literal("undo"),
    sequence: reviewFields.sequence,
  }),
]);

export const reviewRequestSchema = z
  .object({
    action: z.enum(["review", "undo"]),
    storyId: reviewFields.storyId.optional(),
    accepted: reviewFields.accepted.optional(),
    sequence: reviewFields.sequence.optional(),
  })
  .refine((value) => reviewSchema.safeParse(value).success);

export const storySchema = z.object({
  id: z.uuid(),
  threadId: z.uuid(),
  messageId: z.uuid(),
  title: z.string(),
  createdAt: z.iso.datetime(),
  detailed: z.boolean(),
  keepSummary: z.boolean(),
  summary: z.string().nullable(),
  proposal: z.array(canonChangeSchema),
  reviewedAt: z.iso.datetime().nullable(),
  accepted: z.array(z.number()).nullable(),
});

export const eventSchema = z.object({
  sequence: z.number(),
  storyId: z.uuid(),
  undoOf: z.number().nullable(),
  at: z.iso.datetime(),
  changes: z.array(canonChangeSchema),
  canUndo: z.boolean(),
});

export const entrySchema = canonChangeInput.extend({
  after: z.string(),
});

export const listFields = {
  canManage: z.boolean(),
  rootFolderId: z.string(),
  sources: z.array(z.object({ id: z.uuid(), title: z.string() })),
  stories: z.array(storySchema),
  events: z.array(eventSchema),
  entries: z.array(entrySchema),
  nextPage: z.number().nullable(),
};
