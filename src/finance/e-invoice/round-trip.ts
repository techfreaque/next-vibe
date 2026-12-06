import "server-only";

import { createHash } from "node:crypto";

import {
  ErrorResponseTypes,
  failInline,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { PeppolAccessPoint, PeppolDeliveryRequest } from "./access-point";

type PeppolRoundTripResult =
  | { outcome: "recipientUnavailable" }
  | { outcome: "rejected" }
  | {
      outcome: "received";
      mode: PeppolAccessPoint["mode"];
      deliveryId: string;
      recipient: string;
      sha256: string;
    };

export async function runPeppolRoundTrip(
  accessPoint: PeppolAccessPoint,
  request: PeppolDeliveryRequest,
): Promise<ResponseType<PeppolRoundTripResult>> {
  const { companyId, invoiceId, recipient } = request;
  const lookup = await accessPoint.lookup({ companyId, invoiceId, recipient });
  if (!lookup.success) {
    return lookup;
  }
  if (!lookup.data.available) {
    return success({ outcome: "recipientUnavailable" });
  }
  const sent = await accessPoint.send(request);
  if (!sent.success) {
    if (sent.errorType.errorCode === ErrorResponseTypes.CONFLICT.errorCode) {
      return success({ outcome: "rejected" });
    }
    return sent;
  }
  const { deliveryId } = sent.data;
  const delivery = { companyId, invoiceId, deliveryId };
  const accepted = await accessPoint.status(delivery);
  if (!accepted.success) {
    return accepted;
  }
  if (accepted.data.state === "failed") {
    return success({ outcome: "rejected" });
  }
  if (accepted.data.state === "pending") {
    return failInline({
      message: "The delivery has not been accepted for this round-trip.",
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const received = await accessPoint.receive({ ...delivery, recipient });
  if (!received.success) {
    return received;
  }
  const confirmed = await accessPoint.status(delivery);
  if (!confirmed.success) {
    return confirmed;
  }
  if (confirmed.data.state === "failed") {
    return success({ outcome: "rejected" });
  }
  if (
    received.data.xml !== request.xml ||
    confirmed.data.state !== "received"
  ) {
    return failInline({
      message:
        "The received XML or delivery state did not match the round-trip.",
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  return success({
    outcome: "received",
    mode: accessPoint.mode,
    deliveryId,
    recipient: `${recipient.scheme}:${recipient.id}`,
    sha256: createHash("sha256").update(received.data.xml).digest("hex"),
  });
}
