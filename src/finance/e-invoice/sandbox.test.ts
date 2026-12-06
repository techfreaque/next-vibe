import { createHash } from "node:crypto";

import { describe, expect, it } from "bun:test";
import { success } from "next-vibe/core/route/response.schema";

import type { PeppolAccessPoint, PeppolDeliveryRequest } from "./access-point";
import { runPeppolRoundTrip } from "./round-trip";
import { createPeppolSandbox } from "./sandbox";
import { PEPPOL_CUSTOMIZATION_ID, PEPPOL_PROFILE_ID } from "./ubl";

const request: PeppolDeliveryRequest = {
  companyId: "company-1",
  invoiceId: "invoice-1",
  sender: { scheme: "0245", id: "0000000001" },
  recipient: { scheme: "0245", id: "0000000002" },
  customizationId: PEPPOL_CUSTOMIZATION_ID,
  profileId: PEPPOL_PROFILE_ID,
  xml: "<Invoice>Číslo faktúry</Invoice>",
};

describe("Peppol training Access Point", () => {
  it("uses the adapter contract and proves the original XML was received", async () => {
    const adapter: PeppolAccessPoint = createPeppolSandbox(request);
    const result = await runPeppolRoundTrip(adapter, request);
    expect(result.success).toBe(true);
    if (result.success && result.data.outcome === "received") {
      expect(result.data.deliveryId).toMatch(/^sandbox-[0-9a-f]{64}$/);
      expect(result.data).toEqual({
        outcome: "received",
        mode: "sandbox",
        deliveryId: result.data.deliveryId,
        recipient: "0245:0000000002",
        sha256: createHash("sha256").update(request.xml).digest("hex"),
      });
    }
    expect(result.success && result.data.outcome).toBe("received");
    expect(await runPeppolRoundTrip(adapter, request)).toEqual(result);
    expect(
      await runPeppolRoundTrip(createPeppolSandbox(request), request),
    ).toEqual(result);
  });

  it("distinguishes an unavailable recipient from a rejected envelope", async () => {
    const adapter = createPeppolSandbox(request);
    const unlisted = {
      ...request,
      recipient: { scheme: "0245", id: "0000000003" },
    };
    expect(await runPeppolRoundTrip(adapter, unlisted)).toEqual(
      success({ outcome: "recipientUnavailable" }),
    );

    expect((await adapter.send(request)).success).toBe(true);
    expect(
      await runPeppolRoundTrip(adapter, { ...request, xml: "<Invoice />" }),
    ).toEqual(success({ outcome: "rejected" }));

    const failedStatus: PeppolAccessPoint = {
      ...adapter,
      status: () => Promise.resolve(success({ state: "failed" })),
    };
    expect(await runPeppolRoundTrip(failedStatus, request)).toEqual(
      success({ outcome: "rejected" }),
    );
  });

  it("isolates inboxes by request and refuses mismatched company, invoice and recipient", async () => {
    const adapter = createPeppolSandbox(request);
    const otherCompany = { ...request, companyId: "company-2" };
    const otherInvoice = { ...request, invoiceId: "invoice-2" };
    const otherRecipient = {
      ...request,
      recipient: { scheme: "0245", id: "0000000003" },
    };
    expect(await adapter.lookup(otherRecipient)).toEqual(
      success({ available: false }),
    );
    expect((await adapter.lookup(otherCompany)).success).toBe(false);
    expect((await adapter.send(otherCompany)).success).toBe(false);
    expect((await adapter.send(otherInvoice)).success).toBe(false);
    expect((await adapter.send(otherRecipient)).success).toBe(false);

    const sent = await adapter.send(request);
    expect(sent.success).toBe(true);
    if (!sent.success) {
      return;
    }
    const { deliveryId } = sent.data;
    const delivery = { ...request, deliveryId };
    expect(await adapter.status(delivery)).toEqual(
      success({ state: "accepted" }),
    );
    expect(
      (await adapter.send({ ...request, xml: "<Invoice />" })).success,
    ).toBe(false);
    expect(
      (await adapter.receive({ ...otherRecipient, deliveryId })).success,
    ).toBe(false);
    expect(
      (await adapter.status({ ...otherCompany, deliveryId })).success,
    ).toBe(false);
    expect((await createPeppolSandbox(request).status(delivery)).success).toBe(
      false,
    );
    expect(await adapter.receive(delivery)).toEqual(
      success({ xml: request.xml }),
    );
    expect(await adapter.receive(delivery)).toEqual(
      success({ xml: request.xml }),
    );
    expect(await adapter.status(delivery)).toEqual(
      success({ state: "received" }),
    );
    expect(await adapter.send(request)).toEqual(sent);
    expect(
      await createPeppolSandbox(otherCompany).send(otherCompany),
    ).not.toEqual(sent);
  });
});
