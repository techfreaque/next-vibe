/**
 * Lead Engagement Tracking API Route Handler
 * Tracks email opens, clicks, and other engagement metrics
 */
import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import definitions from "./definition";
import { LeadTrackingRepository } from "./repository";

/**
 * Export handlers using endpointsHandler
 */
export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, request, locale, user, logger, platform, t }) => {
      // Ignore stale clients that still send automatic analytics.
      if (
        (data.engagementType === EngagementTypes.WEBSITE_VISIT ||
          (data.engagementType === EngagementTypes.LEAD_ATTRIBUTION &&
            data.metadata?.customData?.["experiment"] === "model-starter-v1")) &&
        (user.isPublic || !user.roles.includes(UserPermissionRole.ADMIN))
      ) {
        return fail({
          message: t("post.errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      return LeadTrackingRepository.handleEngagementWithRelationship(
        data,
        LeadTrackingRepository.extractClientInfo(request, platform),
        locale,
        user,
        logger,
      );
    },
  },
  [Methods.GET]: {
    handler: ({ data, user, locale, logger }) =>
      LeadTrackingRepository.handleClickTracking(data, user, locale, logger),
  },
});
