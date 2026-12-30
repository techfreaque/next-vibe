/**
 * Pulse Status API Route Handler
 */

import { Methods } from "../../../core/definition/enums";
import { endpointsHandler } from "../../../core/route/multi";
import pulseStatusEndpoint from "./definition";
import { openPulseDashboard } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: pulseStatusEndpoint,
  [Methods.GET]: {
    handler: ({ data, user, locale, logger }) =>
      openPulseDashboard(data, user, locale, logger),
  },
});
