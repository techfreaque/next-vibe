"use client";

/**
 * Collects the passes of every incognito chat this browser keeps, quietly and
 * after the page has settled (storage/chat-pass, ./storage). Nothing waits for
 * it and nothing is shown.
 */

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { addDocumentListener, getVisibilityState } from "next-vibe/ui/lib/dom";
import { subscribeToBrowserHistory } from "next-vibe/ui/lib/location";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEffect, useRef } from "react";

/** Well after the first view, its data and the opened chat's own request. */
const START_DELAY_MS = 10_000;
/** Between two batches: a long list trickles in instead of arriving at once. */
const BATCH_PAUSE_MS = 2_000;

interface Caller {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}

/** Collect for the guest id `leadId`; returns how to stop. */
function startCollecting(
  leadId: string | undefined,
  current: () => Caller,
): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = (ms: number): Promise<boolean> =>
    new Promise((resolve) => {
      timer = setTimeout(() => {
        // A hidden tab loses its requests; coming back starts a new run.
        resolve(!stopped && getVisibilityState() === "visible");
      }, ms);
    });
  const run = async (): Promise<void> => {
    if (!(await wait(START_DELAY_MS))) {
      return;
    }
    const [{ collectChatPasses }, { default: signedUrls }] = await Promise.all([
      import("./storage"),
      import("../threads/files/signed-urls/definition"),
    ]);
    const { user, logger, locale } = current();
    await collectChatPasses(
      leadId,
      logger,
      async (chats) => {
        const result = await apiClient.mutate(
          signedUrls.POST,
          logger,
          user,
          { paths: [], openIncognitoChats: chats },
          undefined,
          locale,
        );
        return result.success
          ? (result.data.openedIncognitoChats ?? null)
          : null;
      },
      () => wait(BATCH_PAUSE_MS),
    );
  };
  void run().catch((error: Error) => {
    current().logger.warn("Incognito chat passes not collected", {
      errorName: error.name,
      errorMessage: error.message,
    });
  });
  return (): void => {
    stopped = true;
    clearTimeout(timer);
  };
}

/**
 * Collect now, after each change of address and when the person comes back to
 * the tab: a chat started on this page gets its own, also when the person left
 * while the picture was being made. Without another run it has no pass until it is opened
 * again, and a guest id that changes before that (sign-up, sign-in, sign-out)
 * closes its media for good. Returns how to stop.
 */
function collectOnEachAddress(
  leadId: string | undefined,
  current: () => Caller,
): () => void {
  let stop = startCollecting(leadId, current);
  const restart = (): void => {
    stop();
    stop = startCollecting(leadId, current);
  };
  const unsubscribe = subscribeToBrowserHistory(restart);
  const unwatch = addDocumentListener("visibilitychange", () => {
    if (getVisibilityState() === "visible") {
      restart();
    }
  });
  return (): void => {
    unsubscribe();
    unwatch();
    stop();
  };
}

export function useCollectChatPasses(
  user: JwtPayloadType,
  logger: EndpointLogger,
): void {
  const { locale } = useTranslation();
  const latest = useRef<Caller>({ user, logger, locale });
  useEffect(() => {
    latest.current = { user, logger, locale };
  });
  const { leadId } = user;
  useEffect(() => collectOnEachAddress(leadId, () => latest.current), [leadId]);
}
