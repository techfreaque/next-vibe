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
    handler: async ({ data, logger, locale, t, toolExecutionContext }) =>
      await NowPaymentsReconcileRepository.reconcile(
        data,
        logger,
        locale,
        t,
        undefined,
        toolExecutionContext.abortSignal,
      ),
  },
});
