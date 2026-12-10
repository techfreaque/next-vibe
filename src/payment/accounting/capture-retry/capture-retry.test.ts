/**
 * Accounting capture retry rows (real DB): a delivery whose capture cannot
 * finish is stored once, a redelivery keeps its schedule instead of adding a
 * second row, and a later successful capture closes it.
 */

import { and, eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { PaymentProvider } from "../../enum";
import type { WebhookEvent } from "../../providers/types";
import { paymentAccountingCaptureRetries } from "./db";
import { PaymentAccountingCaptureRepository } from "./repository";

const MINUTE = 60_000;
const table = paymentAccountingCaptureRetries;

describe("payment accounting capture retry rows", () => {
  const eventIds: string[] = [];

  function event(): WebhookEvent {
    const id = `whop_payment_test_${crypto.randomUUID()}`;
    eventIds.push(id);
    return {
      id,
      type: "checkout.session.completed",
      data: { id: `pay_${crypto.randomUUID()}`, payment_status: "paid" },
    };
  }

  async function rows(eventId: string): Promise<
    (typeof table.$inferSelect)[]
  > {
    return db
      .select()
      .from(table)
      .where(
        and(
          eq(table.provider, PaymentProvider.WHOP),
          eq(table.providerEventId, eventId),
        ),
      );
  }

  beforeAll(async () => {
    await pgliteReady;
  });

  afterAll(async () => {
    if (eventIds.length > 0) {
      await db.delete(table).where(inArray(table.providerEventId, eventIds));
    }
  });

  it("stores a missing capture once and keeps its schedule on redelivery", async () => {
    const delivery = event();
    const first = new Date("2026-12-10T11:46:00.000Z");
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      first,
    );
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      new Date(first.getTime() + 3 * MINUTE),
    );
    const stored = await rows(delivery.id);
    expect(stored).toHaveLength(1);
    expect(stored[0]?.status).toBe("pending");
    expect(stored[0]?.stage).toBe("capture");
    expect(stored[0]?.attempts).toBe(1);
    expect(stored[0]?.nextAttemptAt.getTime()).toBe(
      first.getTime() + 10 * MINUTE,
    );
    expect(stored[0]?.eventData.id).toBe(delivery.data.id);
  });

  it("moves to the posting stage, then closes once posted", async () => {
    const delivery = event();
    const now = new Date("2026-12-10T12:00:00.000Z");
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "captureMissing" },
      now,
    );
    const evidenceId = crypto.randomUUID();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "postPending", evidenceId, status: "unmatchedTransaction" },
      now,
    );
    expect((await rows(delivery.id))[0]).toMatchObject({
      status: "pending",
      stage: "post",
      evidenceId,
      lastOutcome: "unmatchedTransaction",
      attempts: 1,
    });
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      delivery,
      { kind: "posted", evidenceId, status: "alreadyPosted" },
      now,
    );
    expect((await rows(delivery.id))[0]).toMatchObject({
      status: "done",
      lastOutcome: "alreadyPosted",
    });
  });

  it("stores nothing for a delivery that posted at once or books no money", async () => {
    const posted = event();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      posted,
      { kind: "posted", evidenceId: crypto.randomUUID(), status: "posted" },
      new Date(),
    );
    const ignored = event();
    await PaymentAccountingCaptureRepository.recordDelivery(
      PaymentProvider.WHOP,
      ignored,
      { kind: "notApplicable" },
      new Date(),
    );
    expect(await rows(posted.id)).toHaveLength(0);
    expect(await rows(ignored.id)).toHaveLength(0);
  });
});
