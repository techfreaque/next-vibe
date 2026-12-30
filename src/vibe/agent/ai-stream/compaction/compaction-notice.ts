import { z } from "zod";

export const COMPACTION_NOTICE_EVENT = "compaction-notice";
export const COMPACTION_HUB_PATH = "/ws/chat-compaction";

const uuid = z.uuid();
export const compactionChoiceSchema = z.enum(["save", "shorten"]);
export type CompactionChoice = z.infer<typeof compactionChoiceSchema>;

export const compactionNoticeSchema = z.object({
  id: uuid,
  threshold: z.number().int().positive(),
  favoriteId: z.string().nullable(),
  skillId: z.string().nullable(),
});
export type CompactionNotice = z.infer<typeof compactionNoticeSchema>;

export const compactionNoticeUpdateSchema = z.union([
  z.object({ notice: compactionNoticeSchema }),
  z.object({ id: uuid }),
]);

export function updateCompactionNotice(
  current: CompactionNotice | null,
  update:
    | z.infer<typeof compactionNoticeUpdateSchema>
    | { beforeFirstAck?: true },
): CompactionNotice | null {
  if ("notice" in update) {
    return update.notice;
  }
  if ("id" in update) {
    return current?.id === update.id ? null : current;
  }
  // An initial acknowledgement can arrive after a live notice on the same connection.
  return update.beforeFirstAck ? current : null;
}

const channelPrefix = "chat-compaction/";
export function compactionNoticeChannel(
  userId: string,
  threadId: string,
): string {
  return `user/${userId}/${channelPrefix}${threadId}`;
}

export function isCompactionNoticeChannel(channel: string): boolean {
  const [scope, userId, kind, threadId, extra] = channel.split("/");
  return (
    scope === "user" &&
    uuid.safeParse(userId).success &&
    kind === "chat-compaction" &&
    uuid.safeParse(threadId).success &&
    extra === undefined
  );
}

export const compactionChoiceRequestSchema = z.object({
  threadId: uuid,
  id: uuid,
  choice: compactionChoiceSchema,
});

export const compactionHubRequestSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("wait"),
    userId: uuid,
    threadId: uuid,
    notice: compactionNoticeSchema,
  }),
  compactionChoiceRequestSchema.extend({
    type: z.literal("choose"),
    userId: uuid,
  }),
]);
export type CompactionHubRequest = z.infer<typeof compactionHubRequestSchema>;
