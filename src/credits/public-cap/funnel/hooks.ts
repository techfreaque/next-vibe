"use client";

/**
 * Free-tier funnel hooks: the visitor's current prompt state and the event
 * recorder. Used cross-module by the chat composer and the out-of-credits card.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback, useSyncExternalStore } from "react";
import { v4 as uuidv4 } from "uuid";

import type { FreeTierStage } from "../pacing";
import type { FunnelClientMetric, FunnelPrompt } from "./constants";
import type {
  FreeTierFunnelGetResponseOutput,
  FreeTierFunnelPostResponseOutput,
} from "./definition";
import definitions from "./definition";

/** The stage moves at most hourly; prompts need no tighter freshness. */
const FUNNEL_STALE_MS = 5 * 60 * 1000;

function subscribeToImpressionAvailability(onChange: () => void): () => void {
  const removeVisibility = addDocumentListener("visibilitychange", onChange);
  const removeOnline = addWindowListener("online", onChange);
  const removeOffline = addWindowListener("offline", onChange);
  const removePageshow = addWindowListener("pageshow", onChange);
  return (): void => {
    removeVisibility();
    removeOnline();
    removeOffline();
    removePageshow();
  };
}

function canRecordVisibleImpression(): boolean {
  return getVisibilityState() === "visible" && isOnline();
}

export function useFreeTierFunnel(
  user: JwtPayloadType,
  logger: EndpointLogger,
  enabled: boolean,
): {
  data: FreeTierFunnelGetResponseOutput | undefined;
  record: (
    metric: FunnelClientMetric,
    stage: FreeTierStage,
    prompt: FunnelPrompt,
  ) => Promise<FreeTierFunnelPostResponseOutput | null>;
  isRecording: boolean;
  canRecordImpression: boolean;
} {
  // A background render is not a prompt impression. Wait for a visible
  // connection before claiming the session slot or starting the write.
  const canRecordImpression = useSyncExternalStore(
    subscribeToImpressionAvailability,
    canRecordVisibleImpression,
    () => false,
  );
  const endpoint = useEndpoint(
    definitions,
    {
      read: {
        queryOptions: {
          enabled: enabled && Boolean(user.leadId),
          staleTime: FUNNEL_STALE_MS,
        },
      },
    },
    logger,
    user,
  );
  const mutation = useApiMutation(definitions.POST, logger, user);
  const { mutateAsync } = mutation;
  const record = useCallback(
    async (
      metric: FunnelClientMetric,
      stage: FreeTierStage,
      prompt: FunnelPrompt,
    ): Promise<FreeTierFunnelPostResponseOutput | null> => {
      // The same analytics event can reach the server again after a lost reply.
      const clientEventId = metric === "notify" ? undefined : uuidv4();
      const result = await mutateAsync({
        requestData: { metric, stage, prompt, clientEventId },
        retryPreRequestTransport: clientEventId !== undefined,
      });
      return result.success ? result.data : null;
    },
    [mutateAsync],
  );
  const response = endpoint.read?.response;
  return {
    data: response?.success ? response.data : undefined,
    record,
    isRecording: mutation.isPending,
    canRecordImpression,
  };
}
