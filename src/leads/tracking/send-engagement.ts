"use client";

/**
 * One way for client code to write a lead engagement (wall, form block, ...).
 *
 * Every write carries a fresh `clientRequestId`. The server keeps one row per
 * (lead, clientRequestId), so callApi may resend a write whose reply never
 * came from our edge (a bare `{}` with no app or edge receipt) without
 * creating a duplicate. That resend is what tells the two cases apart: both
 * sends answered `{}` outside our edge is the browser's own tracker blocker
 * (counted as TRACKING_BLOCKED), a resend our server answered keeps the first
 * send's error. Writes without the id could not be resent, so a blocker's `{}`
 * stayed an error row forever (prod rfFJ34gJCiF60BGP: HiBrowser, form-block
 * and wall beacons).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { executeMutation } from "next-vibe/unified-ui/hooks/mutation-executor";

import engagementEndpoints from "../events/definition";

type EngagementRequest =
  (typeof engagementEndpoints.POST)["types"]["RequestOutput"];

export interface EngagementNotRecorded {
  message: string;
  requestId: string | undefined;
}

export async function sendEngagement(params: {
  requestData: EngagementRequest;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<EngagementNotRecorded | null> {
  const { requestData, user, locale, logger } = params;
  let requestId: string | undefined;
  let reportedTransportRequestId: string | undefined;
  const result = await executeMutation({
    endpoint: engagementEndpoints.POST,
    logger,
    user,
    requestData: {
      ...requestData,
      metadata: {
        ...requestData.metadata,
        customData: {
          ...requestData.metadata?.customData,
          clientRequestId: globalThis.crypto.randomUUID(),
        },
      },
    },
    pathParams: undefined,
    locale,
    onRequestId: (id) => {
      requestId = id;
    },
    options: {
      retryIdempotentTransport: true,
      onTransportFailureReported: (id) => {
        reportedTransportRequestId = id;
      },
    },
  });
  // callApi already logged the final attempt's transport failure (or counted
  // the tracker blocker): the caller must not report it a second time.
  if (
    result.success ||
    (requestId !== undefined && reportedTransportRequestId === requestId)
  ) {
    return null;
  }
  return { message: result.message, requestId };
}
