/**
 * The one interface every public-register adapter implements.
 *
 * Adapters never call the network directly: they get an HttpTransport, so the
 * runner can share one answer between checks and tests can replay recorded
 * register responses without live calls.
 */

import type {
  VerificationCheckKindValue,
  VerificationProviderValue,
  VerificationStatusValue,
} from "../enum";
import type { VerificationDetails } from "../shared/schema";

export interface HttpRequest {
  url: string;
  method: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
}

export interface HttpResponse {
  /** HTTP status, 0 when the register could not be reached at all. */
  status: number;
  body: Uint8Array;
  lastModified: string | null;
  /** Set when the request failed before an HTTP answer arrived. */
  networkError: string | null;
}

export type HttpTransport = (request: HttpRequest) => Promise<HttpResponse>;

/** What the contact record says about itself. */
export interface VerificationSubject {
  partnerName: string;
  country: string | null;
  vatNumber: string | null;
  taxId: string | null;
  registrationNumber: string | null;
  iban: string | null;
  postalCode: string | null;
  /** Own company's VAT id, sent to VIES to get a consultation number. */
  requester: { countryCode: string; vatNumber: string } | null;
}

export interface VerificationContext {
  transport: HttpTransport;
  now: Date;
  statementOverdueMonths: number;
}

export interface VerificationOutcome {
  status: typeof VerificationStatusValue;
  /** Identifier sent to the register, null when none was available. */
  subject: string | null;
  /** Date of the register data when the register states it (ISO day). */
  sourceDate: string | null;
  details: VerificationDetails;
  /**
   * True when the answer did not match the documented contract: that is a
   * defect to fix on our side, not register downtime.
   */
  unexpectedResponse?: boolean;
  /** Public API operation that returned the unexpected answer. */
  unexpectedResponseOperation?: string;
}

export interface VerificationAdapter {
  provider: typeof VerificationProviderValue;
  kinds: readonly (typeof VerificationCheckKindValue)[];
  run(
    subject: VerificationSubject,
    context: VerificationContext,
    kind: typeof VerificationCheckKindValue,
  ): Promise<VerificationOutcome>;
}
