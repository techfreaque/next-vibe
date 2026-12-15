"use client";

/**
 * Free-tier funnel hooks: the visitor's current prompt state and the event
 * recorder. Used cross-module by the chat composer and the out-of-credits card.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback } from "react";

import type { FreeTierStage } from "../pacing";
import type { FunnelClientMetric, FunnelPrompt } from "./constants";
import type {
  FreeTierFunnelGetResponseOutput,
  FreeTierFunnelPostResponseOutput,
} from "./definition";
import definitions from "./definition";

/** The stage moves at most hourly; prompts need no tighter freshness. */
const FUNNEL_STALE_MS = 5 * 60 * 1000;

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
} {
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
      const result = await mutateAsync({
        requestData: { metric, stage, prompt },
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
  };
}
