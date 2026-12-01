/**
 * NOWPayments Reconcile - Route
 * Server-only.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { NowPaymentsReconcileRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, logger, locale, t }) =>
      NowPaymentsReconcileRepository.reconcile(data, logger, locale, t),
  },
});
