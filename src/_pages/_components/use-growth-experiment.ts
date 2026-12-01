"use client";

import { platform } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
  storage,
} from "next-vibe/ui/lib/storage";
import { useEffect, useRef, useState } from "react";

// pricing-guest-signup-v1 ended 2026-12-01 (treatment cut signups); its history stays in lead_engagements.
export type GrowthExperiment = "model-starter-v1";
export type GrowthVariant = "control" | "treatment";
export type GrowthExperimentEvent = "exposure" | "cta_click";
export type GrowthCtaSlot = "hero" | "plan" | "footer";
const MODEL_STARTER_KEY = "growth-experiment:model-starter-v1";

// The tracking route resolves the actual lead from the authenticated request.
const PUBLIC_USER: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};

export function pickGrowthVariant(
  saved: string | null,
  draw: number,
): GrowthVariant {
  if (saved === "control" || saved === "treatment") {
    return saved;
  }
  return draw < 0.5 ? "control" : "treatment";
}

export interface GrowthTrackingMetadata {
  abTestVariant: GrowthVariant;
  customData: Record<string, string>;
}

export function buildGrowthTrackingMetadata({
  experiment,
  event,
  variant,
  locale,
  model,
  slot,
}: {
  experiment: GrowthExperiment;
  event: GrowthExperimentEvent;
  variant: GrowthVariant;
  locale: CountryLanguage;
  model?: string;
  slot?: GrowthCtaSlot;
}): GrowthTrackingMetadata {
  return {
    abTestVariant: variant,
    customData: {
      experiment,
      event,
      locale,
      ...(model ? { model } : {}),
      ...(slot ? { slot } : {}),
    },
  };
}

async function sendGrowthEvent({
  metadata,
  locale,
  logger,
  user,
}: {
  metadata: GrowthTrackingMetadata;
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JWTPublicPayloadType;
}): Promise<{ recorded: boolean; errorKey?: string }> {
  const [{ apiClient }, { default: trackingEndpoints }, { EngagementTypes }] =
    await Promise.all([
      import("next-vibe/unified-ui/hooks/store"),
      import("@/leads/tracking/definition"),
      import("next-vibe/identity/lead/enum"),
    ]);
  const result = await apiClient.mutate(
    trackingEndpoints.POST,
    logger,
    user,
    {
      engagementType: EngagementTypes.LEAD_ATTRIBUTION,
      metadata,
    },
    undefined,
    locale,
  );
  if (result.success) {
    return { recorded: true };
  }
  return { recorded: false, errorKey: result.errorType.errorKey };
}

/** Fire-and-forget CTA click beacon for growth experiments; never blocks navigation. */
export function trackGrowthExperimentClick({
  experiment,
  locale,
  variant,
  slot,
  model,
  logger,
  user = PUBLIC_USER,
}: {
  experiment: GrowthExperiment;
  locale: CountryLanguage;
  variant: GrowthVariant | null;
  slot: GrowthCtaSlot;
  model?: string;
  logger: EndpointLogger;
  user?: JWTPublicPayloadType;
}): void {
  if (variant === null || platform.isReactNative) {
    return;
  }
  const metadata = buildGrowthTrackingMetadata({
    experiment,
    event: "cta_click",
    variant,
    locale,
    model,
    slot,
  });
  void (async (): Promise<void> => {
    try {
      const outcome = await sendGrowthEvent({ metadata, locale, logger, user });
      if (!outcome.recorded) {
        logger.debug("Growth experiment click was not recorded", {
          experiment,
          variant,
          slot,
          errorKey: outcome.errorKey,
        });
      }
    } catch (error) {
      logger.debug("Growth experiment click could not start", {
        experiment,
        variant,
        slot,
        error: String(error),
      });
    }
  })();
}

/** The model page keeps its cacheable baseline until the browser picks an arm. */
export function useModelStarterVariant(
  eligible: boolean,
): GrowthVariant | null {
  const logger = useLogger();
  const [variant, setVariant] = useState<GrowthVariant | null>(null);

  useEffect(() => {
    if (!eligible || platform.isReactNative) {
      return;
    }
    const assignment = { active: true };
    void (async (): Promise<void> => {
      const saved = await storage.getItem(MODEL_STARTER_KEY, logger);
      if (!assignment.active) {
        return;
      }
      const assigned = pickGrowthVariant(saved, Math.random());
      if (assigned !== saved) {
        await storage.setItem(MODEL_STARTER_KEY, assigned, logger);
      }
      if (assignment.active) {
        setVariant(assigned);
      }
    })();
    return (): void => {
      assignment.active = false;
    };
  }, [eligible, logger]);

  return eligible ? variant : null;
}

export function useGrowthExposure({
  experiment,
  locale,
  variant,
  model,
  user = PUBLIC_USER,
}: {
  experiment: GrowthExperiment;
  locale: CountryLanguage;
  variant: GrowthVariant | null;
  model?: string;
  user?: JWTPublicPayloadType;
}): void {
  const logger = useLogger();
  const reported = useRef<string | null>(null);

  useEffect(() => {
    if (variant === null || platform.isReactNative) {
      return;
    }
    const key = `growth-exposure:${experiment}:${variant}:${user.leadId}:${model ?? ""}`;
    if (reported.current === key || getSessionItem(key, logger) !== null) {
      return;
    }
    reported.current = key;
    setSessionItem(key, "pending", logger);
    const metadata = buildGrowthTrackingMetadata({
      experiment,
      event: "exposure",
      variant,
      locale,
      model,
    });
    void (async (): Promise<void> => {
      try {
        const outcome = await sendGrowthEvent({
          metadata,
          locale,
          logger,
          user,
        });
        if (outcome.recorded) {
          setSessionItem(key, "recorded", logger);
          return;
        }
        logger.debug("Growth experiment exposure was not recorded", {
          experiment,
          variant,
          errorKey: outcome.errorKey,
        });
      } catch (error) {
        logger.debug("Growth experiment exposure could not start", {
          experiment,
          variant,
          error: String(error),
        });
      }
      removeSessionItem(key, logger);
    })();
  }, [experiment, locale, logger, model, user, variant]);
}
