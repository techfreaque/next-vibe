"use client";

import {
  isBrowserNetworkLossMessage,
  parseError,
} from "next-vibe/core/utils/parse-error";
import { sanitizeTelemetryUrl } from "next-vibe/core/utils/telemetry-url";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { getClientRoute } from "next-vibe/logger/client-context";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { getCookie } from "next-vibe/ui/lib/cookies";
import {
  addDocumentListener,
  addWindowListener,
  getReferrer,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import { getUserAgent, isOnline } from "next-vibe/ui/lib/media";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEffect, useRef } from "react";

import { CSRF_TOKEN_COOKIE_NAME } from "@/env/constants";
import trackingEndpoints from "@/leads/tracking/definition";

const TRACKING_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes

/**
 * A visit POST that dies with a browser network error ("Failed to fetch" /
 * Firefox "NetworkError") is mostly a bounce: the visitor navigated or closed
 * the tab while the request was in flight, or the connection blipped. Retry
 * once - after a short delay, and only while the tab is visible and online -
 * before reporting the visit as lost.
 */
const NETWORK_RETRY_DELAY_MS = 3000;
const MAX_ATTEMPTS = 2;

interface VisitRunState {
  detached: boolean;
  pageHidden: boolean;
  retryDue: boolean;
  retryTimer: ReturnType<typeof setTimeout> | undefined;
  stopWaiting: (() => void) | undefined;
}

// not used for any auth, here in tracking - server will get correct leadid from cookies
const PUBLIC_USER = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
} satisfies JWTPublicPayloadType;

/**
 * Global Lead Tracking (loaded lazily via ./lead-tracking-provider)
 * Records website visits for engagement tracking with session-based deduplication
 * Server handles leadid creation and management via JWT/cookies
 * This component should be included in the root layout
 *
 * Optimization: Only tracks once per session (5 minute cooldown) to avoid excessive API calls
 */
export function LeadTracking(): null {
  const logger = useLogger();
  const hasTrackedRef = useRef(false);
  const lastTrackedTimeRef = useRef(0);

  const { mutateAsync } = useApiMutation(
    trackingEndpoints.POST,
    logger,
    PUBLIC_USER,
  );

  useEffect(() => {
    // Prevent double-tracking in strict mode or fast refresh
    if (hasTrackedRef.current) {
      return undefined;
    }

    // Check if we've tracked recently in this session
    if (lastTrackedTimeRef.current) {
      const timeSinceLastTrack = Date.now() - lastTrackedTimeRef.current;

      if (timeSinceLastTrack < TRACKING_COOLDOWN_MS) {
        logger.debug("info.leads.tracking.engagement.skipped_cooldown", {
          timeSinceLastTrack,
          cooldownMs: TRACKING_COOLDOWN_MS,
        });
        return undefined;
      }
    }

    // Mark as tracked to prevent duplicate calls
    hasTrackedRef.current = true;

    const mountedAt = Date.now();
    const requestData = {
      engagementType: EngagementTypes.WEBSITE_VISIT,
      metadata: {
        url: sanitizeTelemetryUrl(getCurrentUrl(), true) ?? undefined,
        referrer: sanitizeTelemetryUrl(getReferrer(), true) ?? undefined,
        userAgent: getUserAgent(),
        timestamp: new Date().toISOString(),
      },
    };

    // Mutable per-effect state in one object (closures mutate fields, never
    // reassign bindings).
    const run: VisitRunState = {
      detached: false,
      pageHidden: false,
      retryDue: false,
      retryTimer: undefined,
      stopWaiting: undefined,
    };
    const removePageHide = addWindowListener("pagehide", () => {
      run.pageHidden = true;
    });

    // Second attempt: fires once the delay passed and the tab is online +
    // visible again (whichever comes last).
    const retryIfReady = (): void => {
      if (run.retryDue && isOnline() && getVisibilityState() === "visible") {
        run.retryDue = false;
        run.stopWaiting?.();
        run.stopWaiting = undefined;
        void send(MAX_ATTEMPTS);
      }
    };

    const send = async (attempt: number): Promise<void> => {
      // mutateAsync resolves with the ErrorResponseType on any failure
      const startedAt = Date.now();
      const request: { id: string | null } = { id: null };
      const result = await mutateAsync({
        requestData,
        onRequestId: (id) => {
          request.id = id;
        },
      });
      if (result.success) {
        lastTrackedTimeRef.current = Date.now();
        logger.debug("info.leads.tracking.engagement.visit_recorded", {
          leadId: result.data.responseLeadId,
          attempt,
        });
      } else {
        const errorMessage = parseError(result).message;
        const { errorType } = result;
        const isNetworkLoss = isBrowserNetworkLossMessage(errorMessage);
        if (
          isNetworkLoss &&
          attempt < MAX_ATTEMPTS &&
          !run.pageHidden &&
          !run.detached
        ) {
          logger.debug("Lead tracking: network loss, retrying visit once", {
            attempt,
            online: isOnline(),
            visibilityState: getVisibilityState(),
          });
          const removeOnline = addWindowListener("online", retryIfReady);
          const removeVisibility = addDocumentListener(
            "visibilitychange",
            retryIfReady,
          );
          run.stopWaiting = (): void => {
            removeOnline();
            removeVisibility();
          };
          run.retryTimer = setTimeout(() => {
            run.retryDue = true;
            retryIfReady();
          }, NETWORK_RETRY_DELAY_MS);
          return;
        }
        // A CSRF 403 means the page could not read (or echo) the csrf
        // cookie the browser still sent: say whether JS sees it at all.
        const csrfCookieReadable =
          errorType.errorCode === 403
            ? (await getCookie(CSRF_TOKEN_COOKIE_NAME, logger)) !== null
            : null;
        logger.error("Lead tracking: failed to record website visit", {
          csrfCookieReadable,
          error: errorMessage,
          errorKey: errorType.errorKey,
          errorCode: errorType.errorCode,
          engagementType: requestData.engagementType,
          attempt,
          requestId: request.id,
          durationMs: Date.now() - startedAt,
          pageDetached: run.detached,
          isNetworkLoss,
          // Network-loss triage: offline -> visitor connectivity; hidden or
          // pageHidden -> visitor left mid-request; online + visible on the
          // retry -> the server/proxy really dropped it.
          online: isOnline(),
          visibilityState: getVisibilityState(),
          pageHidden: run.pageHidden,
          path: getClientRoute(),
          msSinceMount: Date.now() - mountedAt,
        });
      }
    };

    void send(1);

    return (): void => {
      run.detached = true;
      removePageHide();
      run.stopWaiting?.();
      if (run.retryTimer !== undefined) {
        clearTimeout(run.retryTimer);
      }
    };
  }, [logger, mutateAsync]);

  return null;
}
