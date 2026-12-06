import "server-only";

import { createHash } from "node:crypto";

import {
  type ErrorResponseType,
  ErrorResponseTypes,
  failInline,
  success,
} from "next-vibe/core/route/response.schema";

import type {
  PeppolAccessPoint,
  PeppolDeliveryRequest,
  PeppolInvoiceScope,
  PeppolParticipant,
  PeppolRecipientQuery,
} from "./access-point";

function sameParticipant(
  left: PeppolParticipant,
  right: PeppolParticipant,
): boolean {
  return left.scheme === right.scheme && left.id === right.id;
}

function inaccessibleDelivery(): ErrorResponseType {
  return failInline({
    message: "Sandbox delivery is outside this request.",
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
}

function envelopeId(request: PeppolDeliveryRequest): string {
  const identity = JSON.stringify([
    request.companyId,
    request.invoiceId,
    request.sender.scheme,
    request.sender.id,
    request.recipient.scheme,
    request.recipient.id,
    request.customizationId,
    request.profileId,
    request.xml,
  ]);
  return `sandbox-${createHash("sha256").update(identity).digest("hex")}`;
}

/** One local inbox for one generated invoice. This does not resolve a real Peppol participant. */
export function createPeppolSandbox(
  scope: PeppolRecipientQuery,
): PeppolAccessPoint {
  const { companyId, invoiceId } = scope;
  const participant = { ...scope.recipient };
  let envelope: { deliveryId: string; xml: string; received: boolean } | null =
    null;

  const inScope = (request: PeppolInvoiceScope): boolean =>
    request.companyId === companyId && request.invoiceId === invoiceId;

  return {
    mode: "sandbox",
    async lookup(request) {
      if (!inScope(request)) {
        return inaccessibleDelivery();
      }
      return success({
        available: sameParticipant(participant, request.recipient),
      });
    },
    async send(request) {
      if (
        !inScope(request) ||
        !sameParticipant(participant, request.recipient)
      ) {
        return inaccessibleDelivery();
      }
      const deliveryId = envelopeId(request);
      if (envelope && envelope.deliveryId !== deliveryId) {
        return failInline({
          message: "The active sandbox delivery has a different envelope.",
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      envelope ??= { deliveryId, xml: request.xml, received: false };
      return success({ deliveryId });
    },
    async status(request) {
      if (!inScope(request) || envelope?.deliveryId !== request.deliveryId) {
        return inaccessibleDelivery();
      }
      return success({ state: envelope.received ? "received" : "accepted" });
    },
    async receive(request) {
      if (
        !inScope(request) ||
        envelope?.deliveryId !== request.deliveryId ||
        !sameParticipant(participant, request.recipient)
      ) {
        return inaccessibleDelivery();
      }
      envelope.received = true;
      return success({ xml: envelope.xml });
    },
  };
}
