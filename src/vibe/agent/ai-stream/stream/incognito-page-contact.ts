import { z } from "zod";

const channel = /^user\/([^/]+)\/incognito-page\/([^/]+)$/;
const contactSchema = z.object({ ownerId: z.uuid(), threadId: z.uuid() });

export function incognitoPageContactChannel(
  ownerId: string,
  threadId: string,
): string {
  return `user/${ownerId}/incognito-page/${threadId}`;
}

export function readIncognitoPageContactChannel(
  value: string,
): { ownerId: string; threadId: string } | null {
  const match = channel.exec(value);
  const parsed = contactSchema.safeParse({
    ownerId: match?.[1],
    threadId: match?.[2],
  });
  return parsed.success ? parsed.data : null;
}

export function isIncognitoPageContactChannel(value: string): boolean {
  return readIncognitoPageContactChannel(value) !== null;
}
