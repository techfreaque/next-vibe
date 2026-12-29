/**
 * Shared "the register did not give a usable answer" outcome. Pure.
 */

import { VerificationStatus } from "../enum";
import { isHtmlPage } from "./text";
import type { HttpResponse, VerificationOutcome } from "./types";

/**
 * Unavailable outcome for an answer that could not be used. Network errors,
 * server errors and maintenance pages are register downtime; any other
 * unreadable answer breaks the documented contract and is flagged as
 * unexpected so it gets logged as an error and fixed on our side.
 */
export function unavailableOutcome(
  subject: string | null,
  response: HttpResponse,
  operation?: string,
): VerificationOutcome {
  if (response.networkError !== null) {
    return {
      status: VerificationStatus.UNAVAILABLE,
      subject,
      sourceDate: null,
      details: { errorCode: response.networkError },
    };
  }
  if (response.status >= 500 || response.status === 429) {
    return {
      status: VerificationStatus.UNAVAILABLE,
      subject,
      sourceDate: null,
      details: { errorCode: `HTTP_${response.status}` },
    };
  }
  if (isHtmlPage(response.body)) {
    return {
      status: VerificationStatus.UNAVAILABLE,
      subject,
      sourceDate: null,
      details: { errorCode: `MAINTENANCE_PAGE_${response.status}` },
    };
  }
  return {
    status: VerificationStatus.UNAVAILABLE,
    subject,
    sourceDate: null,
    details: { errorCode: `UNEXPECTED_RESPONSE_${response.status}` },
    unexpectedResponse: true,
    unexpectedResponseOperation: operation,
  };
}
