/**
 * A refusal the user can lift by approving the call.
 *
 * The place that decides about a change (the Cortex store, the paid substitute
 * rule) refuses with `needsApproval`. The dispatcher turns that into the
 * approval card when somebody is there to ask (ExecuteToolGuards.askOrRefuse),
 * whatever tool made the change. A tool needs no list entry and no flag.
 */
import type { TranslatedKeyType } from "../core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
} from "../core/route/response.schema";
import { withRouteFailureSource } from "../logger/security-event";

export function needsApproval(
  message: TranslatedKeyType,
  denialCode: string,
): ErrorResponseType {
  return withRouteFailureSource(
    fail({ message, errorType: ErrorResponseTypes.APPROVAL_REQUIRED }),
    "endpoint-access",
    denialCode,
  );
}

/** The type also names it in the answer of a connected instance. */
export function asksForApproval({ errorType }: ErrorResponseType): boolean {
  return errorType.errorKey === ErrorResponseTypes.APPROVAL_REQUIRED.errorKey;
}
