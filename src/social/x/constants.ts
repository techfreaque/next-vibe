/** Names and addresses of the X tools. Client-safe. */

export const X_POST_ALIAS = "x-post" as const;
export const X_POSTS_ALIAS = "x-posts" as const;
export const X_DELETE_ALIAS = "x-post-delete" as const;
export const X_REPLIES_ALIAS = "x-replies" as const;
export const X_REPLY_DONE_ALIAS = "x-reply-done" as const;
export const X_REFRESH_ALIAS = "x-refresh" as const;
export const X_CONNECT_ALIAS = "x-connect" as const;

/** Must stand in the app settings at console.x.com letter by letter. */
export const X_CALLBACK_PATH = "/api/en-GLOBAL/social/x/connect/callback";

/** How a sign-in at X ended; the callback hands it to the list of posts. */
export const X_SIGN_IN_RESULTS = [
  "connected",
  "declined",
  "expired",
  "wrongAccount",
  "failed",
] as const;
export type XSignInResult = (typeof X_SIGN_IN_RESULTS)[number];

export function xPostUrl(id: string): string {
  return `https://x.com/i/status/${id}`;
}
