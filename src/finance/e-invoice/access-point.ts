import type { ResponseType } from "next-vibe/core/route/response.schema";

export interface PeppolInvoiceScope {
  companyId: string;
  invoiceId: string;
}

export interface PeppolParticipant {
  scheme: string;
  id: string;
}

export interface PeppolRecipientQuery extends PeppolInvoiceScope {
  recipient: PeppolParticipant;
}

export interface PeppolDeliveryRequest extends PeppolRecipientQuery {
  sender: PeppolParticipant;
  customizationId: string;
  profileId: string;
  xml: string;
}

export interface PeppolDeliveryQuery extends PeppolInvoiceScope {
  deliveryId: string;
}

export interface PeppolReceiptQuery extends PeppolDeliveryQuery {
  recipient: PeppolParticipant;
}

export type PeppolDeliveryState =
  | "pending"
  | "accepted"
  | "received"
  | "failed";

export interface PeppolAccessPoint {
  readonly mode: "sandbox" | "live";
  lookup(
    request: PeppolRecipientQuery,
  ): Promise<ResponseType<{ available: boolean }>>;
  /** Repeating a send for the same scope and envelope must reuse its delivery ID. */
  send(
    request: PeppolDeliveryRequest,
  ): Promise<ResponseType<{ deliveryId: string }>>;
  status(
    request: PeppolDeliveryQuery,
  ): Promise<ResponseType<{ state: PeppolDeliveryState }>>;
  /** A provider may return null while the correlated inbound document is pending. */
  receive(
    request: PeppolReceiptQuery,
  ): Promise<ResponseType<{ xml: string | null }>>;
}
