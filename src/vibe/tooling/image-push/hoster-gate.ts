import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { imagePushEnv } from "./env";
import {
  blockingNotices,
  type HosterNotice,
  hosterNotices,
  hosterSummarySchema,
} from "./hoster-status";
import type { ImagePushT } from "./i18n";

const READ_TIMEOUT_MS = 15_000;

export interface HosterPage {
  url: string | undefined;
  match: string | undefined;
}

const configuredPage = (): HosterPage => ({
  url: imagePushEnv.VIBE_OPS_HOSTER_STATUS_URL,
  match: imagePushEnv.VIBE_OPS_HOSTER_STATUS_MATCH,
});

/** Null without a configured status page. */
export async function readHosterNotices(
  now = Date.now(),
  { url, match }: HosterPage = configuredPage(),
): Promise<{ data: HosterNotice[] } | { error: string } | null> {
  if (!url) {
    return null;
  }
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API
    const response = await fetch(url, {
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
    });
    if (!response.ok) {
      return { error: `HTTP ${response.status}` };
    }
    const summary = hosterSummarySchema.safeParse(await response.json());
    return summary.success
      ? {
          data: hosterNotices(
            summary.data,
            match ? new RegExp(match, "isu") : null,
            now,
          ),
        }
      : { error: "unknown format" };
  } catch (error) {
    return { error: parseError(error).message };
  }
}

/**
 * The hoster's work that forbids taking a node out of rotation now, one line
 * each. Null = go on. An unreadable page never stops a rollout: it may be the
 * repair. `reason` is the operator's explicit decision to roll anyway.
 */
export async function hosterRefusal(
  reason: string | undefined,
  logger: EndpointLogger,
  t: ImagePushT,
  page?: HosterPage,
): Promise<string[] | null> {
  const now = Date.now();
  const notices = await readHosterNotices(now, page);
  if (!notices) {
    return null;
  }
  if ("error" in notices) {
    logger.warn(
      t("post.repository.messages.hosterUnreadable", { error: notices.error }),
    );
    return null;
  }
  const lines = blockingNotices(notices.data, now).map(
    ({ name, startsAt, endsAt }) =>
      endsAt
        ? t("post.repository.messages.hosterNotice", {
            name,
            start: startsAt,
            end: endsAt,
          })
        : t("post.repository.messages.hosterNoticeOpen", {
            name,
            start: startsAt,
          }),
  );
  if (lines.length === 0) {
    return null;
  }
  if (reason) {
    logger.warn(
      t("post.repository.messages.hosterOverridden", {
        notices: lines.join("; "),
        reason,
      }),
    );
    return null;
  }
  return lines;
}
