"use client";

/**
 * Form validation blocks, client side: a submit was refused by the form's own
 * validation before any request left the browser (empty required field,
 * password rule, unticked terms). Stored as a FORM_BLOCKED lead engagement so
 * the funnel can count which rule stops people, per endpoint and field.
 * The page already showed the problem (field focused, inline message); the
 * error log keeps only the blocks where that feedback failed or the person is
 * stuck (EndpointRenderer). Fire-and-forget: never blocks or changes the UI.
 * No form values, only field names and rule types.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { sanitizeTelemetryUrl } from "next-vibe/core/utils/telemetry-url";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import trackingEndpoints from "./definition";

export interface FormBlockEvent {
  /** "user/public/signup/POST" */
  endpoint: string;
  /** First invalid field (the one that got focus) */
  field: string | null;
  /** Its failing rule type (too_small, custom, invalid_format, ...) */
  rule: string | null;
  /** Every failing "field: type", sorted */
  rules: string;
  /** How the page answered: first-field-focused, form-alert, ... */
  feedback: string;
  /** Same block in a row on this form */
  consecutive: number;
  /** button:submit, input:password (Enter), ... */
  activation: string | null;
}

export function sendFormBlockBeacon(params: {
  event: FormBlockEvent;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): void {
  const { event, user, locale, logger } = params;
  // Crawler documents can render the form without a persisted guest lead.
  // Its validation still runs locally, but there is no lead to record.
  if (!user.leadId) {
    return;
  }
  void (async (): Promise<void> => {
    const result = await apiClient.mutate(
      trackingEndpoints.POST,
      logger,
      user,
      {
        engagementType: EngagementTypes.FORM_BLOCKED,
        metadata: {
          url: sanitizeTelemetryUrl(getCurrentUrl()) ?? undefined,
          customData: {
            endpoint: event.endpoint,
            field: event.field ?? "",
            rule: event.rule ?? "",
            rules: event.rules.slice(0, 400),
            feedback: event.feedback,
            consecutive: event.consecutive,
            activation: event.activation ?? "",
            who: user.isPublic ? "guest" : "account",
          },
        },
      },
      undefined,
      locale,
    );
    if (!result.success) {
      logger.warn("Form block beacon not recorded", {
        endpoint: event.endpoint,
        error: parseError(result).message,
      });
    }
  })().catch((error: Error) => {
    logger.warn("Form block beacon not recorded", {
      endpoint: event.endpoint,
      error: parseError(error).message,
    });
  });
}
