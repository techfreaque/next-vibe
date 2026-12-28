import { z } from "zod";

export const INCOGNITO_PAGE_CONTACT_EVENT = "incognito-page-contact";

const channel = /^user\/([^/]+)\/incognito-page\/([^/]+)$/;

export function incognitoPageContactChannel(
  ownerId: string,
  threadId: string,
): string {
  return `user/${ownerId}/incognito-page/${threadId}`;
}

export function isIncognitoPageContactChannel(value: string): boolean {
  const match = channel.exec(value);
  return (
    !!match &&
    z.uuid().safeParse(match[1]).success &&
    z.uuid().safeParse(match[2]).success
  );
}
