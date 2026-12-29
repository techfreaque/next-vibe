"use client";

/**
 * One way for client code to write a lead engagement (wall, form block, ...).
 *
 * Each write has a client request ID. The server stores one row per lead and
 * ID, so a response without an app or edge receipt can be retried safely.
 * Both attempt IDs remain associated with the same engagement.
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
  // The shared transport reporter owns the failure and its retry evidence.
  if (
    result.success ||
    result.lostResponseAdmitted === true ||
    (requestId !== undefined && reportedTransportRequestId === requestId)
  ) {
    return null;
  }
  return { message: result.message, requestId };
}
