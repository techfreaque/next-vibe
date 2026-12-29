import { z } from "zod";

const messageIdSchema = z.uuid();

/** Match only the message namespace; the storage adapter still randomizes the rest of the file ID. */
export function incognitoVideoFilePrefix(
  messageId: string,
): string | undefined {
  const parsed = messageIdSchema.safeParse(messageId);
  return parsed.success ? parsed.data.toLowerCase().slice(0, 14) : undefined;
}
