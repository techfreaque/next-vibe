import { hasPage } from "next-vibe/core/site/has-page";

/**
 * Where an account goes on from a mail or a finished step, without the locale.
 * The sign-in page of a site without chat sends signed-in people on by itself.
 */
export const ACCOUNT_START_PATH = hasPage("/threads")
  ? "/threads"
  : "/user/login";
